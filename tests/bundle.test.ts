import { it, expect } from "vitest";
import {
  bundle,
  checkPath,
  hash,
  verifyDirectory,
} from "../packages/sdk/bundle";
import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createApi } from "../apps/api/server";
const link =
  "https://github.com/example/repo/blob/" + "a".repeat(40) + "/demo/SKILL.md";
it("rejects traversal, links and unsafe extensions", async () => {
  for (const path of [
    "scripts/../f.py",
    "assets/a.exe",
    "assets/CON.txt",
    "assets/a:foo.js",
    "references/.git/info.md",
    "C:/a.sh",
  ])
    expect(() => checkPath(path)).toThrow();
  await expect(
    bundle(
      link,
      async () =>
        Buffer.from(
          JSON.stringify({
            tree: [{ mode: "120000", path: "demo", sha: "b".repeat(40) }],
          }),
        ),
      "",
      (x) => x,
      false,
    ),
  ).rejects.toThrow("regular directory");
});
it("checks cached content, modified attachments and unexpected directories", async () => {
  const root = mkdtempSync(join(tmpdir(), "agent-files-"));
  try {
    const data = Buffer.from("sample"),
      sha = hash(data),
      manifest = [{ path: "references/guide.md", sha256: sha }];
    writeFileSync(join(root, sha), data);
    const result = await bundle(
      link,
      async () => {
        throw Error("network");
      },
      root,
      (x) => x,
      true,
      manifest,
    );
    expect(result.size).toBe(1);
    const dir = join(root, "demo");
    mkdirSync(join(dir, "references"), { recursive: true });
    writeFileSync(join(dir, "SKILL.md"), data);
    const guide = join(dir, manifest[0].path);
    writeFileSync(guide, data);
    verifyDirectory(dir, sha, manifest);
    writeFileSync(guide, "edit");
    expect(() => verifyDirectory(dir, sha, manifest)).toThrow("Local changes");
    writeFileSync(guide, data);
    mkdirSync(join(dir, "mine"));
    expect(() => verifyDirectory(dir, sha, manifest)).toThrow("Local changes");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
it("renders canonical pages, sitemap and digest-addressed registry", async () => {
  const api = createApi();
  try {
    expect((await api.inject("/skills/react-performance")).body).toContain(
      'rel="canonical"',
    );
    expect((await api.inject("/skills/does-not-exist")).statusCode).toBe(404);
    const info = (await api.inject("/v1/snapshots/latest")).json();
    expect(hash((await api.inject(info.url)).rawPayload)).toBe(info.sha256);
    expect(
      (await api.inject("/sitemap.xml")).body.split("<url>").length - 1,
    ).toBe(info.count + 2);
  } finally {
    await api.close();
  }
});
