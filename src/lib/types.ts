import type { LangCode } from "./languages";

export type Role = "teacher" | "student" | "admin";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: Role;
  mother_tongue: LangCode;
  school_id: string;
  grade: number | null;
  district: string;
  avatar_seed: string;
}

export interface School {
  id: string;
  name: string;
  block: string;
  district: string;
  students: number;
  teachers: number;
  dominant_language: LangCode;
  connectivity: "offline" | "intermittent" | "online";
}

export interface Student {
  id: string;
  full_name: string;
  grade: number;
  mother_tongue: LangCode;
  school_id: string;
  gender: "M" | "F";
  attendance_pct: number;
  comprehension_score: number;   // 0-100, in mother tongue
  hindi_readiness: number;       // 0-100, transition to state language
  lessons_completed: number;
  last_active: string;           // ISO date
  guardian_phone: string;
}

export type Subject = "Language" | "Maths" | "EVS" | "Life Skills";

export interface QuizQuestion {
  q: string;
  q_hi: string;
  options: string[];
  answer: number;
}

export interface VocabItem {
  en: string;
  hi: string;
  vern: string;
  emoji: string;
}

export interface Lesson {
  id: string;
  title: string;
  title_hi: string;
  grade: number;
  subject: Subject;
  language: LangCode;          // vernacular this lesson is authored in
  duration_min: number;
  emoji: string;
  summary: string;
  /** Paired paragraphs: mother tongue first, then the Hindi bridge. */
  body: { vern: string; hi: string }[];
  vocab: VocabItem[];
  quiz: QuizQuestion[];
  competency: string;          // NCERT / NIPUN Bharat competency tag
}

export interface ProgressRow {
  id: string;
  student_id: string;
  lesson_id: string;
  score: number;
  completed_at: string;
  time_spent_min: number;
}

export interface TranslationLog {
  id: string;
  user_id: string;
  source_lang: LangCode;
  target_lang: LangCode;
  source_text: string;
  output_text: string;
  confidence: number;
  created_at: string;
}
