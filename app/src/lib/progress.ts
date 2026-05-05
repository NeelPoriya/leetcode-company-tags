// Tracks solved problems by LeetCode problem ID. Shared across all companies.
import { useEffect, useState, useSyncExternalStore } from "react";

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

export function isSolved(id: number) {
  return solved.has(id);
}

export function toggleSolved(id: number) {
  if (solved.has(id)) solved.delete(id);
  else solved.add(id);
  persist();
  emit();
}

export function setSolved(id: number, value: boolean) {
  if (value) solved.add(id);
  else solved.delete(id);
  persist();
  emit();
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

export function useSolvedSet(): Set<number> {
  return useSyncExternalStore(
    subscribe,
    () => solved,
    () => solved,
  );
}

export function useSolvedCount(): number {
  const s = useSolvedSet();
  return s.size;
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
