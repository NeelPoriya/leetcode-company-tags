// Tracks solved problems by LeetCode problem ID. Shared across all companies.
import { useSyncExternalStore } from "react";

const KEY = "lc-solved-v1";

function read(): Set<number> {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw) as number[];
    return new Set(arr);
  } catch {
    return new Set();
  }
}

let solved: Set<number> = read();
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify([...solved]));
  } catch {}
}

// Always replace `solved` with a new Set on mutation so reference equality
// changes — `useSyncExternalStore` uses Object.is to detect updates.
function update(mutator: (s: Set<number>) => void) {
  const next = new Set(solved);
  mutator(next);
  solved = next;
  persist();
  emit();
}

export function isSolved(id: number) {
  return solved.has(id);
}

export function toggleSolved(id: number) {
  update((s) => {
    if (s.has(id)) s.delete(id);
    else s.add(id);
  });
}

export function setSolved(id: number, value: boolean) {
  update((s) => {
    if (value) s.add(id);
    else s.delete(id);
  });
}

export function clearAllSolved() {
  solved = new Set();
  persist();
  emit();
}

export function exportSolved(): number[] {
  return [...solved].sort((a, b) => a - b);
}

export function importSolved(ids: number[]) {
  solved = new Set(ids);
  persist();
  emit();
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function getSnapshot() {
  return solved;
}

export function useSolvedSet(): Set<number> {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export function useSolvedCount(): number {
  return useSolvedSet().size;
}

// Sync across browser tabs.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === KEY) {
      solved = read();
      emit();
    }
  });
}
