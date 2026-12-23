import { validate, scan } from "../packages/core";
import { createInterface } from "node:readline";
for await (const line of createInterface({ input: process.stdin })) {
  try {
    const { text, id } = JSON.parse(line);
    const meta = validate(text);
    console.log(meta.name === id && !scan(text).length ? "pass" : "flagged");
  } catch {
    console.log("invalid");
  }
}
