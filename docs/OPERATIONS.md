# Operations

## Deployment
Build the Next.js project from apps/web with workspace dependencies available and enable access to files outside that directory. The snapshot is built into the site. Rebuild on refresh. Put the API container behind HTTPS with request limits and configure HOST=0.0.0.0 and PORT. Probe /health and compare its skill count to audit.json. Use a same-origin proxy for web SDK clients. The public service runs at https://agent-skills-store.onrender.com on the free Singapore plan. Main branch pushes trigger a Docker rebuild. The public container uses node --import tsx apps/api/public.ts to serve the Next export and API on one port. The optional mirrors run separately. The service can cold-start after inactivity.

For local services copy .env.example to .env and run docker compose up --build. Use distinct secrets outside development and URL-encode credentials in connection strings. Only the API is bound to loopback. PostgreSQL initialization runs on a fresh volume. Use a dedicated database. The worker replaces the skills table on each sync and submits an upsert to Meilisearch. Inspect task completion and rebuild stale search documents separately. The serving path still uses the immutable JSON snapshot. Redis schedules mirror updates only.

## Refresh and rollback
The proposed scheduled workflow fetches a candidate primary HEAD and retains the second pin. Inspect the uploaded diff and all changed licenses and attributions. Pin accepted revisions in scripts/index.py, regenerate and review. Store build artifacts by commit and verify SHA256SUMS. Restore the prior application images and matching snapshot together on regression. Do not auto-promote candidate archives. Release to npm or PyPI only from a verified owner account after clean package installation tests.

## Evaluation
The benchmark measures local search across five fixed queries and thirty repetitions each. It is a smoke test. For independent human evaluations, pipe JSON lines with skill, sha256, agent, version, passed (boolean) and milliseconds to python scripts/evaluate.py. It checks snapshot identity and reports counts and median time by agent version. Never run imported skills on a privileged runner.
