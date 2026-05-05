import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CompanyMeta, loadCompanies } from "../lib/data";

const ACCENTS = [
  "bg-rose-500/10 text-rose-300",
  "bg-amber-500/10 text-amber-300",
  "bg-emerald-500/10 text-emerald-300",
  "bg-sky-500/10 text-sky-300",
  "bg-violet-500/10 text-violet-300",
  "bg-fuchsia-500/10 text-fuchsia-300",
  "bg-teal-500/10 text-teal-300",
  "bg-orange-500/10 text-orange-300",
];

function accentFor(slug: string) {
  let h = 0;
  for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) >>> 0;
  return ACCENTS[h % ACCENTS.length];
}

export default function Home() {
  const [companies, setCompanies] = useState<CompanyMeta[] | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get("q") ?? "";
  const sort: "name" | "count" =
    searchParams.get("sort") === "name" ? "name" : "count";

  function patch(updates: Record<string, string | null>) {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [k, v] of Object.entries(updates)) {
          if (v == null || v === "") next.delete(k);
          else next.set(k, v);
        }
        return next;
      },
      { replace: true },
    );
  }
  const setQ = (v: string) => patch({ q: v || null });
  const setSort = (v: "name" | "count") =>
    patch({ sort: v === "count" ? null : v });

  useEffect(() => {
    loadCompanies().then(setCompanies);
  }, []);

  const filtered = useMemo(() => {
    if (!companies) return [];
    const needle = q.trim().toLowerCase();
    let arr = needle
      ? companies.filter(
          (c) =>
            c.name.toLowerCase().includes(needle) || c.slug.includes(needle),
        )
      : companies.slice();
    arr.sort((a, b) =>
      sort === "name" ? a.name.localeCompare(b.name) : b.total - a.total,
    );
    return arr;
  }, [companies, q, sort]);

  const total = companies?.length ?? 0;

  return (
    <div className="space-y-8">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-tight font-semibold text-lc-text-strong tracking-tight">
            Browse companies
          </h1>
          <p className="text-sm text-lc-muted mt-1.5">
            {companies
              ? `${total.toLocaleString()} companies indexed from the LeetCode tag dump.`
              : "Loading the company index…"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <SortToggle value={sort} onChange={setSort} />
        </div>
      </section>

      <div className="relative">
        <svg
          viewBox="0 0 24 24"
          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-lc-faint pointer-events-none"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" strokeLinecap="round" />
        </svg>
        <input
          className="input w-full pl-9"
          placeholder="Search companies (e.g. amazon, stripe, jane-street)…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {!companies ? (
        <SkeletonGrid />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {filtered.map((c) => {
            const accent = accentFor(c.slug);
            return (
              <Link
                key={c.slug}
                to={`/company/${c.slug}`}
                className="group card hover:border-lc-border-strong hover:bg-lc-surface-2 transition-colors p-4 flex items-center gap-3"
              >
                <span
                  className={`grid place-items-center w-10 h-10 rounded-lg font-semibold text-base shrink-0 ${accent}`}
                >
                  {c.name.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-lc-text-strong group-hover:text-lc-yellow truncate">
                    {c.name}
                  </div>
                  <div className="text-xs text-lc-muted mt-0.5">
                    {c.total.toLocaleString()} questions · {c.variants.length}{" "}
                    {c.variants.length === 1 ? "view" : "views"}
                  </div>
                </div>
                <span className="text-lc-faint group-hover:text-lc-yellow transition-colors">
                  →
                </span>
              </Link>
            );
          })}
          {filtered.length === 0 && (
            <div className="col-span-full text-center text-lc-muted py-16 border border-dashed border-lc-border rounded-xl">
              No companies match “{q}”.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function SortToggle({
  value,
  onChange,
}: {
  value: "name" | "count";
  onChange: (v: "name" | "count") => void;
}) {
  return (
    <div className="inline-flex items-center bg-lc-surface border border-lc-border rounded-lg p-0.5 text-[13px]">
      {(
        [
          ["count", "Most questions"],
          ["name", "A–Z"],
        ] as const
      ).map(([k, label]) => (
        <button
          key={k}
          onClick={() => onChange(k)}
          className={`px-3 py-1.5 rounded-md transition-colors ${
            value === k
              ? "bg-lc-surface-3 text-lc-text-strong"
              : "text-lc-muted hover:text-lc-text-strong"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i} className="card p-4 flex items-center gap-3 animate-pulse">
          <div className="w-10 h-10 rounded-lg bg-lc-surface-2" />
          <div className="flex-1 space-y-2">
            <div className="h-3 bg-lc-surface-2 rounded w-2/3" />
            <div className="h-2.5 bg-lc-surface-2 rounded w-1/3" />
          </div>
        </div>
      ))}
    </div>
  );
}
