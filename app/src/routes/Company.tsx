import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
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

function difficultyClass(d: string) {
  return d === "Easy"
    ? "text-lc-green"
    : d === "Medium"
      ? "text-lc-orange"
      : d === "Hard"
        ? "text-lc-red"
        : "text-lc-muted";
}

function freqClass(f: number) {
  if (f >= 75) return "bg-lc-red";
  if (f >= 40) return "bg-lc-orange";
  return "bg-lc-yellow";
}

type Diff = "All" | "Easy" | "Medium" | "Hard";
type Status = "All" | "Todo" | "Solved";

const DEFAULTS = {
  q: "",
  diff: "All" as Diff,
  status: "All" as Status,
  sort: "frequency" as SortKey,
  dir: "desc" as "asc" | "desc",
};

function parseSort(s: string | null): SortKey {
  return [
    "id",
    "title",
    "difficulty",
    "acceptance",
    "frequency",
    "status",
  ].includes(s ?? "")
    ? (s as SortKey)
    : DEFAULTS.sort;
}
function parseDiff(s: string | null): Diff {
  return s === "Easy" || s === "Medium" || s === "Hard" ? s : "All";
}
function parseStatus(s: string | null): Status {
  return s === "Todo" || s === "Solved" ? s : "All";
}

export default function Company() {
  const { slug = "" } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [meta, setMeta] = useState<CompanyMeta | null>(null);
  const [data, setData] = useState<CompanyDataFile | null>(null);
  const [problems, setProblems] = useState<ProblemsMap | null>(null);
  const solved = useSolvedSet();

  // URL is the source of truth for filter/view state.
  const variantParam = searchParams.get("view") as VariantKey | null;
  const q = searchParams.get("q") ?? DEFAULTS.q;
  const diffFilter = parseDiff(searchParams.get("diff"));
  const statusFilter = parseStatus(searchParams.get("status"));
  const sortKey = parseSort(searchParams.get("sort"));
  const sortDir = searchParams.get("dir") === "asc" ? "asc" : DEFAULTS.dir;

  function patchParams(updates: Record<string, string | null>) {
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

  const variants: VariantKey[] = data
    ? VARIANT_ORDER.filter((v) => data.variants[v])
    : [];
  const variant: VariantKey | null =
    variantParam && variants.includes(variantParam)
      ? variantParam
      : (variants[0] ?? null);

  const setVariant = (v: VariantKey) =>
    patchParams({ view: v === variants[0] ? null : v });
  const setQ = (v: string) => patchParams({ q: v || null });
  const setDiffFilter = (v: Diff) =>
    patchParams({ diff: v === "All" ? null : v });
  const setStatusFilter = (v: Status) =>
    patchParams({ status: v === "All" ? null : v });

  useEffect(() => {
    loadProblems().then(setProblems);
  }, []);

  useEffect(() => {
    loadCompanies().then((all) =>
      setMeta(all.find((c) => c.slug === slug) ?? null),
    );
    setData(null);
    loadCompanyData(slug).then(setData);
  }, [slug]);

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
    const total = rows.length;
    let s = 0;
    for (const r of rows) if (solved.has(r.id)) s++;
    return { total, solved: s };
  }, [rows, solved]);

  function clickSort(k: SortKey) {
    let nextSort = sortKey;
    let nextDir: "asc" | "desc" = sortDir;
    if (sortKey === k) {
      nextDir = sortDir === "asc" ? "desc" : "asc";
    } else {
      nextSort = k;
      nextDir = k === "title" || k === "id" ? "asc" : "desc";
    }
    patchParams({
      sort: nextSort === DEFAULTS.sort ? null : nextSort,
      dir: nextDir === DEFAULTS.dir ? null : nextDir,
    });
  }

  if (!meta && data === null)
    return <div className="text-lc-muted">Loading…</div>;

  const pct = stats.total ? (stats.solved / stats.total) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-1 text-xs text-lc-muted hover:text-lc-text-strong"
        >
          ← All companies
        </Link>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[28px] leading-tight font-semibold text-lc-text-strong tracking-tight">
              {meta?.name ?? slug}
            </h1>
            <p className="text-sm text-lc-muted mt-1.5">
              {stats.total.toLocaleString()} questions in this view ·{" "}
              <span className="text-lc-green">
                {stats.solved.toLocaleString()} solved
              </span>
            </p>
          </div>
          <div className="w-full max-w-xs">
            <div className="flex items-center justify-between text-[11px] text-lc-faint mb-1.5">
              <span>Progress</span>
              <span>{pct.toFixed(0)}%</span>
            </div>
            <div className="h-1.5 bg-lc-surface-2 rounded-full overflow-hidden">
              <div
                className="h-full bg-lc-green transition-[width] duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Variant tabs */}
      <div className="border-b border-lc-border flex gap-6 overflow-x-auto">
        {variants.map((v) => {
          const count = data?.variants[v]?.length ?? 0;
          const active = variant === v;
          return (
            <button
              key={v}
              onClick={() => setVariant(v)}
              className={`relative pb-3 pt-1 text-[13px] whitespace-nowrap transition-colors ${
                active
                  ? "text-lc-text-strong"
                  : "text-lc-muted hover:text-lc-text-strong"
              }`}
            >
              <span className="font-medium">{VARIANT_LABELS[v]}</span>
              <span className="ml-2 text-[11px] text-lc-faint">{count}</span>
              {active && (
                <span className="absolute left-0 right-0 -bottom-px h-0.5 bg-lc-yellow rounded-full" />
              )}
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2.5 items-center">
        <div className="relative flex-1 min-w-[220px]">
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
            placeholder="Search problems by title or #id…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <Segmented
          value={diffFilter}
          onChange={setDiffFilter}
          options={[
            { value: "All", label: "All" },
            { value: "Easy", label: "Easy", color: "text-lc-green" },
            { value: "Medium", label: "Medium", color: "text-lc-orange" },
            { value: "Hard", label: "Hard", color: "text-lc-red" },
          ]}
        />
        <Segmented
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { value: "All", label: "All" },
            { value: "Todo", label: "Todo" },
            { value: "Solved", label: "Solved" },
          ]}
        />
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-[13.5px]">
            <colgroup>
              <col className="w-12" />
              <col className="w-16" />
              <col />
              <col className="w-28" />
              <col className="w-28" />
              <col className="w-56" />
            </colgroup>
            <thead className="bg-lc-surface-2 text-lc-muted text-[11px] uppercase tracking-[0.08em]">
              <tr>
                <Th
                  label=""
                  k="status"
                  sortKey={sortKey}
                  sortDir={sortDir}
                  onClick={clickSort}
                  className="text-center"
                />
                <Th
                  label="#"
                  k="id"
                  sortKey={sortKey}
                  sortDir={sortDir}
                  onClick={clickSort}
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
                />
                <Th
                  label="Acceptance"
                  k="acceptance"
                  sortKey={sortKey}
                  sortDir={sortDir}
                  onClick={clickSort}
                />
                <Th
                  label="Frequency"
                  k="frequency"
                  sortKey={sortKey}
                  sortDir={sortDir}
                  onClick={clickSort}
                />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const isSolved = solved.has(r.id);
                return (
                  <tr
                    key={r.id}
                    className="border-t border-lc-border hover:bg-lc-surface-2/60 transition-colors"
                  >
                    <td className="px-3 py-3.5 text-center">
                      <button
                        onClick={() => toggleSolved(r.id)}
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                          isSolved
                            ? "bg-lc-green border-lc-green text-white scale-100"
                            : "border-lc-border-strong hover:border-lc-green hover:scale-110"
                        }`}
                        aria-label={
                          isSolved ? "Mark as unsolved" : "Mark as solved"
                        }
                        title={isSolved ? "Mark as unsolved" : "Mark as solved"}
                      >
                        {isSolved && (
                          <svg
                            viewBox="0 0 12 12"
                            className="w-3 h-3 fill-none stroke-current stroke-[2.5]"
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
                    <td className="px-3 py-3.5 text-lc-faint font-mono text-xs">
                      {r.id}
                    </td>
                    <td className="px-3 py-3.5">
                      <a
                        className={`hover:text-lc-yellow transition-colors ${
                          isSolved ? "text-lc-muted" : "text-lc-text-strong"
                        }`}
                        href={`https://leetcode.com/problems/${r.urlSlug}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {r.title}
                      </a>
                    </td>
                    <td
                      className={`px-3 py-3.5 text-[13px] font-medium ${difficultyClass(r.difficulty)}`}
                    >
                      {r.difficulty || "—"}
                    </td>
                    <td className="px-3 py-3.5 text-lc-muted tabular-nums">
                      {r.acceptance.toFixed(1)}%
                    </td>
                    <td className="px-3 py-3.5 pr-5">
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-1.5 bg-lc-surface-3 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${freqClass(r.freq)} transition-[width]`}
                            style={{
                              width: `${Math.max(0, Math.min(100, r.freq))}%`,
                            }}
                          />
                        </div>
                        <span className="text-xs text-lc-muted w-12 text-right tabular-nums">
                          {r.freq.toFixed(1)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center text-lc-muted py-16">
                    {data
                      ? "No problems match the current filters."
                      : "Loading problems…"}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Segmented<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string; color?: string }[];
}) {
  return (
    <div className="inline-flex items-center bg-lc-surface border border-lc-border rounded-md p-0.5 text-[13px]">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            onClick={() => onChange(o.value)}
            className={`px-2.5 py-1 rounded transition-colors ${
              active
                ? `bg-lc-surface-3 text-lc-text-strong ${o.color ?? ""}`
                : `text-lc-muted hover:text-lc-text-strong ${o.color ? "hover:" + o.color : ""}`
            }`}
          >
            {o.label}
          </button>
        );
      })}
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
      className={`text-left px-3 py-3 font-medium select-none cursor-pointer hover:text-lc-text-strong ${className}`}
      onClick={() => onClick(k)}
    >
      <span className={active ? "text-lc-yellow" : ""}>
        {label}
        {active ? (sortDir === "asc" ? " ↑" : " ↓") : ""}
      </span>
    </th>
  );
}
