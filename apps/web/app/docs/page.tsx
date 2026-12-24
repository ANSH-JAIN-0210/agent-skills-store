export default function Docs() {
  return (
    <article>
      <h1>Install a skill</h1>
      <p>
        For the newest skills, download version 0.3.0 from{" "}
        <a href="https://github.com/ANSH-JAIN-0210/agent-skills-store/releases/tag/v0.3.0">
          GitHub Releases
        </a>
        . Check SHA256SUMS before installing. The unscoped npm package named
        agentstore belongs to a different project.
      </p>
      <pre>
        {
          "npm install -g ./ansh-jain-agentstore-cli-0.3.0.tgz\nagentstore add react-performance --dry-run"
        }
      </pre>
      <h2>Explore by task</h2>
      <p>
        Start with <a href="/?collection=global">Launch worldwide</a> to test
        languages, billing and dates. Try searching for diseño web, 时区 or
        भुगतान. These terms help you find selected skills. Instructions remain in
        their original language.
      </p>
      <p>
        For the full collection list and skill IDs, use{" "}
        <a href="/v1/collections">GET /v1/collections</a>.
      </p>
      <h2>Build from source</h2>
      <p>
        Use Node 24 and pnpm 11. From a clean checkout of the{" "}
        <a href="https://github.com/ANSH-JAIN-0210/agent-skills-store">
          repository
        </a>
        , build the CLI and use its absolute path from your target project.
      </p>
      <pre>
        {
          "pnpm install --frozen-lockfile\npnpm --filter @ansh-jain/agentstore-cli build\nnode /path/to/packages/cli/dist/index.js add react-performance --dry-run"
        }
      </pre>
      <h2>Review before applying</h2>
      <p>
        Inspect the full upstream instructions and license. Remove --dry-run to
        confirm. The default writes .agents/skills in your current directory.
        Use --agent claude for .claude/skills. Keep .agentstore for rollback
        checks and offline reuse. By default only SKILL.md is installed. Add
        --bundle --dry-run to review additional files and their hashes. Scripts
        are copied without execution.
      </p>
      <h2>Discover through HTTP</h2>
      <p>
        Try <a href="/v1/skills?query=docker">public search</a> or inspect the{" "}
        <a href="/v1/snapshots/latest">latest snapshot digest</a>. For local
        development, run the API separately.
      </p>
      <pre>
        {
          'pnpm api\n# In another terminal\ncurl "http://127.0.0.1:4100/v1/skills?query=react&limit=5"'
        }
      </pre>
      <p>
        Use GET /v1/categories to find filters. Increase offset for the next
        page. Run pnpm mcp for read-only stdio tools.
      </p>
      <a href="/">← Explore the registry</a>
    </article>
  );
}
