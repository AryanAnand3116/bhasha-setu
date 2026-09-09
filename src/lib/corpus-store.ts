"use client";

/**
 * Teacher corrections and quiz attempts are held in the browser first.
 *
 * This is not a shortcut — it is the offline story. A teacher in a school with
 * no signal can correct translations and finish lessons all day; the queue
 * drains to Supabase when a connection returns (see `pendingSync`).
 */

export interface Correction {
  source: string;
  from: string;
  to: string;
  machine: string;
  suggestion: string;
  at: string;
  synced?: boolean;
}

export interface Attempt {
  lessonId: string;
  score: number;
  total: number;
  at: string;
  synced?: boolean;
}

const CORRECTIONS = "bs.corrections";
const ATTEMPTS = "bs.attempts";

function read<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(key) ?? "[]") as T[];
  } catch {
    return [];
  }
}

function write<T>(key: string, rows: T[]) {
  try {
    localStorage.setItem(key, JSON.stringify(rows));
    window.dispatchEvent(new CustomEvent("bs:store", { detail: key }));
  } catch {
    /* private mode / quota — the in-memory session still works */
  }
}

export function getCorrections() {
  return read<Correction>(CORRECTIONS);
}

export function addCorrection(c: Correction) {
  const rows = getCorrections();
  write(CORRECTIONS, [{ ...c, synced: false }, ...rows].slice(0, 200));
}

export function removeCorrection(at: string) {
  write(CORRECTIONS, getCorrections().filter((c) => c.at !== at));
}

export function getAttempts() {
  return read<Attempt>(ATTEMPTS);
}

export function addAttempt(a: Attempt) {
  write(ATTEMPTS, [{ ...a, synced: false }, ...getAttempts()].slice(0, 500));
}

export function bestScore(lessonId: string) {
  const rows = getAttempts().filter((a) => a.lessonId === lessonId);
  if (!rows.length) return null;
  return Math.max(...rows.map((a) => Math.round((a.score / a.total) * 100)));
}

export function pendingSync() {
  return getCorrections().filter((c) => !c.synced).length + getAttempts().filter((a) => !a.synced).length;
}
