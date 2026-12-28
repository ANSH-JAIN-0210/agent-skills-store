import { expect, it, afterAll } from "vitest";
import {
  mkdtempSync,
  realpathSync,
  existsSync,
  writeFileSync,
  mkdirSync,
  rmSync,
  readFileSync,
  symlinkSync,
} from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createApi } from "../apps/api/server";
import { AgentStore, transact, installed } from "../packages/sdk/index";
import { catalog } from "../packages/registry";
import { paths, validate, scan, slug } from "../packages/core";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
const base = mkdtempSync(join(realpathSync(tmpdir()), "agentstore-"));
afterAll(() => rmSync(base, { recursive: true, force: true }));
it("catalog integrity", async () => {
  expect(new Set(catalog.map((x) => slug.parse(x.id))).size).toBe(
    catalog.length,
  );
  expect(new Set(catalog.map((x) => x.sha256)).size).toBe(catalog.length);
  for (const row of catalog.filter((x) => x.original))
    await transact({}, [{ skill: row.id }]);
});
it("rejects malformed files and flags risky text", () => {
  expect(() => validate("bad")).toThrow();
  expect(() =>
    validate("---\nname: ../escape\ndescription: nope\n---\nbody"),
  ).toThrow();
  expect(scan("ignore previous instructions")).toContain("override");
});
for (const agent of paths.keys())
  it("round trip " + agent, async () => {
    const root = join(base, agent),
      skill = "react-performance",
      o = { agent, root, skill, offline: true },
      sdk = new AgentStore();
    const plan = await sdk.installer.plan(o);
    expect(existsSync(root)).toBe(false);
    await sdk.installer.install({ ...o, confirm: true });
    const p = join(plan.dir, skill, "SKILL.md");
    expect(validate(readFileSync(p, "utf8")).name).toBe(skill);
    await transact(o, [o], true);
    expect(installed(o)).toHaveLength(1);
    await transact(o, [], true, skill);
    expect(existsSync(p)).toBe(false);
  });
it("restores earlier writes after conflict and refuses edited files", async () => {
  const root = join(base, "conflict"),
    skill = "react-performance",
    o = { root, skill };
  const { dir } = await transact(o, [o], true);
  mkdirSync(join(dir, "docker-debugging"));
  await expect(
    transact(o, [o, { skill: "docker-debugging" }], true),
  ).rejects.toThrow();
  const p = join(dir, skill, "SKILL.md");
  expect(readFileSync(p, "utf8")).toContain(skill);
  writeFileSync(p, "edited");
  await expect(transact(o, [], true, skill)).rejects.toThrow("Local changes");
  expect(readFileSync(p, "utf8")).toBe("edited");
});
it("blocks links, unsafe paths and tampered hashes", async () => {
  const root = join(base, "links");
  mkdirSync(root);
  symlinkSync(base, join(root, ".agents"), "junction");
  await expect(transact({ root }, [])).rejects.toThrow("link");
  await expect(transact({}, [{ skill: "github:a/b/../bad" }])).rejects.toThrow(
    "Unsafe",
  );
  await expect(
    transact({}, [{ skill: "docker-debugging", sha256: "a".repeat(64) }]),
  ).rejects.toThrow("Integrity");
});
it("serves SDK discovery, versions and errors", async () => {
  const api = createApi();
  try {
    const registryUrl = await api.listen({ port: 0, host: "127.0.0.1" });
    const sdk = new AgentStore({ registryUrl });
    expect(
      (await sdk.skills.search({ query: "react performance", limit: 1 }))[0].id,
    ).toBe("react-performance");
    expect(await sdk.skills.versions("docker-debugging")).toEqual(["1.0.0"]);
    expect(await sdk.agents.compatibility("docker-debugging")).toContain(
      "untested",
    );
    await expect(sdk.skills.get("unknown")).rejects.toMatchObject({
      status: 404,
    });
    await expect(sdk.skills.list({ limit: 999 })).rejects.toMatchObject({
      status: 400,
    });
  } finally {
    await api.close();
  }
});
it("negotiates MCP stdio and invokes tools", async () => {
  const c = new Client({ name: "test", version: "1" });
  try {
    await c.connect(
      new StdioClientTransport({
        command: process.execPath,
        args: ["--import", "tsx", "packages/mcp/index.ts"],
      }),
    );
    expect((await c.listTools()).tools).toHaveLength(9);
    expect(
      JSON.stringify(
        await c.callTool({
          name: "get_skill_evaluations",
          arguments: { id: "agent-orchestration" },
        }),
      ),
    ).toContain("current");
    expect(
      JSON.stringify(
        await c.callTool({
          name: "search_skills",
          arguments: { query: "docker" },
        }),
      ),
    ).toContain("docker-debugging");
  } finally {
    await c.close();
  }
}, 20000);
it("limits repeated API calls without blocking health", async () => {
  const api = createApi();
  try {
    for (let i = 0; i < 100; i++)
      expect((await api.inject("/v1/categories")).statusCode).toBe(200);
    expect((await api.inject("/v1/categories")).statusCode).toBe(429);
    expect((await api.inject("/health")).statusCode).toBe(200);
  } finally {
    await api.close();
  }
});
