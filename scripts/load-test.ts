import { createApi } from "../apps/api/server";
import assert from "node:assert/strict";
const server = createApi();
const times: number[] = [];
try {
  await server.ready();
  const start = performance.now();
  await Promise.all(
    Array.from({ length: 16 }, async (_, i) => {
      for (let n = 0; n < 80; n++) {
        const then = performance.now();
        const result = await server.inject({
          url:
            "/v1/skills?query=" +
            (n % 4 === 0
              ? "unique-" + i + "-" + n
              : ["react", "python", "api", "test"][n % 4]),
          remoteAddress: "192.0.2." + (i + 1),
        });
        assert.equal(result.statusCode, 200);
        if (n % 4) assert(result.json().length);
        times.push(performance.now() - then);
      }
    }),
  );
  times.sort((a, b) => a - b);
  const stats = (await server.inject("/health")).json().metrics;
  assert(
    stats.cache.hits > 0 && stats.cache.entries === 256 && stats.errors === 0,
  );
  console.log({
    requests: times.length,
    durationMs: Math.round(performance.now() - start),
    p95Ms: times[Math.floor(times.length * 0.95)],
    stats,
  });
} finally {
  await server.close();
}
