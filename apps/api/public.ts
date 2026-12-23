import { createReadStream, readdirSync, statSync } from "node:fs";
import { join, extname } from "node:path";
import { createApi } from "./server";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
const root = join(process.cwd(), "apps/web/out");
const types: Record<string, string> = {
  ".js": "text/javascript",
  ".html": "text/html",
  ".css": "text/css",
  ".txt": "text/plain",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".json": "application/json",
  ".xml": "application/xml",
};
const files = new Map<
  string,
  { path: string; mime: string; size: number; etag: string }
>();
for (const name of readdirSync(root, { recursive: true, encoding: "utf8" })) {
  const mime = types[extname(name)];
  if (!mime) continue;
  const path = join(root, name),
    stat = statSync(path);
  if (!stat.isFile()) continue;
  const url = "/" + name.replaceAll("\\", "/");
  const info = {
    path,
    mime,
    size: stat.size,
    etag:
      '"' + createHash("sha256").update(readFileSync(path)).digest("hex") + '"',
  };
  files.set(url, info);
  if (url.endsWith("/index.html")) {
    files.set(url.slice(0, -10), info);
    if (url !== "/index.html") files.set(url.slice(0, -11), info);
  }
}
if (!files.has("/") || !files.has("/docs"))
  throw Error("Incomplete website export");
const server = createApi();
server.get("/*", { config: { rateLimit: false } }, async (req, reply) => {
  const url = req.url.split("?")[0];
  const item = files.get(url);
  if (!item) return reply.code(404).send({ error: "Not found" });
  reply
    .header(
      "cache-control",
      url.startsWith("/_next/static/")
        ? "public,max-age=31536000,immutable"
        : "public,max-age=0,must-revalidate",
    )
    .header("etag", item.etag);
  if (req.headers["if-none-match"] === item.etag) return reply.code(304).send();
  return reply
    .type(item.mime)
    .header("content-length", item.size)
    .send(createReadStream(item.path));
});
await server.listen({
  host: process.env.HOST ?? "127.0.0.1",
  port: Number(process.env.PORT ?? 4100),
});
for (const signal of ["SIGTERM", "SIGINT"])
  process.once(signal, () => void server.close());
