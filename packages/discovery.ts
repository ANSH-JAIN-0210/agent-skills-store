import picks from "../skills/curated.json";
export const collections = [
  {
    slug: "global",
    label: "Launch worldwide",
    ids: [
      "rtl-layout-review",
      "multi-currency-checkout",
      "time-zone-regression",
      "i18n-localization",
      "stripe-best-practices",
    ],
  },
  {
    slug: "ship",
    label: "Build a product",
    ids: [
      "brainstorming",
      "enhance-prompt",
      "frontend-design",
      "supabase-postgres-best-practices",
      "webapp-testing",
    ],
  },
  {
    slug: "fix",
    label: "Fix a bug",
    ids: [
      "systematic-debugging",
      "test-driven-development",
      "agent-browser",
      "verification-before-completion",
    ],
  },
  {
    slug: "grow",
    label: "Reach customers",
    ids: ["customer-research", "content-strategy", "ai-seo", "seo-audit"],
  },
  {
    slug: "agents",
    label: "Build an agent",
    ids: [
      "find-skills",
      "mcp-builder",
      "agent-orchestration",
      "prompt-injection-defense",
      "rag-evaluation",
    ],
  },
];
const featured = [
  "frontend-design",
  "systematic-debugging",
  "multi-currency-checkout",
  "agent-browser",
  "supabase-postgres-best-practices",
  "rtl-layout-review",
  "ai-seo",
  "time-zone-regression",
  ...picks.map((x) => x.id),
];
const aliases: Record<string, string> = {
  "frontend-design":
    "web design diseño web design de sites conception web 网页设计 ウェブデザイン वेब डिजाइन تصميم مواقع",
  "systematic-debugging":
    "debug fix bugs depuración depuração débogage 调试 デバッグ डिबगिंग تصحيح الأخطاء",
  "agent-browser":
    "browser automation automatización del navegador automação do navegador automatisation navigateur 浏览器自动化 ブラウザ自動化 ब्राउज़र स्वचालन أتمتة المتصفح",
  "time-zone-regression":
    "timezone dst time zones zona horaria fuso horário fuseau horaire 时区 タイムゾーン समय क्षेत्र المنطقة الزمنية",
  "multi-currency-checkout":
    "payments pagos pagamentos paiements 多币种 決済 भुगतान المدفوعات",
  "rtl-layout-review":
    "rtl arabic hebrew localization واجهة عربية עברית 右から左",
  "supabase-postgres-best-practices":
    "database base de datos banco de dados base de données 数据库 データベース डेटाबेस قواعد البيانات",
  "customer-research":
    "investigación de clientes pesquisa de clientes étude client 客户研究 顧客調査 ग्राहक अनुसंधान أبحاث العملاء",
};
export const normalize = (s: string) => s.normalize("NFC").toLowerCase().trim();
export const searchable = (x: {
  id: string;
  description: string;
  source: string;
}) =>
  normalize(
    [
      x.id,
      x.description,
      ...x.source.split("/").slice(3, 5),
      aliases[x.id] ?? "",
    ].join(" "),
  );
export function rank(id: string) {
  const i = featured.indexOf(id);
  return i < 0 ? featured.length : i;
}
export function preview(x: { id: string; source: string }) {
  if (!featured.includes(x.id)) return "agentstore add " + x.id + " --dry-run";
  const [, , , owner, repo, , commit, ...parts] = x.source.split("/");
  return (
    "agentstore add github:" +
    owner +
    "/" +
    repo +
    "/" +
    parts.slice(0, -1).join("/") +
    " --ref " +
    commit +
    " --dry-run"
  );
}
