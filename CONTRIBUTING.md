# Submit a skill

1. Create a lowercase directory with pnpm cli init my-skill. Write specific instructions, failure conditions and a reproducible example. Review the [open specification](https://agentskills.io/specification).
2. Run pnpm cli validate my-skill and pnpm cli scan my-skill. The publish subcommand creates a local review file. It never uploads.
3. For original contributions, confirm MIT rights and commit the directory under skills/original. Include a review scenario and expected result. External submissions should provide a canonical repository, revision, path, license evidence and author attribution instead of copying third-party files.
4. Maintainers review permissions, behavior, overlapping entries, embedded links, dependencies and scripts. Use full Git history for ingestion. Inspect the snapshot diff, run the README checks and merge through a reviewed PR. Reindex after squash if source commits change.
5. For removal requests provide the canonical source and reason. Remove the entry from the snapshot, add a persistent exclusion to ingestion and document replacements before the next release.
