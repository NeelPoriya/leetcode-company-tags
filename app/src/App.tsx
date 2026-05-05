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
        alert("Invalid file");
      }
    };
    input.click();
  }

  return (
    <div className="min-h-full flex flex-col">
      <header className="sticky top-0 z-10 bg-lc-bg/95 backdrop-blur border-b border-lc-border">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center gap-6">
          <Link
            to="/"
            className="flex items-center gap-2 text-lc-text-strong font-semibold"
          >
            <span className="text-lc-yellow text-xl">●</span>
            <span>LeetCode Company Tags</span>
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                isActive
                  ? "text-lc-text-strong"
                  : "text-lc-muted hover:text-lc-text-strong"
              }
            >
              Companies
            </NavLink>
          </nav>
          <div className="flex-1" />
          <div className="flex items-center gap-2 text-sm">
            <span className="pill bg-lc-green/15 text-lc-green">
              ✓ {solvedCount} solved
            </span>
            <button
              className="btn"
              onClick={handleExport}
              title="Export progress"
            >
              Export
            </button>
            <button
              className="btn"
              onClick={handleImport}
              title="Import progress"
            >
              Import
            </button>
            <button
              className="btn"
              onClick={() => {
                if (confirm("Clear all solved progress?")) clearAllSolved();
              }}
              title="Reset progress"
            >
              Reset
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">
        <Outlet />
      </main>

      <footer className="border-t border-lc-border py-4 text-center text-xs text-lc-muted">
        Data snapshot from snehasishroy/leetcode-companywise-interview-questions
        · Progress is saved locally in your browser.
      </footer>
    </div>
  );
}
