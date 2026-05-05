import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  CompanyDataFile,
  CompanyMeta,
  ProblemsMap,
  VARIANT_LABELS,
  VARIANT_ORDER,
  VariantKey,
  loadCompanies,
  loadCompanyData,
  loadProblems,
} from "../lib/data";
import { toggleSolved, useSolvedSet } from "../lib/progress";

type SortKey =
  | "id"
  | "title"
  | "difficulty"
  | "acceptance"
  | "frequency"
  | "status";

const DIFF_ORDER: Record<string, number> = { Easy: 1, Medium: 2, Hard: 3 };

function DifficultyPill({ d }: { d: string }) {
  const cls =
    d === "Easy"
      ? "text-lc-green"
      : d === "Medium"
        ? "text-lc-orange"
        : d === "Hard"
          ? "text-lc-red"
          : "text-lc-muted";
  return <span className={`text-xs font-medium ${cls}`}>{d || "—"}</span>;
}

export default function Company() {
  const { slug = "" } = useParams();
  const [meta, setMeta] = useState<CompanyMeta | null>(null);
  const [data, setData] = useState<CompanyDataFile | null>(null);
  const [problems, setProblems] = useState<ProblemsMap | null>(null);
  const [variant, setVariant] = useState<VariantKey | null>(null);
  const [q, setQ] = useState("");
  const [diffFilter, setDiffFilter] = useState<
    "All" | "Easy" | "Medium" | "Hard"
  >("All");
  const [statusFilter, setStatusFilter] = useState<"All" | "Todo" | "Solved">(
    "All",
  );
  const [sortKey, setSortKey] = useState<SortKey>("frequency");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const solved = useSolvedSet();

  useEffect(() => {
    loadProblems().then(setProblems);
  }, []);

  useEffect(() => {
    loadCompanies().then((all) =>
      setMeta(all.find((c) => c.slug === slug) ?? null),
    );
    setData(null);
    setVariant(null);
    loadCompanyData(slug).then(setData);
  }, [slug]);

  useEffect(() => {
    if (!data || variant) return;
    const available = VARIANT_ORDER.filter((v) => data.variants[v]);
    setVariant(available[0] ?? null);
  }, [data, variant]);

  const rows = useMemo(() => {
    if (!data || !problems || !variant) return [];
    const list = data.variants[variant] || [];
    const needle = q.trim().toLowerCase();
    let out = list
      .map(([id, freq]) => {
        const p = problems[id];
        if (!p) return null;
        const [title, urlSlug, difficulty, acceptance] = p;
        return { id, freq, title, urlSlug, difficulty, acceptance };
      })
      .filter((x): x is NonNullable<typeof x> => !!x);

    if (needle)
      out = out.filter(
        (r) =>
          r.title.toLowerCase().includes(needle) || String(r.id) === needle,
      );
    if (diffFilter !== "All")
      out = out.filter((r) => r.difficulty === diffFilter);
    if (statusFilter !== "All") {
      const want = statusFilter === "Solved";
      out = out.filter((r) => solved.has(r.id) === want);
    }

    out.sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case "id":
          cmp = a.id - b.id;
          break;
        case "title":
          cmp = a.title.localeCompare(b.title);
          break;
        case "difficulty":
          cmp =
            (DIFF_ORDER[a.difficulty] ?? 99) - (DIFF_ORDER[b.difficulty] ?? 99);
          break;
        case "acceptance":
          cmp = a.acceptance - b.acceptance;
          break;
        case "frequency":
          cmp = a.freq - b.freq;
          break;
        case "status":
          cmp = (solved.has(a.id) ? 1 : 0) - (solved.has(b.id) ? 1 : 0);
          break;
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
    return out;
  }, [
    data,
    problems,
    variant,
    q,
    diffFilter,
    statusFilter,
    sortKey,
    sortDir,
    solved,
  ]);

  const stats = useMemo(() => {
    let total = rows.length;
    let s = 0;
    for (const r of rows) if (solved.has(r.id)) s++;
    return { total, solved: s };
  }, [rows, solved]);

  function clickSort(k: SortKey) {
    if (sortKey === k) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(k);
      setSortDir(k === "title" || k === "id" ? "asc" : "desc");
    }
  }

  if (!meta && data === null)
    return <div className="text-lc-muted">Loading…</div>;

  const variants: VariantKey[] = data
    ? VARIANT_ORDER.filter((v) => data.variants[v])
    : [];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <Link
            to="/"
            className="text-xs text-lc-muted hover:text-lc-text-strong"
          >
            ← All companies
          </Link>
          <h1 className="text-2xl font-semibold text-lc-text-strong mt-1">
            {meta?.name ?? slug}
          </h1>
          <p className="text-sm text-lc-muted mt-1">
            {stats.solved} / {stats.total} solved in this view
          </p>
        </div>
        <div className="w-64 max-w-full">
          <div className="h-2 bg-lc-bg-3 rounded-full overflow-hidden">
            <div
              className="h-full bg-lc-green transition-[width]"
              style={{
                width: stats.total
                  ? `${(stats.solved / stats.total) * 100}%`
                  : "0%",
              }}
            />
          </div>
        </div>
      </div>

      {/* Variant tabs */}
      <div className="border-b border-lc-border flex gap-1 overflow-x-auto">
        {variants.map((v) => (
          <button
            key={v}
            onClick={() => setVariant(v)}
            className={`px-4 py-2 text-sm whitespace-nowrap border-b-2 -mb-px transition-colors ${
              variant === v
                ? "border-lc-yellow text-lc-yellow"
                : "border-transparent text-lc-muted hover:text-lc-text-strong"
            }`}
          >
            {VARIANT_LABELS[v]}
            <span className="ml-2 text-xs text-lc-muted">
              {data?.variants[v]?.length ?? 0}
            </span>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 items-center">
        <input
          className="input flex-1 min-w-[200px]"
          placeholder="Search problems…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select
          className="input"
          value={diffFilter}
          onChange={(e) => setDiffFilter(e.target.value as any)}
        >
          <option>All</option>
          <option>Easy</option>
          <option>Medium</option>
          <option>Hard</option>
        </select>
        <select
          className="input"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as any)}
        >
          <option>All</option>
          <option>Todo</option>
          <option>Solved</option>
        </select>
      </div>

      {/* Table */}
      <div className="rounded-lg border border-lc-border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-lc-bg-2 text-lc-muted text-xs uppercase tracking-wider">
            <tr>
              <Th
                label="Status"
                k="status"
                sortKey={sortKey}
                sortDir={sortDir}
                onClick={clickSort}
                className="w-20"
              />
              <Th
                label="#"
                k="id"
                sortKey={sortKey}
                sortDir={sortDir}
                onClick={clickSort}
                className="w-16"
              />
              <Th
                label="Title"
                k="title"
                sortKey={sortKey}
                sortDir={sortDir}
                onClick={clickSort}
              />
              <Th
                label="Difficulty"
                k="difficulty"
                sortKey={sortKey}
                sortDir={sortDir}
                onClick={clickSort}
                className="w-28"
              />
              <Th
                label="Acceptance"
                k="acceptance"
                sortKey={sortKey}
                sortDir={sortDir}
                onClick={clickSort}
                className="w-28"
              />
              <Th
                label="Frequency"
                k="frequency"
                sortKey={sortKey}
                sortDir={sortDir}
                onClick={clickSort}
                className="w-40"
              />
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const isSolved = solved.has(r.id);
              return (
                <tr
                  key={r.id}
                  className={`border-t border-lc-border ${
                    i % 2 === 0 ? "bg-lc-bg" : "bg-lc-bg-2/40"
                  } hover:bg-lc-bg-3`}
                >
                  <td className="px-3 py-2">
                    <button
                      onClick={() => toggleSolved(r.id)}
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                        isSolved
                          ? "bg-lc-green border-lc-green text-white"
                          : "border-lc-muted hover:border-lc-green"
                      }`}
                      title={isSolved ? "Mark as unsolved" : "Mark as solved"}
                    >
                      {isSolved && (
                        <svg
                          viewBox="0 0 12 12"
                          className="w-3 h-3 fill-none stroke-current stroke-[2]"
                        >
                          <path
                            d="M2 6.5 L5 9 L10 3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                    </button>
                  </td>
                  <td className="px-3 py-2 text-lc-muted font-mono text-xs">
                    {r.id}
                  </td>
                  <td className="px-3 py-2">
                    <a
                      className={`hover:text-lc-yellow ${
                        isSolved
                          ? "text-lc-muted line-through"
                          : "text-lc-text-strong"
                      }`}
                      href={`https://leetcode.com/problems/${r.urlSlug}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {r.title}
                    </a>
                  </td>
                  <td className="px-3 py-2">
                    <DifficultyPill d={r.difficulty} />
                  </td>
                  <td className="px-3 py-2 text-lc-muted">
                    {r.acceptance.toFixed(1)}%
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-lc-bg-3 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-lc-yellow"
                          style={{
                            width: `${Math.max(0, Math.min(100, r.freq))}%`,
                          }}
                        />
                      </div>
                      <span className="text-xs text-lc-muted w-12 text-right">
                        {r.freq.toFixed(1)}%
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center text-lc-muted py-12">
                  {data ? "No problems match the filters." : "Loading…"}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Th({
  label,
  k,
  sortKey,
  sortDir,
  onClick,
  className = "",
}: {
  label: string;
  k: SortKey;
  sortKey: SortKey;
  sortDir: "asc" | "desc";
  onClick: (k: SortKey) => void;
  className?: string;
}) {
  const active = sortKey === k;
  return (
    <th
      className={`text-left px-3 py-2 font-medium select-none cursor-pointer hover:text-lc-text-strong ${className}`}
      onClick={() => onClick(k)}
    >
      <span className={active ? "text-lc-yellow" : ""}>
        {label}
        {active ? (sortDir === "asc" ? " ↑" : " ↓") : ""}
      </span>
    </th>
  );
}
