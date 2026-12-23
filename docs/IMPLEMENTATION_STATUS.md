# Baseline
2026-12-23. GitHub reported a public, size-zero repository with default branch main. ls-remote returned no refs. Fresh clone contained only .git, no commits, branches, manifests or tests to run. No starter in supplied workspace or skill-named archive in Downloads.

## Developer preview

The checked-in audit includes 1,528 external entries and eight original skills. All 1,536 have unique IDs and SHA-256 hashes and passed structural checks and text screening. Ingestion rejected 82 duplicate candidates and 14 additional runtime validation or scan failures. Similarity screening samples five-word shingles and may miss semantic duplicates. No third-party license has been individually approved and no agent behavior has been execution-tested. A full live link sweep is pending. These are indexed entries, not a certified 1,500-skill release.

Verified locally on Windows with Node 24 and Python 3.12. Frozen install, strict checks, ESLint, four production builds, 17 Vitest checks, three pytest checks and two Chromium viewport tests passed. Compose configuration parsed successfully. The Docker Desktop Linux engine pipe was unavailable, so the database, queue and search mirror still need runtime validation. Direct GitHub resolution and both upstream raw download paths passed spot checks. Local packages were built and a clean Node consumer exercised discovery imports, installation, offline update and removal. The five-query search smoke test returned all five expected IDs within the first five results. This measures retrieval only.

## Outstanding work

- Review licensing, attribution, duplicate quality and linked resources per entry. Audit sample outcomes on real agent versions. Expand original coverage beyond the initial eight skills.
- Support multi-file installation with individual file hashes and review. Add historical snapshots, semver constraints, deprecation transitions, crash recovery and stronger defenses against concurrent path changes. The installer currently handles a single instruction file and exact snapshot dependencies only.
- Exercise native agent discovery on each OS. The adapter tests verify file operations. Continue is an experimental export.
- Deploy the site and API, test database recovery and worker reconciliation, provision immutable storage, instrument service-level metrics and run load tests. The API uses the snapshot directly. The optional mirror is independent.
- Confirm registry ownership before npm and PyPI publication. No package has been published. Submission is PR-based. CI produces release candidates and requires maintainer promotion.

GitHub refused workflow creation because the Git OAuth credential lacks the workflow scope. The two Actions definitions are inactive under docs/workflow-templates. A maintainer with workflow write permission must review and move them to .github/workflows before CI can run.
