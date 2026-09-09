import schoolsRaw from "@data/schools.json";
import teachersRaw from "@data/teachers.json";
import studentsRaw from "@data/students.json";
import progressRaw from "@data/progress.json";
import logsRaw from "@data/translation_logs.json";

import type { School, Student, ProgressRow } from "@/lib/types";
import type { LangCode } from "@/lib/languages";
import { LESSON_MAP, LESSONS } from "./lessons";

export const schools = schoolsRaw as School[];
export const students = studentsRaw as Student[];
export const progress = progressRaw as ProgressRow[];

export interface TeacherRow {
  id: string;
  full_name: string;
  email: string;
  role: string;
  school_id: string;
  district: string;
  mother_tongue: LangCode;
  speaks: LangCode[];
  years_experience: number;
  trained_in_mt: boolean;
  phone: string;
}
export const teachers = teachersRaw as TeacherRow[];

export interface LogRow {
  id: string;
  user_id: string;
  source_lang: LangCode;
  target_lang: LangCode;
  source_text: string;
  output_text: string | null;
  confidence: number;
  engine: string;
  offline: boolean;
  created_at: string;
}
export const translationLogs = logsRaw as LogRow[];

/* ── derived views used by the dashboards ─────────────────────────────── */

export function schoolById(id: string) {
  return schools.find((s) => s.id === id);
}

export function studentsForSchool(schoolId: string) {
  return students.filter((s) => s.school_id === schoolId);
}

export function studentById(id: string) {
  return students.find((s) => s.id === id);
}

export function progressForStudent(id: string) {
  return progress
    .filter((p) => p.student_id === id)
    .sort((a, b) => b.completed_at.localeCompare(a.completed_at));
}

/** Children whose mother-tongue comprehension is fine but Hindi lags badly, or
 *  whose attendance has slipped — the two signals a teacher can actually act on. */
export function atRisk(pool: Student[]) {
  return pool
    .map((s) => {
      const gap = s.comprehension_score - s.hindi_readiness;
      const reasons: string[] = [];
      if (gap >= 30) reasons.push(`${gap}-pt language gap`);
      if (s.attendance_pct < 70) reasons.push(`${s.attendance_pct}% attendance`);
      if (s.lessons_completed <= 1) reasons.push("barely started");
      return { student: s, reasons, severity: (gap >= 30 ? 2 : 0) + (s.attendance_pct < 70 ? 2 : 0) + (s.lessons_completed <= 1 ? 1 : 0) };
    })
    .filter((r) => r.reasons.length > 0)
    .sort((a, b) => b.severity - a.severity);
}

export function languageMix(pool: Student[]) {
  const counts = new Map<string, number>();
  for (const s of pool) counts.set(s.mother_tongue, (counts.get(s.mother_tongue) ?? 0) + 1);
  return [...counts.entries()]
    .map(([code, value]) => ({ code, value }))
    .sort((a, b) => b.value - a.value);
}

export function gradeBreakdown(pool: Student[]) {
  return [1, 2, 3, 4, 5].map((grade) => {
    const rows = pool.filter((s) => s.grade === grade);
    const avg = (k: "comprehension_score" | "hindi_readiness") =>
      rows.length ? Math.round(rows.reduce((t, r) => t + r[k], 0) / rows.length) : 0;
    return {
      grade: `Grade ${grade}`,
      mother_tongue: avg("comprehension_score"),
      hindi: avg("hindi_readiness"),
      students: rows.length,
    };
  });
}

export function weeklyEngagement(pool: Student[]) {
  const ids = new Set(pool.map((s) => s.id));
  const rows = progress.filter((p) => ids.has(p.student_id));
  const now = new Date("2026-09-09T00:00:00Z").getTime();
  const weeks = Array.from({ length: 8 }, (_, i) => {
    const end = now - i * 7 * 864e5;
    const start = end - 7 * 864e5;
    const inWeek = rows.filter((p) => {
      const t = new Date(p.completed_at).getTime();
      return t > start && t <= end;
    });
    return {
      week: `W-${7 - i}`,
      lessons: inWeek.length,
      minutes: inWeek.reduce((t, p) => t + p.time_spent_min, 0),
      avgScore: inWeek.length ? Math.round(inWeek.reduce((t, p) => t + p.score, 0) / inWeek.length) : 0,
    };
  }).reverse();
  return weeks;
}

export function subjectMastery(pool: Student[]) {
  const ids = new Set(pool.map((s) => s.id));
  const rows = progress.filter((p) => ids.has(p.student_id));
  const bySubject = new Map<string, number[]>();
  for (const p of rows) {
    const lesson = LESSON_MAP[p.lesson_id];
    if (!lesson) continue;
    const arr = bySubject.get(lesson.subject) ?? [];
    arr.push(p.score);
    bySubject.set(lesson.subject, arr);
  }
  return [...bySubject.entries()].map(([subject, scores]) => ({
    subject,
    score: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
    attempts: scores.length,
  }));
}

export function lessonPopularity() {
  const counts = new Map<string, { attempts: number; total: number }>();
  for (const p of progress) {
    const c = counts.get(p.lesson_id) ?? { attempts: 0, total: 0 };
    c.attempts++;
    c.total += p.score;
    counts.set(p.lesson_id, c);
  }
  return LESSONS.map((l) => {
    const c = counts.get(l.id) ?? { attempts: 0, total: 0 };
    return { lesson: l, attempts: c.attempts, avgScore: c.attempts ? Math.round(c.total / c.attempts) : 0 };
  }).sort((a, b) => b.attempts - a.attempts);
}

/** Which languages teachers actually ask for, and how well the corpus serves
 *  them. This is the signal that tells the department where to fund
 *  native-speaker validation next. */
export function translationDemand() {
  const by = new Map<string, { requests: number; total: number; unmet: number }>();
  for (const l of translationLogs) {
    const r = by.get(l.target_lang) ?? { requests: 0, total: 0, unmet: 0 };
    r.requests++;
    r.total += l.confidence;
    if (!l.output_text) r.unmet++;
    by.set(l.target_lang, r);
  }
  return [...by.entries()]
    .map(([code, r]) => ({
      code,
      requests: r.requests,
      avgConfidence: r.requests ? r.total / r.requests : 0,
      unmetShare: r.requests ? r.unmet / r.requests : 0,
    }))
    .sort((a, b) => b.requests - a.requests);
}

export function stateRollup() {
  const totalStudents = students.length;
  const avgGap = Math.round(
    students.reduce((t, s) => t + (s.comprehension_score - s.hindi_readiness), 0) / totalStudents
  );
  const offlineSchools = schools.filter((s) => s.connectivity !== "online").length;
  const trainedTeachers = teachers.filter((t) => t.trained_in_mt).length;
  return { totalStudents, avgGap, offlineSchools, trainedTeachers, totalSchools: schools.length, totalTeachers: teachers.length };
}
