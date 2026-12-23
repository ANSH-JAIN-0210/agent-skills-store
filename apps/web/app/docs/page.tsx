export default function Docs() {
  return (
    <article>
      <h1>Install a skill</h1>
      <p>
        Use Node 24 and pnpm 11. From a clean checkout of the{" "}
        <a href="https://github.com/ANSH-JAIN-0210/agent-skills-store">
          repository
        </a>
        , build the CLI and use its absolute path from your target project.
      </p>
      <pre>
        {
          "pnpm install --frozen-lockfile\npnpm --filter @agentstore/cli build\nnode /path/to/packages/cli/dist/index.js add react-performance --dry-run"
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
