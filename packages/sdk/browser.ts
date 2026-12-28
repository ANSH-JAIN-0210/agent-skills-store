export type Skill = {
  id: string;
  description: string;
  category: string;
  tags: string[];
  source: string;
  commit: string;
  maintainer: string;
  attribution: string;
  license: string;
  licenseSource: string;
  sha256: string;
  version: string;
  validation: string;
  security: string;
  evaluation: string;
  compatibility: string;
  deprecated: boolean;
  installs: number | null;
  dependencies: string[];
  original: boolean;
};
export type Query = {
  query?: string;
  limit?: number;
  offset?: number;
  category?: string;
  signal?: AbortSignal;
};
export type Options = {
  registryUrl?: string;
  timeoutMs?: number;
  token?: string;
  fetch?: typeof fetch;
  retries?: number;
};
export class RegistryError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export class Reader {
  private cache = new Map<string, { until: number; value: unknown }>();
  constructor(private options: Options = {}) {}
  async read<T>(path: string, signal?: AbortSignal): Promise<T> {
    const o = this.options,
      url =
        (o.registryUrl ?? "https://agent-skills-store.onrender.com").replace(
          /\/$/,
          "",
        ) +
        "/v1/" +
        path;
    signal?.throwIfAborted();
    const c = this.cache.get(url);
    if (c && c.until > Date.now()) return structuredClone(c.value) as T;
    for (let i = 0; ; i++) {
      const deadline = AbortSignal.timeout(o.timeoutMs ?? 10000);
      const r = await (o.fetch ?? fetch)(url, {
        signal: signal ? AbortSignal.any([signal, deadline]) : deadline,
        headers: {
          Accept: "application/json",
          ...(o.token ? { Authorization: "Bearer " + o.token } : {}),
        },
      });
      if (r.ok) {
        if (r.headers.get("x-registry-version") !== "1")
          throw new RegistryError(409, "Unsupported registry");
        const value = await r.json();
        if (this.cache.size >= 100) this.cache.clear();
        this.cache.set(url, {
          until: Date.now() + 30000,
          value: structuredClone(value),
        });
        return value as T;
      }
      if (i >= (o.retries ?? 2) || r.status < 500)
        throw new RegistryError(r.status, r.statusText);
      await new Promise((resolve) => setTimeout(resolve, 200 * 2 ** i));
    }
  }
  skills = {
    search: (q: Query = {}) =>
      this.read<Skill[]>(
        "skills?" +
          new URLSearchParams({
            query: q.query ?? "",
            category: q.category ?? "",
            limit: String(q.limit ?? 20),
            offset: String(q.offset ?? 0),
          }),
        q.signal,
      ),
    list: (q: Query = {}) => this.skills.search(q),
    get: (id: string, s?: AbortSignal) =>
      this.read<Skill>("skills/" + encodeURIComponent(id), s),
    evaluations: (id: string, s?: AbortSignal) =>
      this.read<{ current: unknown[]; history: unknown[] }>(
        "skills/" + encodeURIComponent(id) + "/evaluations",
        s,
      ),
    versions: (id: string, s?: AbortSignal) =>
      this.read<string[]>("skills/" + encodeURIComponent(id) + "/versions", s),
  };
}
