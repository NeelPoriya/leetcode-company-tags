import { Link, NavLink, Outlet } from "react-router-dom";
import {
  useSolvedCount,
  clearAllSolved,
  exportSolved,
  importSolved,
} from "./lib/progress";

export default function App() {
  const solvedCount = useSolvedCount();

  function handleExport() {
    const data = JSON.stringify({ solved: exportSolved() }, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "leetcode-progress.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImport() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json";
    input.onchange = async () => {
      const f = input.files?.[0];
      if (!f) return;
      try {
        const text = await f.text();
        const obj = JSON.parse(text);
        if (Array.isArray(obj.solved))
          importSolved(
            obj.solved.filter((x: unknown) => typeof x === "number"),
          );
      } catch {
        alert("Couldn't read that file — make sure it's a progress export.");
      }
    };
    input.click();
  }

  return (
    <div className="min-h-full flex flex-col">
      <header className="sticky top-0 z-20 bg-lc-bg/85 backdrop-blur border-b border-lc-border">
        <div className="max-w-[1280px] mx-auto px-6 h-16 flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2.5 group">
            <span className="grid place-items-center w-7 h-7 rounded-md bg-lc-yellow/15 text-lc-yellow font-bold text-sm">
              lc
            </span>
            <span className="text-[15px] font-semibold text-lc-text-strong group-hover:text-lc-yellow transition-colors">
              Company Tags
            </span>
          </Link>

          <nav className="hidden sm:flex items-center gap-1 text-[13px]">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `px-2.5 py-1 rounded-md transition-colors ${
                  isActive
                    ? "text-lc-text-strong bg-lc-surface-2"
                    : "text-lc-muted hover:text-lc-text-strong"
                }`
              }
            >
              Companies
            </NavLink>
            <a
              href="https://leetcode.com/problemset/"
              target="_blank"
              rel="noreferrer"
              className="px-2.5 py-1 rounded-md text-lc-muted hover:text-lc-text-strong"
            >
              Problemset ↗
            </a>
          </nav>

          <div className="flex-1" />

          <div className="flex items-center gap-2">
            <span
              className="hidden md:inline-flex items-center gap-1.5 pill bg-lc-green/10 text-lc-green border border-lc-green/20"
              title="Total solved across all companies"
            >
              <Check className="w-3 h-3" />
              {solvedCount}
            </span>
            <button
              className="btn-ghost"
              onClick={handleExport}
              title="Export progress"
            >
              Export
            </button>
            <button
              className="btn-ghost"
              onClick={handleImport}
              title="Import progress"
            >
              Import
            </button>
            <button
              className="btn-ghost"
              onClick={() => {
                if (
                  confirm(
                    "Reset all solved progress? This cannot be undone.",
                  )
                )
                  clearAllSolved();
              }}
              title="Reset progress"
            >
              Reset
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-6 py-8 fade-in">
        <Outlet />
      </main>

      <footer className="border-t border-lc-border py-5 text-center text-xs text-lc-faint">
        Snapshot from{" "}
        <a
          className="hover:text-lc-muted underline underline-offset-2"
          href="https://github.com/snehasishroy/leetcode-companywise-interview-questions"
          target="_blank"
          rel="noreferrer"
        >
          snehasishroy/leetcode-companywise-interview-questions
        </a>{" "}
        · Progress is saved locally in your browser.
      </footer>
    </div>
  );
}

function Check({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 12 12"
      className={`fill-none stroke-current stroke-[2] ${className}`}
    >
      <path
        d="M2 6.5 L5 9 L10 3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
