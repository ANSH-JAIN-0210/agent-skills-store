import { readFileSync } from "node:fs";
import { get } from "../packages/registry";
import { importReviewed } from "../packages/evaluations";
import { publicReport } from "../packages/evaluation-schema";
const [report, entry] = process.argv.slice(2);
const r = publicReport.parse(JSON.parse(readFileSync(report, "utf8")));
importReviewed(r, get(r.catalogId), readFileSync(entry));
