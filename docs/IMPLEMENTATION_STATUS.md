# Baseline
2026-12-23. GitHub reported a public, size-zero repository with default branch main. ls-remote returned no refs. Fresh clone contained only .git, no commits, branches, manifests or tests to run. No starter in supplied workspace or skill-named archive in Downloads.

## Developer preview

The checked-in audit includes 1,544 external entries and 32 original skills. All 1,576 have unique IDs and SHA-256 hashes and passed structural checks and text screening. Ingestion rejected 82 duplicate candidates and 14 additional runtime validation or scan failures. Similarity screening samples five-word shingles and may miss semantic duplicates. No third-party license has been individually approved and no agent behavior has been execution-tested. All 1,576 source links were fetched and compared to the recorded SHA-256 digests. See [link evidence](../skills/index/links.json). An automated [license triage](../skills/index/license-evidence.json) found 676 matching adjacent notices and 532 matching repository notices. The other 336 external entries require manual investigation. A matched notice alone cannot clear an adaptation. These are indexed entries, not a certified 1,500-skill release.

Verified locally on Windows with Node 24 and Python 3.12. Frozen install, strict checks, ESLint, four production builds, 23 Vitest checks, three pytest checks and three Chromium tests across two viewport sizes passed. Compose configuration parsed successfully. Local Docker Desktop failed to initialize with a WSL registration error, so the database, queue and search mirror still need runtime validation. Direct GitHub resolution and both upstream raw download paths passed spot checks. Local packages were built and a clean Node consumer exercised discovery imports, installation, offline update and removal. The five-query search smoke test returned all five expected IDs within the first five results. This measures retrieval only.

## Outstanding work

- Review licensing, attribution, duplicate quality and linked resources per entry. Audit sample outcomes on real agent versions. The 32 originals cover the initial engineering topics.
- Opt-in multi-file installation passed an eight-file round trip, including offline import. Add historical snapshots, semver constraints, deprecation transitions, crash recovery and stronger defenses against concurrent path changes. The installer defaults to the instruction file and resolves dependencies against one snapshot.
- Exercise native agent discovery on each OS. The adapter tests verify file operations. Codex CLI 0.178.0-alpha.5 on Windows listed react-performance as enabled after installation and absent after removal. Continue is an experimental export.
- The site and API run on a shared free Render service. Test database recovery and worker reconciliation, provision immutable storage, instrument service-level metrics and run load tests. The API uses the snapshot directly. The optional mirror is independent.
- The npm account ansh-jain is verified. npm 0.2.0 contains the earlier snapshot. Version 0.3.0 is distributed via GitHub Releases. PyPI authentication is pending. See GitHub Releases for tested archives. Submission is PR-based. The inactive CI definition produces release candidates and requires maintainer promotion.

GitHub refused workflow creation because the Git OAuth credential lacks the workflow scope. The two Actions definitions are inactive under docs/workflow-templates. A maintainer with workflow write permission must review and move them to .github/workflows before CI can run.
