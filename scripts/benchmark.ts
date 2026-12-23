import { search } from "../packages/registry";
const cases = [
  ["docker", "docker-debugging"],
  ["postgres", "postgres-performance"],
  ["react performance", "react-performance"],
  ["incident response", "incident-response"],
  ["memory leak", "node-memory-leak"],
];
const timings: number[] = [];
let hits = 0;
for (const [query, expected] of cases) {
  for (let i = 0; i < 30; i++) {
    const start = performance.now();
    const found = search({ query, limit: 5 });
    timings.push(performance.now() - start);
    if (!i && found.some((x) => x.id === expected)) hits++;
  }
}
timings.sort((a, b) => a - b);
console.log({
  cases: cases.length,
  hitsAt5: hits,
  runs: timings.length,
  p95Ms: timings[Math.floor(0.95 * timings.length)],
});
