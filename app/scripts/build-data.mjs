// Reads all CSV files under the repo root and emits compact JSON.
// Output:
//   public/data/problems.json      -> { "1": ["Two Sum","two-sum","Easy",57.1], ... }
//   public/data/companies.json     -> [{ slug, name, variants:[...], total }]
//   public/data/companies/<slug>.json -> { variants: { all: [[id,freq], ...], ... } }
import {
  readdirSync,
  readFileSync,
  mkdirSync,
  writeFileSync,
  statSync,
  existsSync,
  rmSync,
} from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, "..", "..");
const APP_ROOT = resolve(__dirname, "..");
const OUT_ROOT = join(APP_ROOT, "public", "data");
const OUT_COMPANIES = join(OUT_ROOT, "companies");

const VARIANT_FILES = {
  all: "all.csv",
  "thirty-days": "thirty-days.csv",
  "three-months": "three-months.csv",
  "six-months": "six-months.csv",
  "more-than-six-months": "more-than-six-months.csv",
};

const SKIP_DIRS = new Set([
  "app",
  ".git",
  ".github",
  "node_modules",
  ".vscode",
  "dist",
  "src",
  "target",
  ".idea",
]);

// Minimal CSV parser supporting quoted fields with embedded commas/quotes.
function parseCSV(text) {
  const rows = [];
  let field = "";
  let row = [];
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else inQuotes = false;
      } else field += c;
    } else {
      if (c === '"') inQuotes = true;
      else if (c === ",") {
        row.push(field);
        field = "";
      } else if (c === "\n") {
        row.push(field);
        rows.push(row);
        row = [];
        field = "";
      } else if (c === "\r") {
        /* skip */
      } else field += c;
    }
  }
  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

function pct(s) {
  if (!s) return 0;
  const n = parseFloat(String(s).replace("%", "").trim());
  return Number.isFinite(n) ? n : 0;
}

function slugFromUrl(url) {
  const m = /problems\/([^/?#]+)/.exec(url || "");
  return m ? m[1] : "";
}

function titleCase(slug) {
  return slug
    .split("-")
    .map((w) =>
      w.length <= 3 ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1),
    )
    .join(" ");
}

// Reset output dirs
if (existsSync(OUT_ROOT)) rmSync(OUT_ROOT, { recursive: true, force: true });
mkdirSync(OUT_COMPANIES, { recursive: true });

const problems = {}; // id -> [title, slug, difficulty, acceptance]
const companies = [];

const entries = readdirSync(REPO_ROOT, { withFileTypes: true })
  .filter(
    (d) => d.isDirectory() && !SKIP_DIRS.has(d.name) && !d.name.startsWith("."),
  )
  .map((d) => d.name)
  .sort();

for (const slug of entries) {
  const dir = join(REPO_ROOT, slug);
  const variants = {};
  let totalUnique = new Set();
  let presentVariants = [];

  for (const [vKey, fname] of Object.entries(VARIANT_FILES)) {
    const path = join(dir, fname);
    if (!existsSync(path)) continue;
    let raw;
    try {
      raw = readFileSync(path, "utf8");
    } catch {
      continue;
    }
    if (!raw.trim()) continue;
    const rows = parseCSV(raw);
    if (rows.length < 2) continue;
    const list = [];
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      if (!r || r.length < 3) continue;
      const idStr = (r[0] || "").trim();
      const id = parseInt(idStr, 10);
      if (!Number.isFinite(id)) continue;
      const url = (r[1] || "").trim();
      const title = (r[2] || "").trim();
      const difficulty = (r[3] || "").trim();
      const acceptance = pct(r[4]);
      const frequency = pct(r[5]);
      if (!problems[id]) {
        problems[id] = [title, slugFromUrl(url), difficulty, acceptance];
      }
      list.push([id, frequency]);
      totalUnique.add(id);
    }
    if (list.length) {
      variants[vKey] = list;
      presentVariants.push(vKey);
    }
  }

  if (presentVariants.length === 0) continue;

  writeFileSync(
    join(OUT_COMPANIES, `${slug}.json`),
    JSON.stringify({ variants }),
  );

  companies.push({
    slug,
    name: titleCase(slug),
    variants: presentVariants,
    total: totalUnique.size,
  });
}

writeFileSync(join(OUT_ROOT, "problems.json"), JSON.stringify(problems));
writeFileSync(join(OUT_ROOT, "companies.json"), JSON.stringify(companies));

console.log(
  `Built data: ${companies.length} companies, ${Object.keys(problems).length} unique problems.`,
);
