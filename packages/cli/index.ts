#!/usr/bin/env node
import { manifest } from "../sdk/bundle";
import { Command } from "commander";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, resolve, basename } from "node:path";
import { createInterface } from "node:readline/promises";
import { get, search } from "../registry";
import { slug, validate, scan, paths, location } from "../core";
import { AgentStore, installed, transact, safe } from "../sdk/index";
import { z } from "zod";
const cli = new Command()
  .name("agentstore")
  .argument(
    "<command>",
    "search list info inspect add remove update agents doctor scan validate init publish export import",
  )
  .argument("[value]")
  .option("--bundle", "include verified references, scripts and assets")
  .option("--global")
  .option("--project")
  .option("--agent <name>", "destination", "codex")
  .option("--ref <revision>")
  .option("--dry-run")
  .option("--offline")
  .option("--json")
  .option("-y, --yes")
  .option("--non-interactive")
  .option("--limit <number>", "page size", "20")
  .parse();
const [cmd, v] = cli.args,
  o = cli.opts();
async function main() {
  if (o.global && o.project) throw Error("Choose one scope");
  const limit = z.coerce.number().int().positive().max(2000).parse(o.limit);
  const p = resolve(v ?? ".");
  switch (cmd) {
    case "preview-local": {
      const { execFileSync } = await import("node:child_process");
      if (!process.env.SKILLPROOF_CLI)
        throw Error("Set SKILLPROOF_CLI to the installed dist/cli.js");
      return JSON.parse(
        execFileSync(
          process.execPath,
          [
            resolve(process.env.SKILLPROOF_CLI),
            "inspect",
            p,
            "--format",
            "json",
          ],
          { encoding: "utf8" },
        ),
      );
    }
    case "search":
      return search({ query: v, limit });
    case "list":
      return search({ limit });
    case "info":
    case "inspect":
      return get(v);
    case "agents":
      return [...paths.keys()].map((agent) => ({
        agent,
        path: location(agent, o.global),
        runtime: "untested",
      }));
    case "doctor":
      return {
        node: process.version,
        skillDirectories: await new AgentStore().agents.detect(),
        installed: installed(o),
      };
    case "init": {
      const name = slug.parse(basename(p));
      if (o.dryRun) return { p, name };
      mkdirSync(safe(p), { recursive: true });
      writeFileSync(
        join(p, "SKILL.md"),
        "---\nname: " +
          name +
          "\ndescription: Describe when to use this skill\n---\n\n# " +
          name +
          "\n",
        { flag: "wx" },
      );
      return { p };
    }
    case "scan":
    case "validate":
    case "publish": {
      const body = readFileSync(safe(join(p, "SKILL.md")), "utf8"),
        issues = scan(body);
      if (issues.length) process.exitCode = 2;
      if (cmd === "scan") return { issues };
      const meta = validate(body);
      if (meta.name !== basename(p)) throw Error("Directory must match name");
      if (cmd === "validate") return meta;
      if (issues.length || body.includes("Describe when to use"))
        throw Error("Resolve findings before submission");
      const out = resolve(meta.name + ".submission.json");
      if (!o.dryRun)
        writeFileSync(out, JSON.stringify({ meta, body }, null, 2), {
          flag: "wx",
        });
      return {
        out,
        next: "Review this local artifact and submit SKILL.md via a pull request.",
      };
    }
    case "export":
      return installed(o);
    case "add":
    case "remove":
    case "update":
    case "import":
      break;
    default:
      throw Error("Unknown command. See --help");
  }
  if (cmd !== "update" && !v) throw Error("Argument required");
  const requests =
    cmd === "add"
      ? [{ skill: v }]
      : cmd === "update"
        ? installed(o)
            .filter((x) => !v || x.id === v)
            .map((x) => ({
              skill: x.source,
              ref: o.ref ?? x.commit ?? undefined,
            }))
        : cmd === "import"
          ? z
              .array(
                z.object({
                  source: z.string(),
                  files: manifest.optional(),
                  sha256: z.string(),
                  commit: z.string().nullable(),
                }),
              )
              .parse(
                JSON.parse(
                  readFileSync(safe(p), "utf8").replace(/^\uFEFF/, ""),
                ),
              )
              .map((x) => ({
                skill: x.source,
                sha256: x.sha256,
                files: x.files,
                ref: x.commit ?? undefined,
              }))
          : [];
  const remove = cmd === "remove" ? v : undefined;
  if (!o.json) console.error("Checking sources and integrity…");
  const plan = await transact(o, requests, false, remove);
  if (o.dryRun) return plan;
  if (!o.yes) {
    if (!process.stdin.isTTY || o.nonInteractive || o.json)
      throw Error("Use --dry-run or explicitly pass --yes");
    console.dir(plan, { depth: null });
    const rl = createInterface({
      input: process.stdin,
      output: process.stderr,
    });
    try {
      if (
        (await rl.question(
          "Agent instructions can change behavior. Apply? [y/N] ",
        )) !== "y"
      )
        throw Error("Cancelled");
    } finally {
      rl.close();
    }
  }
  return transact(
    o,
    plan.changes.map((x) => ({
      skill: x.source,
      ref: x.commit ?? undefined,
      sha256: x.sha256,
      files: x.files,
    })),
    true,
    remove,
  );
}
main()
  .then((x) => {
    if (o.json || cmd === "export") console.log(JSON.stringify(x, null, 2));
    else if (cmd === "search" || cmd === "list")
      for (const r of x as ReturnType<typeof search>)
        console.log(r.id + "  " + r.description.slice(0, 140));
    else console.dir(x, { depth: null });
  })
  .catch((e) => {
    console.error(o.json ? JSON.stringify({ error: e.message }) : e.message);
    process.exitCode = 1;
  });
