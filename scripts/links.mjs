import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
const rows = JSON.parse(await readFile("skills/index/catalog.json", "utf8"));
const failed = [],
  done = [];
let throttle = false;
async function check() {
  while (rows.length && !throttle) {
    const row = rows.shift();
    const url = row.source
      .replace("github.com/", "raw.githubusercontent.com/")
      .replace("/blob/", "/");
    if (!url.startsWith("https://raw.githubusercontent.com/"))
      throw Error("Bad source");
    for (let n = 0; n < 3; n++) {
      try {
        const res = await fetch(url, {
          signal: AbortSignal.timeout(20000),
          redirect: "error",
        });
        if ([403, 429].includes(res.status)) throttle = true;
        if (!res.ok) throw Error(String(res.status));
        const hash = createHash("sha256")
          .update(Buffer.from(await res.arrayBuffer()))
          .digest("hex");
        if (hash !== row.sha256) throw Error("hash mismatch");
        done.push(row.id);
        break;
      } catch (e) {
        if (throttle || n === 2) {
          failed.push([row.id, e.message]);
          break;
        }
        await new Promise((r) => setTimeout(r, 1500 * (n + 1)));
      }
    }
    if ((done.length + failed.length) % 100 === 0)
      console.log(done.length, failed.length);
    await new Promise((r) => setTimeout(r, 150));
  }
}
await Promise.all(Array.from({ length: 4 }, check));
const result = {
  at: new Date().toISOString(),
  catalogSHA256: createHash("sha256")
    .update(await readFile("skills/index/catalog.json"))
    .digest("hex"),
  matched: done.length,
  failed,
  unchecked: rows.length,
};
await writeFile(
  "skills/index/links.json",
  JSON.stringify(result, null, 2) + "\n",
);
console.log(result);
if (failed.length || rows.length) process.exitCode = 1;
