// Resolve dataset URLs honoring Vite's BASE_URL (for GitHub Pages project sites).
const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export interface CompanyMeta {
  slug: string;
  name: string;
  variants: VariantKey[];
  total: number;
}

export type VariantKey =
  | "all"
  | "thirty-days"
  | "three-months"
  | "six-months"
  | "more-than-six-months";

export const VARIANT_LABELS: Record<VariantKey, string> = {
  "thirty-days": "30 Days",
  "three-months": "3 Months",
  "six-months": "6 Months",
  "more-than-six-months": "6+ Months",
  all: "All Time",
};

export const VARIANT_ORDER: VariantKey[] = [
  "thirty-days",
  "three-months",
  "six-months",
  "more-than-six-months",
  "all",
];

// problems.json compact: id -> [title, urlSlug, difficulty, acceptance]
export type ProblemRow = [string, string, string, number];
export type ProblemsMap = Record<string, ProblemRow>;

export interface CompanyDataFile {
  variants: Partial<Record<VariantKey, [number, number][]>>; // [id, frequency]
}

let _problems: Promise<ProblemsMap> | null = null;
let _companies: Promise<CompanyMeta[]> | null = null;
const _companyCache = new Map<string, Promise<CompanyDataFile>>();

export function loadProblems(): Promise<ProblemsMap> {
  if (!_problems) {
    _problems = fetch(`${BASE}/data/problems.json`).then((r) => r.json());
  }
  return _problems;
}

export function loadCompanies(): Promise<CompanyMeta[]> {
  if (!_companies) {
    _companies = fetch(`${BASE}/data/companies.json`).then((r) => r.json());
  }
  return _companies;
}

export function loadCompanyData(slug: string): Promise<CompanyDataFile> {
  let p = _companyCache.get(slug);
  if (!p) {
    p = fetch(`${BASE}/data/companies/${slug}.json`).then((r) => r.json());
    _companyCache.set(slug, p);
  }
  return p;
}
