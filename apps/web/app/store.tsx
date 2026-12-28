"use client";
import {
  collections,
  preview,
  rank,
  normalize,
  searchable,
} from "../../../packages/discovery";
import { Evaluation } from "./evaluation";
import { useState, useEffect, useRef } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  Search,
  ArrowUpRight,
  X,
  Copy,
  Database,
  Boxes,
  CodeXml,
  Activity,
  BrainCircuit,
  ChartSpline,
  Container,
  Workflow,
  Terminal,
  ChevronDown,
} from "lucide-react";
type Row = {
  id: string;
  description: string;
  category: string;
  source: string;
  license: string;
  original: boolean;
  attribution: string;
  sha256: string;
};
const icons = [
  CodeXml,
  Container,
  Activity,
  Database,
  Workflow,
  BrainCircuit,
  ChartSpline,
  Boxes,
];
function Artwork() {
  return (
    <svg viewBox="0 0 420 300" aria-hidden className="art">
      <defs>
        <pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="7" cy="7" r="1" fill="#d5cec1" />
        </pattern>
      </defs>
      <rect width="420" height="300" fill="url(#dots)" />
      <g stroke="#25221e" strokeWidth="1.8" strokeLinejoin="round">
        {[102, 51, 0].map((dy, i) => (
          <g key={dy} transform={"translate(0 " + dy + ")"}>
            <path
              d="M72 87 210 18 348 87V104L210 174 72 104Z"
              fill={["#25221e", "#d1cabc", "#d54616"][i]}
            />
            <path
              d="M72 87 210 18 348 87 210 157Z"
              fill={["#ede8dc", "#fffdf6", "#ff692e"][i]}
            />
            <path d="M210 157V174" />
            {[0, 1, 2].map((j) => (
              <path
                key={j}
                stroke={i === 0 ? "white" : "#25221e"}
                d={"M" + (303 + j * 9) + " " + (117 - j * 4.5) + "v6"}
              />
            ))}
          </g>
        ))}
        <path
          d="M170 73 139 88 170 104M250 73 281 88 250 104M239 60 181 116"
          fill="none"
          strokeWidth="9"
        />
        <path d="M46 48h14m-7-7v14M364 227h14m-7-7v14M347 29h14m-7-7v14" />
      </g>
    </svg>
  );
}
export default function Store({ rows }: { rows: Row[] }) {
  const [q, setQ] = useState(""),
    [cat, set] = useState("All skills"),
    [count, more] = useState(12),
    [sort, order] = useState("Featured"),
    [copied, copy] = useState(false);
  const [pack, choose] = useState("");
  const current = collections.find((p) => p.slug === pack);
  function selectPack(slug: string) {
    choose(slug);
    set("All skills");
    setQ("");
    more(12);
    history.replaceState(null, "", slug ? "/?collection=" + slug : "/");
  }
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get(
      "collection",
    );
    if (initial && collections.some((p) => p.slug === initial)) choose(initial);
    function key(e: KeyboardEvent) {
      if (
        e.key === "/" &&
        document.activeElement !== input.current &&
        !document.querySelector("[role=dialog]")
      ) {
        e.preventDefault();
        input.current?.focus();
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const results = rows.filter(
    (x) =>
      (!current || current.ids.includes(x.id)) &&
      (cat === "All skills" || x.category === cat) &&
      normalize(q)
        .split(/\s+/)
        .every((t) => searchable(x).includes(t)),
  );
  if (sort === "Name A–Z") results.sort((a, b) => a.id.localeCompare(b.id));
  else
    results.sort((a, b) =>
      current
        ? current.ids.indexOf(a.id) - current.ids.indexOf(b.id)
        : rank(a.id) - rank(b.id),
    );
  return (
    <main>
      <section className="hero">
        <div>
          <small>
            <i /> OPEN SOURCE REGISTRY
          </small>
          <h1>
            Skills for your
            <br />
            AI agents<span>.</span>
          </h1>
          <p>
            Explore {rows.length.toLocaleString("en-US")} skills, inspect their
            sources and install from your terminal.
          </p>
        </div>
        <Artwork />
      </section>
      <label className="search">
        <Search />
        <input
          ref={input}
          value={q}
          onChange={(e) => {
            if (pack) selectPack("");
            setQ(e.target.value);
            more(12);
          }}
          placeholder="Search skills by name or task…"
          aria-label="Search skills"
        />
        {q ? (
          <button aria-label="Clear search" onClick={() => setQ("")}>
            <X />
          </button>
        ) : (
          <kbd>/</kbd>
        )}
      </label>
      <div className="collections" aria-label="Skill collections">
        <strong>Collections</strong>
        {collections.map((p) => (
          <button
            key={p.slug}
            aria-pressed={p.slug === pack}
            onClick={() => selectPack(p.slug === pack ? "" : p.slug)}
          >
            {p.label}
          </button>
        ))}
      </div>
      <div className="chips">
        {["All skills", ...new Set(rows.map((x) => x.category))].map((c) => (
          <button
            key={c}
            aria-pressed={!current && c === cat}
            onClick={() => {
              if (pack) selectPack("");
              set(c);
              more(12);
            }}
          >
            {c}
          </button>
        ))}
      </div>
      <section id="catalog">
        <div className="bar">
          <h2>
            {q ? "Search results" : (current?.label ?? cat)}{" "}
            <em aria-live="polite">{results.length.toLocaleString("en-US")}</em>
          </h2>
          <label>
            {sort}
            <ChevronDown size={16} />
            <select
              aria-label="Sort"
              value={sort}
              onChange={(e) => order(e.target.value)}
            >
              <option>Featured</option>
              <option>Name A–Z</option>
            </select>
          </label>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {results.slice(0, count).map((x) => {
            const j = rows.indexOf(x) % 8,
              Icon = icons[j],
              command = preview(x);
            return (
              <Dialog.Root key={x.id} onOpenChange={() => copy(false)}>
                <Dialog.Trigger className="card">
                  <div>
                    <b
                      style={{
                        background: [
                          "#d9f1f4",
                          "#dfeaff",
                          "#ffe2cc",
                          "#e6e0fd",
                          "#f9dedc",
                          "#d6efde",
                          "#ffedbc",
                          "#eee4d3",
                        ][j],
                      }}
                    >
                      <Icon />
                    </b>
                    <small>{x.category}</small>
                    <ArrowUpRight size={20} />
                  </div>
                  <h3>{x.id}</h3>
                  <p>{x.description}</p>
                  <footer>
                    {x.original
                      ? "Store original"
                      : x.source.split("/").slice(3, 5).join(" / ")}
                    <span>{x.license.slice(0, 18)}</span>
                  </footer>
                </Dialog.Trigger>
                <Dialog.Portal>
                  <Dialog.Overlay className="shade" />
                  <Dialog.Content className="modal">
                    <Dialog.Close
                      aria-label="Close"
                      className="absolute right-5 top-5"
                    >
                      <X />
                    </Dialog.Close>
                    <small>{x.category}</small>
                    <Dialog.Title>{x.id}</Dialog.Title>
                    <Dialog.Description>{x.description}</Dialog.Description>
                    <p>
                      {x.attribution} · {x.license}
                    </p>
                    <code>SHA-256 {x.sha256}</code>
                    <p>
                      Use CLI v0.3.0. Review the source and license first. Use
                      --bundle to include supporting files. Agent behavior is
                      untested.
                    </p>
                    <div className="command">
                      <Terminal size={18} />
                      <span>{command}</span>
                      <button
                        aria-label="Copy command"
                        onClick={async () => {
                          await navigator.clipboard.writeText(command);
                          copy(true);
                        }}
                      >
                        {copied ? "Copied" : <Copy size={17} />}
                      </button>
                    </div>
                    <a href={x.source}>View source ↗</a> ·{" "}
                    <a href={"/skills/" + x.id}>Permalink</a> ·{" "}
                    <a href="/docs/">Installation guide</a>
                    <Evaluation id={x.id} />
                  </Dialog.Content>
                </Dialog.Portal>
              </Dialog.Root>
            );
          })}
        </div>
        {!results.length && (
          <p>No matching skills. Try a shorter query or select All skills.</p>
        )}
        {count < results.length && (
          <button className="load" onClick={() => more(count + 12)}>
            Load more skills ↓
          </button>
        )}
      </section>
    </main>
  );
}
