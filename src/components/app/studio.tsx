"use client";

import { useMemo, useState } from "react";
import { FileText, Printer, Sparkles, Volume2, Wand2 } from "lucide-react";
import { Badge, Button, Card, CardHeader, Empty, Meter, Select, cn } from "@/components/ui";
import { VERNACULARS, LANG_MAP, LANGUAGES } from "@/lib/languages";
import type { VernCode } from "@/lib/translate/lexicon";
import { generateLesson } from "@/lib/pedagogy";
import { confidenceLabel } from "@/lib/translate/engine";
import { useSpeech } from "@/lib/hooks/use-speech";

const SAMPLE = `पेड़ हमें हवा देते हैं। जंगल में बहुत पेड़ होते हैं।

पानी के बिना पौधे नहीं उगते। मिट्टी में बीज डालते हैं।

सूरज बड़ा है। चाँद छोटा दिखता है।`;

export function Studio({ defaultTarget = "sat" }: { defaultTarget?: string }) {
  const [source, setSource] = useState(SAMPLE);
  const [from, setFrom] = useState("hi");
  const [to, setTo] = useState<VernCode>(
    (VERNACULARS.find((v) => v.code === defaultTarget)?.code as VernCode) ?? "sat"
  );
  const [built, setBuilt] = useState(false);
  const { speak, speakingId, supported } = useSpeech();

  const lesson = useMemo(() => generateLesson(source, from, to), [source, from, to]);
  const conf = confidenceLabel(lesson.coverage);
  const target = LANG_MAP[to];

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      {/* input */}
      <div className="space-y-4">
        <Card>
          <CardHeader
            title="Source passage"
            subtitle="Paste the textbook paragraph you are about to teach"
            icon={<FileText size={18} />}
          />
          <textarea
            value={source}
            onChange={(e) => { setSource(e.target.value); setBuilt(false); }}
            rows={12}
            className="indic w-full resize-none bg-transparent p-4 text-[15px] leading-relaxed outline-none"
            placeholder="Paste a paragraph in Hindi or English…"
          />
          <div className="flex flex-wrap items-end gap-3 border-t p-4">
            <div className="min-w-[130px] flex-1">
              <label className="mb-1.5 block text-[13px] font-medium">Source language</label>
              <Select value={from} onChange={(e) => setFrom(e.target.value)}>
                {LANGUAGES.filter((l) => !l.vernacular).map((l) => (
                  <option key={l.code} value={l.code}>{l.name}</option>
                ))}
              </Select>
            </div>
            <div className="min-w-[130px] flex-1">
              <label className="mb-1.5 block text-[13px] font-medium">Adapt into</label>
              <Select value={to} onChange={(e) => setTo(e.target.value as VernCode)}>
                {VERNACULARS.filter((v) => ["sat", "hoc", "unr", "kru", "khr", "nag"].includes(v.code)).map((l) => (
                  <option key={l.code} value={l.code}>{l.name} — {l.native}</option>
                ))}
              </Select>
            </div>
            <Button onClick={() => setBuilt(true)}>
              <Wand2 size={16} /> Build lesson
            </Button>
          </div>
        </Card>

        <Card className="p-4">
          <div className="mb-1.5 flex items-center justify-between text-[13px]">
            <span className="text-[var(--muted)]">Corpus coverage of this passage</span>
            <Badge tone={conf.tone}>{conf.label} · {Math.round(lesson.coverage * 100)}%</Badge>
          </div>
          <Meter value={lesson.coverage * 100} tone={conf.tone} label="Coverage" />
          {lesson.unknown.length ? (
            <div className="mt-3">
              <p className="text-xs text-[var(--muted)]">
                Not yet in the {target?.name} corpus — these came through untranslated:
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {lesson.unknown.slice(0, 16).map((u) => (
                  <span key={u} className="indic rounded-lg bg-[var(--danger-soft)] px-2 py-0.5 text-xs text-[var(--danger)]">
                    {u}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </Card>
      </div>

      {/* output */}
      <div className="space-y-4">
        {!built ? (
          <Card>
            <Empty
              icon={<Sparkles size={22} />}
              title="Your adapted lesson will appear here"
              body="Paste a passage, choose the mother tongue, then press Build lesson. You get the translated text, word cards and comprehension questions — printable for a class with no devices."
            />
          </Card>
        ) : (
          <>
            <Card className="print:shadow-none" id="worksheet">
              <CardHeader
                title={`Adapted into ${target?.name}`}
                subtitle="Mother tongue first, Hindi bridge underneath"
                right={
                  <Button variant="secondary" size="sm" onClick={() => window.print()}>
                    <Printer size={15} /> Print worksheet
                  </Button>
                }
              />
              <div className="divide-y">
                {lesson.paragraphs.map((p, i) => {
                  const c = confidenceLabel(p.confidence);
                  return (
                    <div key={i} className="px-5 py-4">
                      <div className="flex items-start gap-3">
                        <button
                          onClick={() => speak(p.vern, target?.speechTag, `sp${i}`)}
                          disabled={!supported}
                          aria-label={`Read paragraph ${i + 1}`}
                          className={cn(
                            "mt-1 shrink-0 rounded-lg p-1.5 text-[var(--muted)] hover:text-[var(--brand)]",
                            speakingId === `sp${i}` && "bg-[var(--brand-soft)] text-[var(--brand)]"
                          )}
                        >
                          <Volume2 size={16} />
                        </button>
                        <div className="min-w-0 flex-1">
                          <p className="indic text-lg leading-relaxed">{p.vern}</p>
                          <p className="indic mt-2 border-l-2 border-[var(--border-strong)] pl-3 text-[15px] leading-relaxed text-[var(--muted)]">
                            {p.hi}
                          </p>
                        </div>
                        <Badge tone={c.tone}>{Math.round(p.confidence * 100)}%</Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            {lesson.vocab.length ? (
              <Card>
                <CardHeader title="Word cards" subtitle="Cut along the lines and pin them to the board" />
                <div className="grid gap-3 p-4 sm:grid-cols-2">
                  {lesson.vocab.map((v) => (
                    <div key={v.en} className="flex items-center gap-3 rounded-xl border p-3">
                      <span className="text-2xl" aria-hidden>{v.emoji}</span>
                      <div className="min-w-0">
                        <p className="indic font-medium">{v.vern}</p>
                        <p className="indic text-[13px] text-[var(--muted)]">{v.hi} · {v.en}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            ) : null}

            {lesson.quiz.length ? (
              <Card>
                <CardHeader
                  title="Comprehension questions"
                  subtitle="Distractors drawn from the same word category, so guessing does not work"
                />
                <ol className="divide-y">
                  {lesson.quiz.map((q, i) => (
                    <li key={i} className="px-5 py-4">
                      <p className="font-medium">{i + 1}. {q.q}</p>
                      <p className="indic text-sm text-[var(--muted)]">{q.q_hi}</p>
                      <ul className="mt-2 grid gap-1.5 sm:grid-cols-3">
                        {q.options.map((o, oi) => (
                          <li
                            key={oi}
                            className={cn(
                              "indic rounded-lg border px-3 py-2 text-sm",
                              oi === q.answer && "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                            )}
                          >
                            {String.fromCharCode(97 + oi)}. {o}
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ol>
                <p className="border-t px-5 py-3 text-xs text-[var(--muted)]">
                  Correct answers are highlighted for the teacher&apos;s copy; they print plain on the learner sheet.
                </p>
              </Card>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
