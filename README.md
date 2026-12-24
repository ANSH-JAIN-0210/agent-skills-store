# Agent Skills Store

An open-source skill registry for AI agents. Search instructions, inspect pinned sources and preview what an installation will change.

[Live marketplace](https://agent-skills-store.onrender.com/) · [Docs](https://agent-skills-store.onrender.com/docs/) · [Public API](https://agent-skills-store.onrender.com/v1/categories) · [Downloads](https://github.com/ANSH-JAIN-0210/agent-skills-store/releases/tag/v0.3.0)

**Developer preview.** The [snapshot](skills/index/audit.json) contains 1,576 unique IDs, including 32 originals. Every entry passed metadata, content and heuristic text checks. Agent execution and per-entry license reviews are pending. See [implementation status](docs/IMPLEMENTATION_STATUS.md), [attribution](NOTICE.md) and [security guidance](SECURITY.md).

## Start with a task

| Collection | What you can do |
| --- | --- |
| [Launch worldwide](https://agent-skills-store.onrender.com/?collection=global) | Check Arabic layouts, currency precision and daylight saving changes before rollout. |
| [Build a product](https://agent-skills-store.onrender.com/?collection=ship) | Turn an idea into a design, review the database and test the web app. |
| [Fix a bug](https://agent-skills-store.onrender.com/?collection=fix) | Reproduce the symptom, isolate the cause and write a regression test. |
| [Reach customers](https://agent-skills-store.onrender.com/?collection=grow) | Turn customer interviews into topics and review how search engines find them. |
| [Build an agent](https://agent-skills-store.onrender.com/?collection=agents) | Find existing skills, design an MCP integration and evaluate retrieval. |

Try `diseño web`, `调试`, `भुगतान`, `المنطقة الزمنية` or `データベース` in the [marketplace](https://agent-skills-store.onrender.com/). Selected skills have multilingual search terms. Source instructions retain their original language.

## Preview an install

Use Node 24 and the [0.3.0 release](https://github.com/ANSH-JAIN-0210/agent-skills-store/releases/tag/v0.3.0) for the latest bundled catalog. Older npm packages use an earlier snapshot.

```sh
npm install -g https://github.com/ANSH-JAIN-0210/agent-skills-store/releases/download/v0.3.0/ansh-jain-agentstore-cli-0.3.0.tgz
agentstore add time-zone-regression --dry-run
```

### Three original skills to try

- [RTL layout review](skills/original/rtl-layout-review/SKILL.md) checks focus order, mirrored controls and a mixed Arabic and Latin invoice number.
- [Time zone regression](skills/original/time-zone-regression/SKILL.md) reproduces skipped and repeated calendar times with fixed test dates.
- [Multi-currency checkout](skills/original/multi-currency-checkout/SKILL.md) tests rounding, refunds and currency precision with sandbox fixtures.

Browse [16 additional selections](skills/curated.json) from eight upstream projects, including [Anthropic frontend design](https://agent-skills-store.onrender.com/skills/frontend-design), [Supabase Postgres practices](https://agent-skills-store.onrender.com/skills/supabase-postgres-best-practices) and [Vercel browser automation](https://agent-skills-store.onrender.com/skills/agent-browser). Featured order is editorial. See [source and license notes](NOTICE.md).

## Try it locally

Use Node 24, pnpm 11.25.0, Git and Python 3.11+. No service credentials are required.

```sh
git clone https://github.com/ANSH-JAIN-0210/agent-skills-store.git
cd agent-skills-store
pnpm install --frozen-lockfile
pnpm build
pnpm dev
```

Open http://localhost:3000 and press / to focus search. The docs live at /docs. Run pnpm api in another terminal for the HTTP clients. The website reads the same snapshot directly.

## Preview and install

```sh
pnpm cli search "react performance"
pnpm cli inspect react-performance
pnpm cli add react-performance --agent codex --project --dry-run
pnpm cli add github:Jeffallan/claude-skills/plugin/skills/react-expert --ref 2a775921812cc1621a104c29adc2a72d0d243b9d --dry-run
```

Use **node /absolute/path/to/packages/cli/dist/index.js** in place of pnpm cli from another project. Installation defaults to the current folder. Remove --dry-run after reviewing the source, license, additional required files and target directory. Confirm when prompted. The default install copies SKILL.md. Add --bundle --dry-run to inspect supporting files and their hashes. The bundle permits up to 64 additional files totaling 5 MB under approved paths. Unsupported extensions, links, unsafe paths and oversized downloads fail closed. No shell commands in a skill are run.

| Task | CLI arguments |
| --- | --- |
| Discover | list --limit 50, info ID, agents, doctor |
| Select destination | --agent claude, --global, --project |
| Maintain | update [ID], remove ID, export > lock.json, import lock.json |
| Author | init my-skill, validate my-skill, scan my-skill, publish my-skill |
| Automate | --json --non-interactive --yes, --offline, --dry-run |

Use a single agent and scope per lock. Export outputs JSON. Update uses the current bundled snapshot and preserves custom commit pins unless --ref is passed. Rebuild after refreshing the catalog. A mismatched snapshot fails closed during import. Keep .agentstore for managed changes, cached files and integrity checks. Publishing produces a local submission for [review](CONTRIBUTING.md). Use NODE_USE_ENV_PROXY=1 with HTTPS_PROXY on proxy-aware Node 24 installations.

## Use from code

Install the tested archives from GitHub Releases. The unscoped npm name agentstore belongs to a different project. For the CLI use the following command.

```sh
npm install -g https://github.com/ANSH-JAIN-0210/agent-skills-store/releases/download/v0.3.0/ansh-jain-agentstore-cli-0.3.0.tgz
agentstore search docker
```

 Run pnpm pack inside packages/sdk, then install the resulting .tgz with npm install in a consumer project. ESM only. CommonJS consumers can use dynamic import.

```ts
import { AgentStore } from "@ansh-jain/agentstore-sdk"
const store = new AgentStore()
console.log(await store.skills.search({query:"docker",limit:10}))
console.log(await store.installer.plan({skill:"docker-debugging",agent:"codex"}))
```

Use Reader from @ansh-jain/agentstore-sdk/browser for read-only access. A custom URL affects discovery only. Installation always uses the CLI or SDK snapshot. The [Python client](packages/python) offers discovery and optional local CLI delegation.

HTTP GET endpoints under /v1 include /skills, /skills/:id, /skills/:id/versions and /categories. Search accepts query, category, limit (1–100) and offset. Versions returns the indexed revision only. /health includes an aggregate process request counter. LOG=1 enables Fastify logs. Avoid collecting sensitive query strings.

For MCP configure a stdio client with command node and the absolute path to packages/mcp/dist/index.js as its only argument. Tools are search_skills, get_skill, inspect_skill, list_categories, check_compatibility, get_install_instructions, validate_skill and scan_skill. Validation and scanning take plain text.

## Verify and maintain

```sh
python -m pip install -r requirements.txt
pnpm check
pnpm lint
pnpm test
pnpm build
python -m pytest packages/python
pnpm exec playwright install chromium
pnpm exec playwright test
pnpm exec tsx scripts/benchmark.ts
```

Run pnpm ingest from a full Git checkout to rebuild from pinned repositories. This downloads Git objects to .sources and requires the Node dependencies. Run node scripts/links.mjs to regenerate the live link report and python scripts/rights.py to triage declared licenses against pinned notices. Run python scripts/check-links.py 10 to sample the first ten sources, or omit the count to check all. The [architecture](docs/ARCHITECTURE.md), [matrix](docs/COMPATIBILITY.md), [operations](docs/OPERATIONS.md) and [roadmap](docs/ROADMAP.md) describe boundaries and release gates.

![Marketplace preview](docs/preview.png)
