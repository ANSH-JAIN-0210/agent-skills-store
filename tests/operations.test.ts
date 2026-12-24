import { createApi } from "../apps/api/server";
import { get } from "../packages/registry";
import { it, expect } from "vitest";
it("exposes pinned reviews and archived releases", async () => {
  const api = createApi();
  try {
    const review = (
      await api.inject("/v1/skills/react-performance/review")
    ).json();
    expect(review.sha256).toBe(get("react-performance").sha256);
    expect(review.licenseEvidence).toBe("original");
    expect((await api.inject("/skills/react-performance")).body).toContain(
      "Before you install",
    );
    expect((await api.inject("/v1/skills/unknown-id/review")).statusCode).toBe(
      404,
    );
    expect(
      (await api.inject("/v1/snapshots"))
        .json()
        .map((x: { version: string }) => x.version),
    ).toEqual(["0.3.0", "0.2.0"]);
  } finally {
    await api.close();
  }
});
it("keeps paginated results separate and rejects invalid queries before caching", async () => {
  const api = createApi();
  try {
    const query = "/v1/skills?limit=1&offset=";
    const first = await api.inject(query + "0");
    expect((await api.inject(query + "1")).body).not.toBe(first.body);
    expect((await api.inject(query + "0")).body).toBe(first.body);
    expect((await api.inject(query + "-1")).statusCode).toBe(400);
    expect((await api.inject("/health")).json().metrics.cache).toEqual({
      hits: 1,
      misses: 2,
      entries: 2,
    });
  } finally {
    await api.close();
  }
});
