# Architecture
A reviewed JSON snapshot separates ingestion from serving. The web and API read metadata. Only the local CLI and Node SDK can write skills. Treat upstream text as untrusted even after validation. MCP has no file arguments.
