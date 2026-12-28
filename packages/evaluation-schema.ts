import { z } from "zod";
const digest = z.string().regex(/^[a-f0-9]{64}$/),
  id = z
    .string()
    .regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,95}$/)
    .refine((s) => !/(ghp_|github_pat_|sk-|AKIA)/i.test(s)),
  count = z.number().int().min(0).max(1000000);
export const publicReport = z
  .strictObject({
    schemaVersion: z.literal("skillproof.public.v1"),
    catalogId: z
      .string()
      .regex(/^[a-z0-9-]+(?:\/[a-z0-9-]+){0,3}$/)
      .max(180),
    scope: z.literal("SKILL.md"),
    sourceDigest: digest,
    bundleDigest: digest.nullable(),
    version: id.nullable(),
    suiteId: id,
    suiteDigest: digest,
    model: id,
    modelDigest: digest,
    agent: z.literal("skillproof-local"),
    agentVersion: id,
    toolVersion: id,
    timestamp: z.iso.datetime(),
    repeat: count.min(1),
    valid: count.min(1),
    incomplete: count,
    retained: count,
    gains: count,
    regressions: count,
    persistent: count,
    reproduction: z
      .string()
      .regex(
        /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/(?:commit|tree)\/[a-f0-9]{40}$/,
      ),
    routing: z
      .strictObject({ correct: count, total: count, unknown: count })
      .optional(),
  })
  .refine(
    (x) =>
      x.retained + x.gains + x.regressions + x.persistent === x.valid &&
      (x.valid + x.incomplete) % x.repeat === 0 &&
      (!x.routing || x.routing.correct <= x.routing.total),
    "Inconsistent counts",
  );
