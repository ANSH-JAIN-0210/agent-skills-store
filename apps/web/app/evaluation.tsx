"use client";
import { useState, useEffect } from "react";
import type { evaluations } from "../../../packages/evaluations";
type Data = ReturnType<typeof evaluations>;
export function Evaluation({ id }: { id: string }) {
  const [data, set] = useState<Data | null | false>(null),
    [copied, status] = useState("");
  useEffect(() => {
    const c = new AbortController();
    fetch("/v1/skills/" + encodeURIComponent(id) + "/evaluations", {
      signal: c.signal,
    })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then(set)
      .catch(() => {
        if (!c.signal.aborted) set(false);
      });
    return () => c.abort();
  }, [id]);
  function report(x: Data["current"][number]) {
    return (
      <article
        key={x.timestamp + x.suiteDigest}
        style={{ margin: "1em 0", padding: 0 }}
      >
        <strong>
          {x.incomplete ? "Incomplete" : "Measured"} · {x.model} ·{" "}
          {x.version ?? "Unknown version"}
        </strong>
        <div>
          {x.suiteId} · {x.timestamp.slice(0, 10)} · {x.repeat} repeats
        </div>
        <div>
          {((100 * (x.retained + x.regressions)) / x.valid).toFixed(1)}% →{" "}
          {((100 * (x.retained + x.gains)) / x.valid).toFixed(1)}% passed
        </div>
        <div>
          {x.gains} gains · {x.regressions} regressions · {x.retained} retained
          · {x.persistent} persistent failures · {x.incomplete} incomplete
        </div>
        <a href={x.reproduction}>Reproduce this run</a>
      </article>
    );
  }
  const command = "skillproof inspect ./candidate --installed ./installed";
  return (
    <section
      aria-label="Evaluation"
      style={{
        marginTop: 20,
        padding: 16,
        borderRadius: 12,
        background: "#eef4ed",
      }}
    >
      <h3>Evaluation</h3>
      <div role="status">
        {data === null
          ? "Loading evaluations…"
          : !data
            ? "Evaluations unavailable"
            : data.current.length
              ? "Maintainer-reviewed results for this entry file. No independent certification."
              : data.history.length
                ? "Only older versions have evidence."
                : "No measured results for this version."}
      </div>
      {data && data.current.map(report)}
      {data && data.history.length > 0 && (
        <details>
          <summary>History · stale digest or version</summary>
          {data.history.map(report)}
        </details>
      )}
      <button
        style={{ marginTop: 12, textDecoration: "underline" }}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(command);
            status("Copied");
          } catch {
            status(command);
          }
        }}
      >
        Check locally
      </button>{" "}
      <span aria-live="polite">{copied}</span>
    </section>
  );
}
