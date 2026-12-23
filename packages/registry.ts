import data from "../skills/index/catalog.json";
import type { Query } from "./sdk/browser";
export const catalog = data;
export const categories = [...new Set(data.map((x) => x.category))].sort();
export function search({
  query = "",
  category = "",
  offset = 0,
  limit = 20,
}: Query = {}) {
  const words = query.trim().toLowerCase().split(/\s+/);
  return data
    .filter(
      (x) =>
        (!category || x.category === category) &&
        words.every((w) =>
          (x.id + " " + x.description).toLowerCase().includes(w),
        ),
    )
    .sort(
      (a, b) =>
        Number(b.id.includes(words[0])) - Number(a.id.includes(words[0])),
    )
    .slice(offset, offset + limit);
}
export function get(id: string) {
  const row = data.find((x) => x.id === id);
  if (!row) throw Error("Unknown skill: " + id);
  return row;
}
