# Architecture
A reviewed JSON snapshot separates ingestion from serving. The web and API read metadata. Only the local CLI and Node SDK can write skills. Treat upstream text as untrusted even after validation. MCP has no file arguments.

## Data flow

Python reads pinned Git blobs via cat-file. A Node subprocess validates each candidate with the installer parser. Python records SHA-256 over the original bytes, tracks upstream license declarations and screens duplicate content. The index stores metadata only for external entries. Original skills are also embedded in the CLI. A refreshed candidate requires review before it replaces the snapshot.

The v1 schema is in skills/schema-v1.json. Standard frontmatter stays inside SKILL.md. Registry data stays outside. A whitespace-separated list of exact snapshot IDs in metadata.dependencies is the optional local extension. Additive registry fields may ship in v1. For incompatible changes, derive a new index from the same pins, publish parallel API paths and compare ID and hash sets before migrating clients. Keep the prior snapshot for rollback.

Next.js renders a static catalog with client-side filtering. Fastify and the stdio MCP service share in-memory search. The Node SDK separates HTTP discovery from local transactions. It resolves dependencies before writes, checks for links and local modifications, serializes cooperating writers per adapter, stages backups and verifies bytes before replacing the lock. Cache entries are addressed by digest. Unexpected process death requires manual recovery.

The optional BullMQ worker mirrors the snapshot to PostgreSQL and Meilisearch. These mirrors do not determine which skills can be installed.
