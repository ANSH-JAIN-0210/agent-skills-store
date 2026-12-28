import { readFileSync, existsSync, writeFileSync, renameSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { z } from "zod";
import { publicReport } from "./evaluation-schema";
export type Entry = { id: string; sha256: string; version: string };
export const indexFile = join(process.cwd(), "skills/index/evaluations.json");
function reports(file: string) {
  return existsSync(file)
    ? z.array(publicReport).parse(JSON.parse(readFileSync(file, "utf8")))
    : [];
}
export function evaluations(entry: Entry, file = indexFile) {
  const all = reports(file)
    .filter((x) => x.catalogId === entry.id)
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  const current = (x: (typeof all)[number]) =>
    x.sourceDigest === entry.sha256 &&
    (!x.version || x.version === entry.version);
  return {
    current: all.filter(current),
    history: all.filter((x) => !current(x)),
  };
}
export function importReviewed(
  input: unknown,
  entry: Entry,
  source: Buffer,
  file = indexFile,
) {
  const r = publicReport.parse(input);
  if (
    r.catalogId !== entry.id ||
    r.sourceDigest !== entry.sha256 ||
    createHash("sha256").update(source).digest("hex") !== entry.sha256 ||
    (r.version && r.version !== entry.version)
  )
    throw Error("Catalog mismatch");
  const all = reports(file);
  if (
    all.some(
      (x) =>
        x.catalogId === r.catalogId &&
        x.timestamp === r.timestamp &&
        x.suiteDigest === r.suiteDigest,
    )
  )
    throw Error("Duplicate evidence");
  writeFileSync(file + ".tmp", JSON.stringify([...all, r], null, 2) + "\n", {
    flag: "wx",
  });
  renameSync(file + ".tmp", file);
}
