# Security

Report sensitive issues through GitHub private vulnerability reporting if enabled or contact the maintainer privately. Keep credentials and private logs out of issues. Include the revision, platform, source identifier and a minimal harmless reproduction.

Treat skill instructions as untrusted input. Review all text before enabling an agent. Never give an unreviewed skill access to secrets, tools or production workspaces. The scanner is heuristic. SHA-256 checks equality with a snapshot and cannot establish author identity or safety. Use trusted project roots without concurrent writers.

If installation is interrupted, inspect .agentstore/<agent>/writing and lock.json. Preserve backups before restoring missing directories by hand. Clear the writing directory only after reconciling all hashes. Revoke affected secrets separately.
