import reviews from "../../skills/index/reviews.json";
const reviewMap = new Map(Object.entries(reviews.entries));
const archives = [
  {
    version: "0.3.0",
    count: 1576,
    sha256: "37ecc0e69e22794ff92e0b804f8713bd21afe89e25e23c6b8098cf17366a8900",
  },
  {
    version: "0.2.0",
    count: 1557,
    sha256: "26eab385c481a37ce9f7b5d76ca60612c20199aa42aaf37fe5d5eb0adc983093",
  },
].map((row) => ({
  ...row,
  url:
    "https://github.com/ANSH-JAIN-0210/agent-skills-store/releases/download/v" +
    row.version +
    "/catalog.json",
}));
import { preview, collections } from "../../packages/discovery";
import type { FastifyInstance } from "fastify";
import { catalog } from "../../packages/registry";
import { createHash } from "node:crypto";
const base = "https://agent-skills-store.onrender.com";
const escape = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export function pages(api: FastifyInstance) {
  for (const skill of catalog) {
    if (reviewMap.get(skill.id)?.sha256 !== skill.sha256)
      throw Error("Stale review for " + skill.id);
  }
  api.get("/v1/snapshots", async () => archives);
  api.get<{ Params: { id: string } }>(
    "/v1/skills/:id/review",
    async (req, res) =>
      reviewMap.get(req.params.id) ??
      res.code(404).send({ error: "Unknown skill" }),
  );
  const sitemap =
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    ["/", "/docs/", ...catalog.map((x) => "/skills/" + x.id)]
      .map((path) => "<url><loc>" + base + path + "</loc></url>")
      .join("") +
    "</urlset>";
  api.get("/v1/collections", async () => collections);
  api.get("/sitemap.xml", async (_, r) =>
    r.type("application/xml").send(sitemap),
  );
  api.get("/robots.txt", async (_, r) =>
    r
      .type("text/plain")
      .send("User-agent: *\nAllow: /\nSitemap: " + base + "/sitemap.xml\n"),
  );
  const snapshot = JSON.stringify(catalog);
  const sha256 = createHash("sha256").update(snapshot).digest("hex");
  const url = "/v1/snapshots/" + sha256 + ".json";
  api.get("/v1/snapshots/latest", async () => ({
    sha256,
    url,
    count: catalog.length,
  }));
  api.get(url, async (_, r) =>
    r
      .header("cache-control", "public,max-age=31536000,immutable")
      .type("application/json")
      .send(snapshot),
  );
  const byId = new Map(catalog.map((x) => [x.id, x]));
  api.get<{ Params: { id: string } }>("/skills/:id", async (req, r) => {
    const skill = byId.get(req.params.id);
    if (!skill) return r.code(404).send({ error: "Unknown skill" });
    const {
      id,
      description,
      license,
      source,
      category,
      attribution,
      sha256,
      version,
    } = skill;
    const review = reviewMap.get(id)!;
    const link = base + "/skills/" + id;
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${id} · Agent Skills Store</title>
<link rel="canonical" href="${link}"><meta name="description" content="${escape(description)}"><meta property="og:title" content="${id} · Agent Skills Store"><meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${link}"><meta property="og:image" content="${base}/preview.png"><meta name="twitter:card" content="summary_large_image">
<style>body{font:17px/1.6 system-ui;margin:0;background:#f8f8f4;color:#242520}main{max-width:790px;margin:auto;padding:5vw;overflow-wrap:anywhere}nav{display:flex;justify-content:space-between;border-bottom:1px solid #ddd;padding-bottom:24px;margin-bottom:56px}a{color:inherit;text-underline-offset:5px}h1{font-size:clamp(34px,6vw,58px);letter-spacing:-.06em;line-height:1;margin:12px 0}small{font-weight:700;color:#a63b0b}pre{background:#242520;color:white;padding:18px;border-radius:12px;white-space:pre-wrap}section{border:1px solid #ddd;border-radius:16px;background:white;margin:32px 0;padding:24px}code{font-size:14px}h2{margin:0;letter-spacing:-.04em}</style></head><body><main><nav><a href="/">← Agent Skills Store</a><a href="/docs/">Installation guide</a></nav><small>${escape(category)} · ${escape(version)}</small><h1>${id}</h1><p>${escape(description)}</p><section><h2>Before you install</h2><p>License evidence · ${escape(review.licenseEvidence)}</p><p>Automated text checks · ${escape(review.signals.join(", ") || "No tracked patterns found")}</p><p>These checks include examples and warnings. Review the pinned instructions and any linked files before running commands. Agent behavior has not been tested.</p></section><section><h2>Preview installation</h2><pre>${escape(preview(skill))}</pre>Use CLI v0.3.0 and review the source and permissions first. Include <code>--bundle</code> to inspect additional files. Automated screening cannot guarantee safe behavior.</section><h2>Source and license</h2><p>${escape(attribution)} · ${escape(license)}</p><a href="${escape(source)}">Read pinned instructions ↗</a> · <a href="/v1/skills/${id}">View JSON</a><p><code>SHA-256 ${sha256}</code></p></main></body></html>`;
    return r
      .header("cache-control", "public,max-age=300")
      .type("text/html")
      .send(html);
  });
}
