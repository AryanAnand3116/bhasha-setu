"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft, BookOpen, Check, Clock, RotateCcw, Target, Volume2, X,
} from "lucide-react";
import { Badge, Button, Card, Meter, cn } from "@/components/ui";
import type { Lesson } from "@/lib/types";
import { LANG_MAP, langNative } from "@/lib/languages";
import { useSpeech } from "@/lib/hooks/use-speech";
import { addAttempt } from "@/lib/corpus-store";

export function LessonReader({ lesson }: { lesson: Lesson }) {
  const [showHindi, setShowHindi] = useState(true);
  const [answers, setAnswers] = useState<(number | null)[]>(lesson.quiz.map(() => null));
  const [submitted, setSubmitted] = useState(false);
  const { speak, speakingId, supported } = useSpeech();

  const lang = LANG_MAP[lesson.language];
  const tag = lang?.speechTag ?? "hi-IN";
  const answered = answers.filter((a) => a !== null).length;
  const correct = answers.filter((a, i) => a === lesson.quiz[i].answer).length;
  const pct = Math.round((correct / lesson.quiz.length) * 100);

  const submit = () => {
    setSubmitted(true);
    addAttempt({
      lessonId: lesson.id,
      score: answers.filter((a, i) => a === lesson.quiz[i].answer).length,
      total: lesson.quiz.length,
      at: new Date().toISOString(),
    });
  };

  const reset = () => {
    setAnswers(lesson.quiz.map(() => null));
    setSubmitted(false);
  };

  return (
    <div>
      {/* header */}
      <div className="border-b px-5 py-5 sm:px-8">
        <Link href="/lessons" className="mb-4 inline-flex items-center gap-1.5 text-sm text-[var(--muted)] hover:text-[var(--text)]">
          <ArrowLeft size={15} /> All lessons
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <span className="text-4xl" aria-hidden>{lesson.emoji}</span>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">{lesson.title}</h1>
              <p className="indic text-[var(--muted)]">{lesson.title_hi}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5"
                  style={{ background: `${lang?.color}1a`, color: lang?.color }}
                >
                  {lang?.name} <span className="indic">{langNative(lesson.language)}</span>
                </span>
                <Badge>Grade {lesson.grade}</Badge>
                <span>{lesson.subject}</span>
                <span className="flex items-center gap-1"><Clock size={12} /> {lesson.duration_min} min</span>
              </div>
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={() => setShowHindi((v) => !v)}>
            {showHindi ? "Hide Hindi bridge" : "Show Hindi bridge"}
          </Button>
        </div>
        <p className="mt-4 flex items-start gap-2 text-[13px] text-[var(--muted)]">
          <Target size={14} className="mt-0.5 shrink-0" />
          {lesson.competency}
        </p>
      </div>

      <div className="grid gap-6 px-5 py-6 sm:px-8 lg:grid-cols-[1fr_320px]">
        {/* passage */}
        <div className="space-y-5">
          <Card>
            <div className="flex items-center gap-2 border-b px-5 py-3">
              <BookOpen size={16} className="text-[var(--brand)]" />
              <h2 className="font-semibold tracking-tight">Read together</h2>
              <span className="ml-auto text-xs text-[var(--muted)]">tap any line to hear it</span>
            </div>
            <div className="divide-y">
              {lesson.body.map((para, i) => (
                <div key={i} className="group px-5 py-4">
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => speak(para.vern, tag, `p${i}`)}
                      aria-label={`Read paragraph ${i + 1} aloud`}
                      className={cn(
                        "mt-1 shrink-0 rounded-lg p-1.5 text-[var(--muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--brand)]",
                        speakingId === `p${i}` && "bg-[var(--brand-soft)] text-[var(--brand)]"
                      )}
                      disabled={!supported}
                    >
                      <Volume2 size={16} />
                    </button>
                    <div className="min-w-0">
                      <p className="indic text-lg leading-relaxed">{para.vern}</p>
                      {showHindi ? (
                        <p className="indic mt-2 border-l-2 border-[var(--border-strong)] pl-3 text-[15px] leading-relaxed text-[var(--muted)]">
                          {para.hi}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* quiz */}
          <Card>
            <div className="flex items-center justify-between border-b px-5 py-3">
              <h2 className="font-semibold tracking-tight">Check understanding</h2>
              <span className="text-xs text-[var(--muted)]">{answered}/{lesson.quiz.length} answered</span>
            </div>

            <div className="divide-y">
              {lesson.quiz.map((q, qi) => (
                <div key={qi} className="px-5 py-4">
                  <div className="flex items-start gap-2">
                    <button
                      onClick={() => speak(`${q.q}. ${q.q_hi}`, "hi-IN", `q${qi}`)}
                      className="mt-0.5 shrink-0 rounded-lg p-1 text-[var(--muted)] hover:text-[var(--brand)]"
                      aria-label={`Read question ${qi + 1} aloud`}
                      disabled={!supported}
                    >
                      <Volume2 size={15} />
                    </button>
                    <div>
                      <p className="font-medium">{qi + 1}. {q.q}</p>
                      <p className="indic text-sm text-[var(--muted)]">{q.q_hi}</p>
                    </div>
                  </div>

                  <div className="mt-3 grid gap-2 sm:grid-cols-3">
                    {q.options.map((opt, oi) => {
                      const picked = answers[qi] === oi;
                      const isRight = oi === q.answer;
                      const state = !submitted
                        ? picked ? "picked" : "idle"
                        : isRight ? "right" : picked ? "wrong" : "idle";
                      return (
                        <button
                          key={oi}
                          disabled={submitted}
                          onClick={() =>
                            setAnswers((a) => a.map((v, i) => (i === qi ? oi : v)))
                          }
                          className={cn(
                            "indic flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-sm transition-colors",
                            state === "idle" && "hover:bg-[var(--surface-2)]",
                            state === "picked" && "border-[var(--brand)] bg-[var(--brand-soft)]",
                            state === "right" && "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]",
                            state === "wrong" && "border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]"
                          )}
                        >
                          {opt}
                          {state === "right" ? <Check size={15} className="shrink-0" /> : null}
                          {state === "wrong" ? <X size={15} className="shrink-0" /> : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-4">
              {submitted ? (
                <>
                  <div>
                    <p className="font-medium">
                      {correct} of {lesson.quiz.length} correct · {pct}%
                    </p>
                    <p className="text-[13px] text-[var(--muted)]">
                      {pct >= 70
                        ? "Saved. This child can move on to the Hindi bridge text."
                        : "Saved. Re-read the passage in the mother tongue before retrying."}
                    </p>
                  </div>
                  <Button variant="secondary" onClick={reset}>
                    <RotateCcw size={15} /> Try again
                  </Button>
                </>
              ) : (
                <>
                  <p className="text-[13px] text-[var(--muted)]">
                    Results are stored on this device and sync when a signal returns.
                  </p>
                  <Button onClick={submit} disabled={answered < lesson.quiz.length}>
                    Submit answers
                  </Button>
                </>
              )}
            </div>
          </Card>
        </div>

        {/* vocab rail */}
        <aside className="space-y-4">
          <Card>
            <div className="border-b px-5 py-3">
              <h2 className="font-semibold tracking-tight">Word cards</h2>
              <p className="text-xs text-[var(--muted)]">mother tongue → Hindi → English</p>
            </div>
            <div className="divide-y">
              {lesson.vocab.map((v) => (
                <button
                  key={v.en}
                  onClick={() => speak(v.vern, tag, `v${v.en}`)}
                  disabled={!supported}
                  className="flex w-full items-center gap-3 px-5 py-3 text-left transition-colors hover:bg-[var(--surface-2)]"
                >
                  <span className="text-2xl" aria-hidden>{v.emoji}</span>
                  <span className="min-w-0 flex-1">
                    <span className="indic block font-medium">{v.vern}</span>
                    <span className="indic block text-[13px] text-[var(--muted)]">{v.hi} · {v.en}</span>
                  </span>
                  <Volume2
                    size={15}
                    className={cn("shrink-0 text-[var(--muted)]", speakingId === `v${v.en}` && "text-[var(--brand)]")}
                  />
                </button>
              ))}
            </div>
          </Card>

          {submitted ? (
            <Card className="p-5">
              <p className="text-[13px] font-medium">This attempt</p>
              <p className="mt-2 text-3xl font-semibold tabular-nums">{pct}%</p>
              <Meter className="mt-3" value={pct} tone={pct >= 70 ? "good" : pct >= 40 ? "warn" : "bad"} label="Quiz score" />
            </Card>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
