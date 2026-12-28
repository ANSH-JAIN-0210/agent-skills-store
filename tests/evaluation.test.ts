import { test, expect } from "vitest";
import { mkdtempSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createApi } from "../apps/api/server";
import { get } from "../packages/registry";
import { evaluations, importReviewed } from "../packages/evaluations";
import { publicReport } from "../packages/evaluation-schema";
test("review, stale entry and strict import", () => {
  const entry = get("agent-orchestration"),
    source = readFileSync("skills/original/agent-orchestration/SKILL.md"),
    file = join(mkdtempSync(join(tmpdir(), "review-")), "index.json");
  const r = {
    schemaVersion: "skillproof.public.v1",
    catalogId: entry.id,
    scope: "SKILL.md",
    sourceDigest: entry.sha256,
    bundleDigest: null,
    version: entry.version,
    suiteId: "fixture",
    suiteDigest: "a".repeat(64),
    model: "fixture",
    modelDigest: "b".repeat(64),
    agent: "skillproof-local",
    agentVersion: "0.1.0",
    toolVersion: "0.1.0",
    timestamp: new Date().toISOString(),
    repeat: 1,
    valid: 1,
    incomplete: 0,
    retained: 0,
    gains: 1,
    regressions: 0,
    persistent: 0,
    reproduction: "https://github.com/example/fixture/commit/" + "a".repeat(40),
  };
  expect(evaluations(entry, file).current).toHaveLength(0);
  importReviewed(r, entry, source, file);
  expect(evaluations(entry, file).current).toHaveLength(1);
  expect(() =>
    importReviewed(r, entry, Buffer.concat([source, Buffer.from("!")]), file),
  ).toThrow("mismatch");
  expect(
    evaluations({ ...entry, sha256: "c".repeat(64) }, file).history,
  ).toHaveLength(1);
  for (const invalid of [
    { prompt: "private" },
    { gains: 9 },
    { agent: "replay" },
    { valid: -1 },
    { reproduction: "file:///tmp" },
  ])
    expect(publicReport.safeParse({ ...r, ...invalid }).success).toBe(false);
});
test("empty evaluation API and unknown id", async () => {
  const api = createApi();
  try {
    expect(
      (await api.inject("/v1/skills/agent-orchestration/evaluations")).json(),
    ).toEqual({ current: [], history: [] });
    expect(
      (await api.inject("/v1/skills/no-such-id/evaluations")).statusCode,
    ).toBe(404);
  } finally {
    await api.close();
  }
});
