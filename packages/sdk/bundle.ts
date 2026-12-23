import * as fs from "node:fs";
import { join, dirname, relative, sep } from "node:path";
import { createHash } from "node:crypto";
import { z } from "zod";
import { scan } from "../core";
export const hash = (bytes: Buffer) =>
  createHash("sha256").update(bytes).digest("hex");
export const manifest = z
  .array(
    z.object({ path: z.string(), sha256: z.string().regex(/^[0-9a-f]{64}$/) }),
  )
  .max(64);
export type Manifest = z.infer<typeof manifest>;
export type Bundle = Map<string, Buffer>;
export function checkPath(path: string) {
  if (
    path.length > 165 ||
    !path
      .split("/")
      .every(
        (p) =>
          /^[a-zA-Z0-9_-][a-zA-Z0-9._-]*$/.test(p) &&
          !p.endsWith(".") &&
          !/^(con|aux|prn|nul|lpt\d|com\d)(\.|$)/i.test(p),
      )
  )
    throw Error("Unsafe bundle path");
  if (
    !/^(?:references|assets|scripts|tests)\/.+\.(?:md|txt|csv|json|yaml|yml|toml|py|sh|ts|js|mjs|css|sql|png|jpg|jpeg|webp|gif)$|^(?:LICENSE|NOTICE|README)(?:\.md|\.txt)?$/i.test(
      path,
    )
  )
    throw Error("Unsupported bundle file: " + path);
  return path;
}
type Fetcher = (url: string) => Promise<Buffer>;
export async function bundle(
  source: string,
  download: Fetcher,
  cache: string,
  safe: (p: string) => string,
  offline: boolean,
  expected?: Manifest,
) {
  const match =
    /^https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\/blob\/([0-9a-f]{40})\/(.*)SKILL\.md$/.exec(
      source,
    );
  if (!match) throw Error("Missing immutable bundle source");
  const [, repo, commit, base] = match;
  const files: Bundle = new Map();
  const seen = new Set<string>();
  let size = 0;
  async function add(path: string, blob?: string, digest?: string) {
    checkPath(path);
    if (seen.has(path.toLowerCase())) throw Error("Duplicate bundle path");
    seen.add(path.toLowerCase());
    const local = digest ? safe(join(cache, digest)) : null;
    let bytes: Buffer;
    if (local && fs.existsSync(local)) bytes = fs.readFileSync(local);
    else if (offline) throw Error("Offline bundle cache miss");
    else
      bytes = await download(
        "https://raw.githubusercontent.com/" +
          repo +
          "/" +
          commit +
          "/" +
          base +
          path,
      );
    if ((size += bytes.length) > 5000000) throw Error("Bundle exceeds 5 MB");
    if (digest && hash(bytes) !== digest)
      throw Error("Bundle integrity mismatch");
    if (
      blob &&
      createHash("sha1")
        .update("blob " + bytes.length + "\0")
        .update(bytes)
        .digest("hex") !== blob
    )
      throw Error("Bundle blob mismatch");
    if (!/\.(png|jpe?g|webp|gif)$/i.test(path)) {
      const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      if (text.includes("\0") || scan(text).length)
        throw Error("Bundle scan failed: " + path);
    }
    files.set(path, bytes);
  }
  if (expected) {
    for (const item of manifest.parse(expected))
      await add(item.path, undefined, item.sha256);
    return files;
  }
  if (offline) throw Error("No cached manifest");
  const tree = async (id: string, recursive = false) => {
    const obj = JSON.parse(
      (
        await download(
          "https://api.github.com/repos/" +
            repo +
            "/git/trees/" +
            id +
            (recursive ? "?recursive=1" : ""),
        )
      ).toString(),
    );
    if (obj.truncated) throw Error("Incomplete Git tree");
    return z
      .array(
        z.object({
          mode: z.string(),
          path: z.string(),
          sha: z.string().regex(/^[a-f0-9]{40}$/),
        }),
      )
      .parse(obj.tree);
  };
  let id = commit;
  for (const segment of base.split("/").filter(Boolean)) {
    const dir = (await tree(id)).find((x) => x.path === segment);
    if (!dir || dir.mode !== "040000")
      throw Error("Expected a regular directory");
    id = dir.sha;
  }
  const rows = (await tree(id, true)).filter(
    (x) => x.mode !== "040000" && x.path !== "SKILL.md",
  );
  if (rows.length > 64) throw Error("Bundle exceeds 64 additional files");
  for (const row of rows) {
    if (!["100644", "100755"].includes(row.mode))
      throw Error("Refusing symlink or submodule");
    checkPath(row.path);
  }
  for (const row of rows) await add(row.path, row.sha);
  return files;
}
export function verifyDirectory(
  root: string,
  sha256: string,
  extra: Manifest = [],
) {
  const allowed = new Map([
    ["SKILL.md", sha256],
    ...extra.map((x) => [checkPath(x.path), x.sha256] as const),
  ]);
  const dirs = new Set<string>();
  for (const path of allowed.keys()) {
    let dir = dirname(path);
    while (dir !== ".") {
      dirs.add(dir.split(sep).join("/"));
      dir = dirname(dir);
    }
  }
  function walk(current: string) {
    for (const item of fs.readdirSync(current, { withFileTypes: true })) {
      const path = join(current, item.name),
        name = relative(root, path).split(sep).join("/");
      if (item.isSymbolicLink()) throw Error("Local changes: link");
      if (item.isDirectory() && dirs.has(name)) {
        walk(path);
        continue;
      }
      if (
        !item.isFile() ||
        !allowed.has(name) ||
        hash(fs.readFileSync(path)) !== allowed.get(name)
      )
        throw Error("Local changes: " + name);
      allowed.delete(name);
    }
  }
  walk(root);
  if (allowed.size) throw Error("Local changes: missing files");
}
