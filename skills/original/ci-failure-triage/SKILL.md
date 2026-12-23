---
name: ci-failure-triage
description: Isolate a CI failure by comparing the first failed job to the last green run.
license: MIT
---

# ci failure triage

Record the first failing step, runner image digest, toolchain versions, cache key, lockfile and event type. Exclude downstream cancellations. Compare permissions on fork and trusted events without exposing variables or escalating access.

Replay on a clean runner with the same dependency graph. Change one variable per run. For flaky tests retain seeds, parallelism, timing and failed artifacts. Report a minimal reproduction and the evidence that rules out stale caches.
