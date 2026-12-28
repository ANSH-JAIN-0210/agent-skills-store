# Baseline
2026-12-23. GitHub reported a public, size-zero repository with default branch main. ls-remote returned no refs. Fresh clone contained only .git, no commits, branches, manifests or tests to run. No starter in supplied workspace or skill-named archive in Downloads.

## Developer preview

The checked-in audit includes 1,544 external entries and 32 original skills. All 1,576 have unique IDs and SHA-256 hashes and passed structural checks and text screening. Ingestion rejected 82 duplicate candidates and 14 additional runtime validation or scan failures. Similarity screening samples five-word shingles and may miss semantic duplicates. No third-party license has been individually approved and no agent behavior has been execution-tested. All 1,576 source links were fetched and compared to the recorded SHA-256 digests. See [link evidence](../skills/index/links.json). An automated [license triage](../skills/index/license-evidence.json) found 676 matching adjacent notices and 532 matching repository notices. The other 336 external entries require manual investigation. A matched notice alone cannot clear an adaptation. These are indexed entries, not a certified 1,500-skill release.

Verified locally on Windows with Node 24 and Python 3.12. Frozen install, strict checks, ESLint, four production builds, 25 Vitest checks, three pytest checks and three Chromium tests across two viewport sizes passed. Compose configuration parsed successfully. The isolated PostgreSQL 17 test rolled back an injected failure and reloaded all 1,576 records. Docker Desktop failed to start and Windows blocked the Redis binary. The complete queue and search test remains pending. Direct GitHub resolution and both upstream raw download paths passed spot checks. Local packages were built and a clean Node consumer exercised discovery imports, installation, offline update and removal. The five-query search smoke test returned all five expected IDs within the first five results. This measures retrieval only.

## Outstanding work

- Review licensing, attribution, duplicate quality and linked resources per entry. Audit sample outcomes on real agent versions. The 32 originals cover the initial engineering topics.
- Opt-in multi-file installation passed an eight-file round trip, including offline import. The API lists two archived snapshots. Add installer selection of historical snapshots, semver constraints, deprecation transitions, crash recovery and stronger defenses against concurrent path changes. The installer defaults to the instruction file and resolves dependencies against one snapshot.
- Exercise native agent discovery on each OS. The adapter tests verify file operations. Codex CLI 0.180.0-alpha.5, Gemini CLI 0.74.1 and OpenCode 1.19.6 on Windows listed react-performance after installation and omitted it after removal. Continue is an experimental export.
- The site and API run on a shared free Render service. Test database recovery and worker reconciliation, provision immutable storage, instrument service-level metrics and run load tests. The API uses the snapshot directly. The optional mirror is independent.
- The npm account ansh-jain is verified. npm 0.2.0 contains the earlier snapshot. Version 0.3.0 is distributed via GitHub Releases. PyPI authentication is pending. See GitHub Releases for tested archives. Submission is PR-based. The inactive CI definition produces release candidates and requires maintainer promotion.

GitHub refused workflow creation because the Git OAuth credential lacks the workflow scope. The two Actions definitions are inactive under docs/workflow-templates. A maintainer with workflow write permission must review and move them to .github/workflows before CI can run.

## Operational checks

- GET /v1/snapshots lists archived GitHub release assets. Check SHA-256 against the downloaded bytes before parsing. The current API snapshot uses a separate compact serialization.
- GET /v1/skills/:id/review returns the hash, license evidence and matched text patterns. Regenerate with python scripts/reviews.py after ingestion and license triage. Startup rejects stale instruction hashes. Signals include examples and negated instructions. No signal implies approval.
- GET /health includes process-local counts, server errors, mean elapsed milliseconds and search cache statistics. Restarting the process resets these counters. The cache retains at most 256 validated queries per instance.
- Run pnpm exec tsx scripts/load-test.ts for a local Fastify injection test with 16 concurrent callers. The Windows run completed 1,280 requests with zero errors, 957 cache hits and a p95 of 118 ms during a concurrent build. This excludes transport and cold starts. Measure real traffic separately before sizing infrastructure.
- Run docker compose --env-file .env.example run --build --rm -e MIRROR_CHECK=1 worker on an isolated development stack. The test uses temporary table, queue and index names. It adds an obsolete row and search document, runs a second sync and checks reconciliation. For the PostgreSQL rollback check add -e POSTGRES_ONLY=1 before worker. Use dedicated development credentials. Search publication and database commit are separate operations. Retry the full job if either fails. The public API reads the deployed snapshot throughout.

## SkillProof evaluation preview

After human review, import a genuine public result with `pnpm exec tsx scripts/import-evaluation.ts public.json path/to/SKILL.md`. The second file must match the original catalog bytes. Review the separate skills/index/evaluations.json before committing. The API returns current and historical entries from GET /v1/skills/:id/evaluations. Compare the version and entry digest. Bundle identity is separate. Removing the index restores empty results. No installation runs a model.

Use `SKILLPROOF_CLI` to point at a trusted installed SkillProof dist/cli.js for `pnpm cli preview-local ./candidate`. The browser only copies a command. Local checks passed with pnpm check, lint, test (27), build and pnpm exec playwright test (5). No simulated results have been imported.
