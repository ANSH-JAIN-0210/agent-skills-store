import { evaluations } from "../../packages/evaluations";
import { pages } from "./pages";
import helmet from "@fastify/helmet";
import Fastify from "fastify";
import rateLimit from "@fastify/rate-limit";
import { z } from "zod";
import { categories, search, catalog } from "../../packages/registry";
import { pathToFileURL } from "node:url";
export function createApi() {
  const api = Fastify({
    trustProxy:
      process.env.RENDER === "true"
        ? (_ip: string, hop: number) => hop === 0
        : false,
    bodyLimit: 8192,
    logger: process.env.LOG === "1",
  });
  api.register(helmet, {
    contentSecurityPolicy: {
      directives: {
        scriptSrc: ["'self'", "'unsafe-inline'"],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
        upgradeInsecureRequests: null,
      },
    },
  });
  api.register(rateLimit, { max: 100, timeWindow: "1 minute" });
  const cache = new Map<string, ReturnType<typeof search>>();
  let hits = 0,
    misses = 0,
    errors = 0,
    completed = 0,
    elapsed = 0;
  api.addHook("onResponse", async (_, reply) => {
    completed++;
    if (reply.statusCode >= 500) errors++;
    elapsed += reply.elapsedTime;
  });
  let requests = 0;
  api.addHook("onRequest", async (_, reply) => {
    if (_.url.startsWith("/v1/"))
      reply
        .header("access-control-allow-origin", "*")
        .header("access-control-expose-headers", "x-registry-version")
        .header("cross-origin-resource-policy", "cross-origin");
    requests++;
    reply.header("x-registry-version", "1");
  });
  api.get("/health", { config: { rateLimit: false } }, async () => ({
    ok: true,
    revision: process.env.RENDER_GIT_COMMIT ?? "local",
    skills: catalog.length,
    requests,
    metrics: {
      completed,
      errors,
      meanMs: completed ? Math.round((elapsed * 100) / completed) / 100 : 0,
      cache: { hits, misses, entries: cache.size },
    },
  }));
  api.register(async (api) => {
    pages(api);
    api.get<{ Params: { id: string } }>(
      "/v1/skills/:id/evaluations",
      async (req, res) => {
        const row = catalog.find((x) => x.id === req.params.id);
        return row
          ? evaluations(row)
          : res.code(404).send({ error: "Unknown skill" });
      },
    );
    api.get("/v1/categories", async () => categories);
    api.get("/v1/skills", async (req, res) => {
      const q = z
        .object({
          query: z.string().max(128).optional(),
          category: z.string().max(80).optional(),
          limit: z.coerce.number().int().min(1).max(100).optional(),
          offset: z.coerce.number().int().nonnegative().optional(),
        })
        .safeParse(req.query);
      if (!q.success) return res.code(400).send({ error: "Invalid query" });
      const key = JSON.stringify(q.data);
      const cached = cache.get(key);
      if (cached) {
        hits++;
        cache.delete(key);
        cache.set(key, cached);
        return cached;
      }
      misses++;
      const result = search(q.data);
      if (cache.size >= 256) cache.delete(cache.keys().next().value!);
      cache.set(key, result);
      return result;
    });
    for (const suffix of ["", "/versions"])
      api.get<{ Params: { id: string } }>(
        "/v1/skills/:id" + suffix,
        async (req, res) => {
          const row = catalog.find((x) => x.id === req.params.id);
          if (!row) return res.code(404).send({ error: "Unknown skill" });
          return suffix ? [row.version] : row;
        },
      );
  });
  return api;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await createApi().listen({
    port: Number(process.env.PORT ?? 4100),
    host: process.env.HOST ?? "127.0.0.1",
  });
