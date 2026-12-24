# Compatibility matrix

All targets use a directory named after the skill containing SKILL.md. Paths below are relative to the project root and home directory respectively. The tests exercise local file creation, update, verification and removal on Windows. On Windows, the v0.3.0 CLI installed react-performance into separate temporary Git projects. Codex CLI 0.180.0-alpha.5 (app-server skills/list), Gemini CLI 0.74.1 (skills list) and OpenCode 1.19.6 (debug skill) discovered the installed skill, then omitted it after removal. No client versions or operating systems are certified for agent execution. Linux and macOS are CI targets. Detection checks existing skill directories only. Confirm discovery and trust settings in the target client before use.

| Adapter and documentation | Project | User | Configuration and limitations |
| --- | --- | --- | --- |
| [Codex](https://developers.openai.com/codex/skills/) | .agents/skills | .agents/skills | Shared path, check conflicts |
| [Claude Code](https://code.claude.com/docs/en/skills) | .claude/skills | .claude/skills | Check workspace trust |
| [Cursor](https://cursor.com/docs/context/skills) | .cursor/skills | .cursor/skills | Review discovery settings |
| [Copilot](https://docs.github.com/en/copilot/concepts/agents/about-agent-skills) | .github/skills | .copilot/skills | Client support varies |
| [Gemini CLI](https://geminicli.com/docs/cli/skills/) | .gemini/skills | .gemini/skills | Confirm enabled skills |
| [OpenCode](https://opencode.ai/docs/skills/) | .opencode/skills | .config/opencode/skills | Check skill permissions and XDG overrides |
| [Windsurf](https://docs.windsurf.com/windsurf/cascade/skills) | .windsurf/skills | .agents/skills | Shared global path |
| [Cline](https://docs.cline.bot/customization/skills) | .cline/skills | .cline/skills | Confirm Skills enabled |
| [Roo](https://docs.roocode.com/features/skills) | .roo/skills | .roo/skills | No mode-specific overrides |
| Continue | .continue/skills | .continue/skills | Experimental export only, native discovery unconfirmed |
| export | skill-exports | skill-exports | Manual import required |

Use one adapter per shared path to avoid lock conflicts. No adapter edits agent configuration or enables tools automatically.
