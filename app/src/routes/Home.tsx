import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CompanyMeta, loadCompanies } from "../lib/data";

export default function Home() {
  const [companies, setCompanies] = useState<CompanyMeta[] | null>(null);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<"name" | "count">("count");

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

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-2xl font-semibold text-lc-text-strong">
          Companies
        </h1>
        <p className="text-sm text-lc-muted mt-1">
          {companies ? `${companies.length} companies` : "Loading…"} · Click a
          company to see the questions they've asked.
        </p>
      </section>

      <div className="flex flex-wrap gap-3 items-center">
        <input
          className="input flex-1 min-w-[240px]"
          placeholder="Search companies…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <div className="flex items-center gap-1 text-sm">
          <span className="text-lc-muted mr-1">Sort:</span>
          <button
            className={`btn ${sort === "count" ? "!border-lc-yellow !text-lc-yellow" : ""}`}
            onClick={() => setSort("count")}
          >
            # Questions
          </button>
          <button
            className={`btn ${sort === "name" ? "!border-lc-yellow !text-lc-yellow" : ""}`}
            onClick={() => setSort("name")}
          >
            A–Z
          </button>
        </div>
      </div>

      {!companies ? (
        <div className="text-lc-muted">Loading companies…</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {filtered.map((c) => (
            <Link
              key={c.slug}
              to={`/company/${c.slug}`}
              className="group rounded-lg border border-lc-border bg-lc-bg-2 hover:bg-lc-bg-3
                         hover:border-lc-yellow/50 transition-colors p-4 flex flex-col gap-2"
            >
              <div className="font-medium text-lc-text-strong group-hover:text-lc-yellow truncate">
                {c.name}
              </div>
              <div className="text-xs text-lc-muted flex items-center justify-between">
                <span>{c.total} questions</span>
                <span>{c.variants.length} views</span>
              </div>
            </Link>
          ))}
          {filtered.length === 0 && (
            <div className="col-span-full text-center text-lc-muted py-12">
              No companies match.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
