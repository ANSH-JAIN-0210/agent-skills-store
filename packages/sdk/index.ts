import {
  bundle,
  manifest,
  verifyDirectory,
  type Manifest,
  type Bundle,
} from "./bundle";
export * from "./browser";
import { Reader } from "./browser";
import { get } from "../registry";
import { paths, location, scan, slug, validate } from "../core";
import { createHash, randomUUID } from "node:crypto";
import * as fs from "node:fs";
import { resolve, join, parse, sep } from "node:path";
import { homedir } from "node:os";
import { z } from "zod";
import originals from "../../skills/index/originals.json";
const hash = (data: Buffer | string) =>
  createHash("sha256").update(data).digest("hex");
const file = (p: string) => join(p, "SKILL.md");
export function safe(p: string) {
  const full = resolve(p);
  let part = parse(full).root;
  for (const name of full.slice(part.length).split(sep)) {
    part = join(part, name);
    if (fs.lstatSync(part, { throwIfNoEntry: false })?.isSymbolicLink())
      throw Error("Refusing link: " + part);
  }
  return full;
}
export type Target = {
  agent?: string;
  global?: boolean;
  root?: string;
  offline?: boolean;
  ref?: string;
  bundle?: boolean;
};
type Request = Target & { skill: string; confirm?: boolean };
const record = z.object({
  id: slug,
  source: z.string(),
  sha256: z.string().regex(/^[a-f0-9]{64}$/),
  commit: z.string().nullable(),
  dependencies: z.array(slug),
  files: manifest.optional(),
});
type Entry = z.infer<typeof record>;
function context(o: Target) {
  const root = safe(o.global ? homedir() : (o.root ?? process.cwd())),
    agent = o.agent ?? "codex";
  const dir = safe(join(root, location(agent, o.global))),
    state = safe(join(root, ".agentstore", agent)),
    lock = safe(join(state, "lock.json"));
  const records = fs.existsSync(lock)
    ? z.array(record).parse(JSON.parse(fs.readFileSync(lock, "utf8")))
    : [];
  return { dir, state, lock, records };
}
export const installed = (o: Target) => context(o).records;
async function download(url: string) {
  const r = await fetch(url, {
    signal: AbortSignal.timeout(20000),
    redirect: "error",
    headers: { "User-Agent": "agentstore-cli" },
  });
  if (!r.ok)
    throw Error(
      "GitHub " +
        r.status +
        " reset epoch " +
        (r.headers.get("x-ratelimit-reset") ?? "unknown"),
    );
  const chunks: Buffer[] = [];
  let size = 0;
  const reader = r.body!.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if ((size += value.length) > 1000000) {
      await reader.cancel();
      throw Error("File too large");
    }
    chunks.push(Buffer.from(value));
  }
  return Buffer.concat(chunks);
}
async function github(spec: string, ref: string) {
  const [owner, repo, ...parts] = spec.slice(7).split("/");
  if (
    !owner ||
    !repo ||
    ![owner, repo, ...parts].every(
      (p) => /^[\w.-]+$/.test(p) && p !== "." && p !== "..",
    ) ||
    !/^[-\w./]+$/.test(ref) ||
    ref.includes("..")
  )
    throw Error("Unsafe GitHub path");
  const base = "https://api.github.com/repos/" + owner + "/" + repo;
  const read = async (url: string) =>
    JSON.parse((await download(base + url)).toString());
  const commit = z
    .string()
    .regex(/^[0-9a-f]{40}$/)
    .parse(
      /^[0-9a-f]{40}$/.test(ref)
        ? ref
        : (await read("/commits/" + encodeURIComponent(ref))).sha,
    );
  const path = [...parts, "SKILL.md"].join("/");
  const blob = await read("/contents/" + path + "?ref=" + commit);
  if (
    blob.type !== "file" ||
    blob.path !== path ||
    blob.target ||
    blob.encoding !== "base64"
  )
    throw Error("Expected regular SKILL.md");
  // Verify every tree mode independently because Contents may dereference links.
  let tree = commit;
  for (const component of [...parts, "SKILL.md"]) {
    const node = (await read("/git/trees/" + tree)).tree.find(
      (x: { path: string }) => x.path === component,
    );
    if (
      !node ||
      !(component === "SKILL.md" ? ["100644", "100755"] : ["040000"]).includes(
        node.mode,
      )
    )
      throw Error("Unsafe tree entry");
    tree = node.sha;
  }
  const bytes = Buffer.from(blob.content, "base64");
  if (
    createHash("sha1")
      .update("blob " + bytes.length + "\0")
      .update(bytes)
      .digest("hex") !== tree
  )
    throw Error("Git blob mismatch");
  return { bytes, commit };
}
export async function transact(
  o: Target,
  requests: {
    files?: Manifest;
    skill: string;
    sha256?: string;
    ref?: string;
  }[],
  confirm = false,
  remove?: string,
) {
  const { dir, state, lock, records } = context(o);
  const before = JSON.stringify(records);
  const plan = new Map<
    string,
    { entry: Entry; bytes: Buffer; extra: Bundle }
  >();
  const active = new Set<string>();
  async function visit(
    source: string,
    expected?: string,
    ref?: string,
    pinned?: Manifest,
  ) {
    if (plan.get(source)?.entry.source === source && !expected) return;
    if (active.has(source)) throw Error("Dependency cycle");
    active.add(source);
    const custom = source.startsWith("github:");
    if (
      custom &&
      !/^github:[a-zA-Z0-9_-][a-zA-Z0-9_.-]*\/[a-zA-Z0-9_-][a-zA-Z0-9_.-]*(?:\/[a-zA-Z0-9_-][a-zA-Z0-9_.-]*)*$/.test(
        source,
      )
    )
      throw Error("Unsafe GitHub path");
    const row = custom ? undefined : get(slug.parse(source));
    if (row && expected && expected !== row.sha256)
      throw Error("Integrity mismatch with current snapshot");
    const digest = expected ?? row?.sha256;
    const cache = digest
      ? safe(
          join(
            state,
            z
              .string()
              .regex(/^[a-f0-9]{64}$/)
              .parse(digest),
          ),
        )
      : null;
    let bytes: Buffer,
      commit: string | null = row?.commit ?? ref ?? null;
    if (row?.original)
      bytes = Buffer.from(originals[row.id as keyof typeof originals]);
    else if (cache && fs.existsSync(cache)) bytes = fs.readFileSync(cache);
    else if (o.offline) throw Error("Offline cache miss");
    else if (row)
      bytes = await download(
        row.source
          .replace("github.com", "raw.githubusercontent.com")
          .replace("/blob/", "/"),
      );
    else ({ bytes, commit } = await github(source, ref ?? o.ref ?? "HEAD"));
    const sha256 = hash(bytes);
    if (digest && digest !== sha256) throw Error("Integrity mismatch");
    const text = bytes.toString(),
      meta = validate(text),
      id = meta.name;
    if (row && id !== source) throw Error("Name mismatch");
    const findings = scan(text);
    if (findings.length) throw Error("Blocked: " + findings.join(", "));
    if (plan.has(id) && plan.get(id)!.entry.sha256 !== sha256)
      throw Error("Conflicting versions");
    for (const dep of meta.dependencies) await visit(dep);
    const prior = records.find((r) => r.id === id);
    const extrasEnabled =
      o.bundle || pinned !== undefined || prior?.files !== undefined;
    const [owner, repo, ...parts] = source.slice(7).split("/");
    const link =
      row?.source ??
      "https://github.com/" +
        [owner, repo, "blob", commit, ...parts, "SKILL.md"].join("/");
    const previous =
      prior?.source === source && prior.commit === commit
        ? prior.files
        : undefined;
    const extra: Bundle =
      extrasEnabled && !row?.original
        ? await bundle(
            link,
            download,
            state,
            safe,
            !!o.offline,
            pinned ?? previous,
          )
        : new Map();
    const files = extrasEnabled
      ? [...extra].map(([path, data]) => ({ path, sha256: hash(data) }))
      : undefined;
    plan.set(id, {
      extra,
      entry: {
        id,
        source,
        sha256,
        commit,
        files,
        dependencies: meta.dependencies,
      },
      bytes,
    });
    active.delete(source);
  }
  for (const r of requests) await visit(r.skill, r.sha256, r.ref, r.files);
  if (remove) {
    slug.parse(remove);
    if (
      !records.some((r) => r.id === remove) ||
      records.some((r) => r.dependencies.includes(remove))
    )
      throw Error("Missing or required skill");
  }
  const changes = [...plan.values()].map((x) => x.entry);
  const next = [
    ...records.filter((x) => !plan.has(x.id) && x.id !== remove),
    ...changes,
  ];
  const ids = remove ? [remove] : [...plan.keys()];
  const result = {
    dir,
    changes,
    remove,
    scope: changes.some((x) => x.files)
      ? "Review all listed files. Scripts are not executed."
      : "SKILL.md only. Use --bundle for additional files.",
  };
  if (!confirm) return result;
  fs.mkdirSync(state, { recursive: true });
  const mutex = join(state, "writing");
  fs.mkdirSync(mutex);
  const undo: (() => void)[] = [];
  try {
    if (JSON.stringify(installed(o)) !== before)
      throw Error("Lock changed, retry");
    fs.mkdirSync(dir, { recursive: true });
    for (const id of ids) {
      const dest = safe(join(dir, id)),
        old = records.find((x) => x.id === id),
        item = plan.get(id);
      if (old) {
        if (item && old.source !== item.entry.source)
          throw Error("Source conflict");
        verifyDirectory(dest, old.sha256, old.files);
        const backup = join(mutex, id);
        fs.renameSync(dest, backup);
        undo.push(() => fs.renameSync(backup, dest));
      }
      if (item) {
        fs.mkdirSync(dest);
        undo.push(() => fs.rmSync(dest, { recursive: true }));
        fs.writeFileSync(file(dest), item.bytes, { flag: "wx" });
        for (const [name, data] of item.extra) {
          const path = safe(join(dest, name));
          fs.mkdirSync(join(path, ".."), { recursive: true });
          fs.writeFileSync(path, data, { flag: "wx", mode: 0o644 });
          const stored = safe(join(state, hash(data)));
          if (!fs.existsSync(stored))
            fs.writeFileSync(stored, data, { flag: "wx" });
        }
        verifyDirectory(dest, item.entry.sha256, item.entry.files);
        const cached = safe(join(state, item.entry.sha256));
        if (!fs.existsSync(cached))
          fs.writeFileSync(cached, item.bytes, { flag: "wx" });
      }
    }
    const tmp = lock + randomUUID();
    fs.writeFileSync(tmp, JSON.stringify(next, null, 2), { flag: "wx" });
    fs.renameSync(tmp, lock);
  } catch (e) {
    for (const restore of undo.reverse()) restore();
    fs.rmdirSync(mutex);
    throw e;
  }

  if (fs.existsSync(mutex)) fs.rmSync(mutex, { recursive: true });
  return result;
}
export class AgentStore extends Reader {
  agents = {
    detect: async () =>
      [...paths.keys()].filter(
        (a) =>
          fs.existsSync(location(a)) ||
          fs.existsSync(join(homedir(), location(a, true))),
      ),
    compatibility: async (id: string) =>
      (await this.skills.get(id)).compatibility,
  };
  installer = {
    plan: (o: Request) => transact(o, [o]),
    install: (o: Request) => transact(o, [o], o.confirm === true),
  };
  security = {
    scan: async ({ path }: { path: string }) =>
      scan(fs.readFileSync(safe(file(path)), "utf8")),
  };
}
