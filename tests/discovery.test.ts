import { it, expect } from "vitest";
import { get, search } from "../packages/registry";
import { collections, preview } from "../packages/discovery";
import picks from "../skills/curated.json";
it("resolves every collection and emits pinned commands for new skills", () => {
  for (const group of collections)
    for (const id of group.ids) expect(get(id).id).toBe(id);
  for (const id of [
    ...picks.map((x) => x.id),
    "rtl-layout-review",
    "time-zone-regression",
    "multi-currency-checkout",
  ]) {
    const row = get(id);
    expect(preview(row)).toBe(
      "agentstore add github:" +
        row.source
          .slice(19)
          .replace("/blob/" + row.commit, "")
          .replace("/SKILL.md", "") +
        " --ref " +
        row.commit +
        " --dry-run",
    );
  }
  expect(preview(get("react-performance"))).toBe(
    "agentstore add react-performance --dry-run",
  );
});
it("supports multilingual lookup and vendor search", () => {
  for (const [term, id] of [
    ["diseño web", "frontend-design"],
    ["时区", "time-zone-regression"],
    ["भुगतान", "multi-currency-checkout"],
    ["تصحيح الأخطاء", "systematic-debugging"],
    ["anthropics", "frontend-design"],
    ["データベース", "supabase-postgres-best-practices"],
  ]) {
    expect(search({ query: term }).map((x) => x.id)).toContain(id);
  }
});
