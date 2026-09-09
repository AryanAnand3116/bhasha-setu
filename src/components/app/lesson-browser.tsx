"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Clock, Search, Trophy } from "lucide-react";
import { Badge, Card, Empty, Input, Select, cn } from "@/components/ui";
import type { Lesson } from "@/lib/types";
import { LANG_MAP, langNative } from "@/lib/languages";
import { bestScore } from "@/lib/corpus-store";

export function LessonBrowser({
  lessons,
  defaultLanguage,
  defaultGrade,
}: {
  lessons: Lesson[];
  defaultLanguage?: string;
  defaultGrade?: number | null;
}) {
  const [q, setQ] = useState("");
  const [grade, setGrade] = useState(defaultGrade ? String(defaultGrade) : "all");
  const [lang, setLang] = useState(defaultLanguage && defaultLanguage !== "hi" ? defaultLanguage : "all");
  const [subject, setSubject] = useState("all");
  const [scores, setScores] = useState<Record<string, number | null>>({});

  // Local best scores render after mount so the server and client markup agree.
  useEffect(() => {
    const load = () =>
      setScores(Object.fromEntries(lessons.map((l) => [l.id, bestScore(l.id)])));
    load();
    window.addEventListener("bs:store", load);
    return () => window.removeEventListener("bs:store", load);
  }, [lessons]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return lessons.filter((l) => {
      if (grade !== "all" && String(l.grade) !== grade) return false;
      if (lang !== "all" && l.language !== lang) return false;
      if (subject !== "all" && l.subject !== subject) return false;
      if (!needle) return true;
      return (
        l.title.toLowerCase().includes(needle) ||
        l.title_hi.includes(needle) ||
        l.summary.toLowerCase().includes(needle) ||
        l.vocab.some((v) => v.en.toLowerCase().includes(needle) || v.hi.includes(needle))
      );
    });
  }, [lessons, q, grade, lang, subject]);

  const languages = [...new Set(lessons.map((l) => l.language))];
  const subjects = [...new Set(lessons.map((l) => l.subject))];

  return (
    <div className="space-y-5">
      <Card className="flex flex-wrap items-end gap-3 p-4">
        <div className="relative min-w-[200px] flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search lessons or vocabulary…"
            className="pl-9"
            aria-label="Search lessons"
          />
        </div>
        <div className="w-32">
          <Select value={grade} onChange={(e) => setGrade(e.target.value)} aria-label="Grade">
            <option value="all">All grades</option>
            {[1, 2, 3, 4, 5].map((g) => <option key={g} value={g}>Grade {g}</option>)}
          </Select>
        </div>
        <div className="w-44">
          <Select value={lang} onChange={(e) => setLang(e.target.value)} aria-label="Language">
            <option value="all">All languages</option>
            {languages.map((c) => (
              <option key={c} value={c}>{LANG_MAP[c]?.name}</option>
            ))}
          </Select>
        </div>
        <div className="w-36">
          <Select value={subject} onChange={(e) => setSubject(e.target.value)} aria-label="Subject">
            <option value="all">All subjects</option>
            {subjects.map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <Card>
          <Empty title="No lessons match those filters" body="Try clearing the search or widening the grade range." />
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((l) => {
            const score = scores[l.id];
            const lang = LANG_MAP[l.language];
            return (
              <Link key={l.id} href={`/lessons/${l.id}`} className="group">
                <Card className="flex h-full flex-col p-5 transition-shadow group-hover:shadow-lg">
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-3xl" aria-hidden>{l.emoji}</span>
                    {score !== null && score !== undefined ? (
                      <Badge tone={score >= 70 ? "good" : "warn"}>
                        <Trophy size={11} /> {score}%
                      </Badge>
                    ) : (
                      <Badge>Grade {l.grade}</Badge>
                    )}
                  </div>
                  <h3 className="mt-3 font-semibold tracking-tight">{l.title}</h3>
                  <p className="indic text-sm text-[var(--muted)]">{l.title_hi}</p>
                  <p className="mt-2 flex-1 text-[13px] leading-relaxed text-[var(--muted)]">{l.summary}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t pt-3 text-xs text-[var(--muted)]">
                    <span
                      className={cn("inline-flex items-center gap-1.5 rounded-full px-2 py-0.5")}
                      style={{ background: `${lang?.color}1a`, color: lang?.color }}
                    >
                      {lang?.name} <span className="indic">{langNative(l.language)}</span>
                    </span>
                    <span>{l.subject}</span>
                    <span className="flex items-center gap-1"><Clock size={12} /> {l.duration_min} min</span>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
