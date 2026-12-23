import { parse } from "yaml";
import { z } from "zod";
export const slug = z
  .string()
  .max(64)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  .refine((s) => !/^(con|prn|aux|nul|com\d|lpt\d)$/.test(s));
export function validate(text: string) {
  const m = /^---\r?\n([\s\S]+?)\r?\n---\r?\n([\s\S]+)$/.exec(text);
  if (!m || !m[2].trim() || m[1].length > 16000)
    throw Error("Expected YAML frontmatter and instructions");
  const meta = z
    .object({
      name: slug,
      description: z.string().trim().min(1).max(1024),
      metadata: z.record(z.string(), z.string()).optional(),
    })
    .parse(parse(m[1], { maxAliasCount: 0 }));
  return {
    ...meta,
    dependencies: z
      .array(slug)
      .parse(
        meta.metadata?.dependencies?.trim().split(/\s+/).filter(Boolean) ?? [],
      ),
  };
}
export function scan(text: string) {
  return Object.entries({
    override: /ignore (all )?(previous|prior) instructions/i,
    pipe: /\b(curl|wget)\b[^\n]*\|\s*(ba)?sh/i,
    secret: /BEGIN .*PRIVATE KEY|ghp_[a-zA-Z0-9]{30}/,
    destructive: /rm\s+-rf\s+\//,
    control: /[\u202a-\u202e\u2066-\u2069]/,
  })
    .filter(([, r]) => r.test(text))
    .map(([key]) => key);
}
export const paths = new Map(
  Object.entries({
    codex: ".agents/skills",
    claude: ".claude/skills",
    cursor: ".cursor/skills",
    copilot: ".github/skills",
    gemini: ".gemini/skills",
    opencode: ".opencode/skills",
    windsurf: ".windsurf/skills",
    cline: ".cline/skills",
    roo: ".roo/skills",
    continue: ".continue/skills",
    export: "skill-exports",
  }),
);
export function location(agent: string, global = false) {
  const path = paths.get(agent);
  if (!path) throw Error("Unknown adapter");
  if (global && agent === "copilot") return ".copilot/skills";
  if (global && agent === "opencode") return ".config/opencode/skills";
  if (global && agent === "windsurf") return ".agents/skills";
  return path;
}
