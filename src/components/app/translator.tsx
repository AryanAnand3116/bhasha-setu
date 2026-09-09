"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeftRight, Check, Copy, Loader2, Maximize2, Mic, MicOff,
  PenLine, Sparkles, Volume2, X,
} from "lucide-react";
import { Badge, Button, Card, Meter, Select, cn } from "@/components/ui";
import { LANGUAGES, LANG_MAP, VERNACULARS, langNative } from "@/lib/languages";
import { translate, confidenceLabel, corpusStats, type TranslationResult } from "@/lib/translate/engine";
import { statusOf, type VernCode } from "@/lib/translate/lexicon";
import { useSpeech } from "@/lib/hooks/use-speech";
import { addCorrection } from "@/lib/corpus-store";

const QUICK = [
  "बैठ जाओ",
  "अपनी किताब खोलो",
  "ध्यान से सुनो",
  "पानी पियो",
  "बहुत अच्छा",
  "तुम्हारा नाम क्या है",
  "हाथ उठाओ",
  "क्या तुम समझ गए",
];

type SpeechCtor = new () => SpeechRecognitionLike;
interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start(): void;
  stop(): void;
}

export function Translator({ defaultTarget = "sat" }: { defaultTarget?: string }) {
  const [from, setFrom] = useState("hi");
  const [to, setTo] = useState(defaultTarget);
  const [text, setText] = useState("पानी पियो");
  const [remote, setRemote] = useState<TranslationResult | null>(null);
  const [pending, setPending] = useState(false);
  const [copied, setCopied] = useState(false);
  const [big, setBig] = useState(false);
  const [editing, setEditing] = useState(false);
  const [suggestion, setSuggestion] = useState("");
  const [saved, setSaved] = useState(false);
  const [listening, setListening] = useState(false);
  const recogRef = useRef<SpeechRecognitionLike | null>(null);

  const { speak, speakingId, supported: ttsOk } = useSpeech();

  // Local result is instant and always available — the network result, when it
  // arrives, replaces it. This is what makes the tool usable on a bad line.
  const local = useMemo(() => translate(text, from, to), [text, from, to]);
  const result = remote ?? local;
  const conf = confidenceLabel(result.confidence);

  // Reset derived state when the request changes. Doing this during render is
  // React's sanctioned "adjust state when props change" pattern - an effect
  // here would render the stale translation once before clearing it.
  const requestKey = `${text}|${from}|${to}`;
  const [prevKey, setPrevKey] = useState(requestKey);
  if (prevKey !== requestKey) {
    setPrevKey(requestKey);
    if (remote) setRemote(null);
    if (editing) setEditing(false);
    if (saved) setSaved(false);
  }

  // Ask the server for a better translation, debounced. Silently ignored on failure.
  useEffect(() => {
    if (!text.trim()) return;
    const ctl = new AbortController();
    const id = setTimeout(async () => {
      setPending(true);
      try {
        const res = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, from, to }),
          signal: ctl.signal,
        });
        if (res.ok) {
          const data: TranslationResult = await res.json();
          if (data.engine === "remote") setRemote(data);
        }
      } catch {
        /* offline — the local result already stands */
      } finally {
        setPending(false);
      }
    }, 450);
    return () => {
      clearTimeout(id);
      ctl.abort();
    };
  }, [text, from, to]);

  const swap = () => {
    const f = from;
    setFrom(to);
    setTo(f);
    setText(result.text || text);
  };

  const copy = async () => {
    await navigator.clipboard.writeText(result.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const dictate = () => {
    const w = window as unknown as { SpeechRecognition?: SpeechCtor; webkitSpeechRecognition?: SpeechCtor };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor) return;
    if (listening) {
      recogRef.current?.stop();
      setListening(false);
      return;
    }
    const r = new Ctor();
    r.lang = LANG_MAP[from]?.speechTag ?? "hi-IN";
    r.continuous = false;
    r.interimResults = false;
    r.onresult = (e) => setText(e.results[0][0].transcript);
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    recogRef.current = r;
    r.start();
    setListening(true);
  };

  const saveCorrection = () => {
    if (!suggestion.trim()) return;
    addCorrection({
      source: text,
      from,
      to,
      machine: result.text,
      suggestion: suggestion.trim(),
      at: new Date().toISOString(),
    });
    setSaved(true);
    setEditing(false);
    setSuggestion("");
  };

  const stats = VERNACULARS.some((v) => v.code === to)
    ? corpusStats(to as VernCode)
    : null;

  const targetLang = LANG_MAP[to];

  return (
    <div className="space-y-4">
      {/* language bar */}
      <Card className="flex flex-wrap items-end gap-3 p-4">
        <div className="min-w-[150px] flex-1">
          <label className="mb-1.5 block text-[13px] font-medium">From</label>
          <Select value={from} onChange={(e) => setFrom(e.target.value)}>
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>{l.name} — {l.native}</option>
            ))}
          </Select>
        </div>
        <Button variant="secondary" onClick={swap} aria-label="Swap languages" className="px-3">
          <ArrowLeftRight size={16} />
        </Button>
        <div className="min-w-[150px] flex-1">
          <label className="mb-1.5 block text-[13px] font-medium">To (mother tongue)</label>
          <Select value={to} onChange={(e) => setTo(e.target.value)}>
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>{l.name} — {l.native}</option>
            ))}
          </Select>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* input */}
        <Card className="flex flex-col">
          <div className="flex items-center justify-between border-b px-4 py-2.5">
            <span className="text-[13px] font-medium">
              {LANG_MAP[from]?.name} <span className="indic text-[var(--muted)]">{langNative(from)}</span>
            </span>
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={dictate}
                aria-label={listening ? "Stop dictation" : "Dictate"}
                className={cn(listening && "text-[var(--danger)]")}
              >
                {listening ? <MicOff size={15} /> : <Mic size={15} />}
              </Button>
              {ttsOk ? (
                <Button variant="ghost" size="sm" onClick={() => speak(text, LANG_MAP[from]?.speechTag, "src")} aria-label="Read input aloud">
                  <Volume2 size={15} className={cn(speakingId === "src" && "text-[var(--brand)]")} />
                </Button>
              ) : null}
            </div>
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={5}
            placeholder="Type or dictate a sentence for the class…"
            className="indic w-full flex-1 resize-none bg-transparent p-4 text-lg outline-none placeholder:text-[var(--muted)]"
          />
          <div className="flex flex-wrap gap-1.5 border-t px-4 py-3">
            {QUICK.map((q) => (
              <button
                key={q}
                onClick={() => { setFrom("hi"); setText(q); }}
                className="indic rounded-lg border px-2.5 py-1 text-[13px] text-[var(--muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
              >
                {q}
              </button>
            ))}
          </div>
        </Card>

        {/* output */}
        <Card className="flex flex-col">
          <div className="flex items-center justify-between border-b px-4 py-2.5">
            <span className="flex items-center gap-2 text-[13px] font-medium">
              <span className="h-2 w-2 rounded-full" style={{ background: targetLang?.color }} />
              {targetLang?.name} <span className="indic text-[var(--muted)]">{langNative(to)}</span>
              {pending ? <Loader2 size={13} className="animate-spin text-[var(--muted)]" /> : null}
            </span>
            <div className="flex gap-1">
              <Button variant="ghost" size="sm" onClick={() => setBig(true)} aria-label="Classroom display">
                <Maximize2 size={15} />
              </Button>
              {ttsOk ? (
                <Button variant="ghost" size="sm" onClick={() => speak(result.text, targetLang?.speechTag, "out")} aria-label="Read translation aloud">
                  <Volume2 size={15} className={cn(speakingId === "out" && "text-[var(--brand)]")} />
                </Button>
              ) : null}
              <Button variant="ghost" size="sm" onClick={copy} aria-label="Copy translation">
                {copied ? <Check size={15} className="text-[var(--accent)]" /> : <Copy size={15} />}
              </Button>
            </div>
          </div>

          <div className="flex-1 p-4">
            <p className="indic text-2xl font-medium leading-relaxed">
              {result.text || <span className="text-[var(--muted)]">—</span>}
            </p>

            {/* token-level provenance: which words the engine actually knew */}
            {result.tokens.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {result.tokens.map((t, i) => (
                  <span
                    key={`${t.source}-${i}`}
                    title={t.matched ? `${t.source} → ${t.target}` : `${t.source} — not in the corpus`}
                    className={cn(
                      "rounded-lg px-2 py-0.5 text-xs",
                      !t.matched
                        ? "bg-[var(--danger-soft)] text-[var(--danger)] line-through decoration-1"
                        : t.verified
                        ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                        : "bg-[var(--warn-soft)] text-[var(--warn)]"
                    )}
                  >
                    {t.target}
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          {/* confidence */}
          <div className="border-t px-4 py-3">
            <div className="mb-1.5 flex items-center justify-between text-[13px]">
              <span className="text-[var(--muted)]">
                Confidence · {result.engine === "remote" ? "neural endpoint" : "on-device lexicon"}
              </span>
              <Badge tone={conf.tone}>{conf.label} · {Math.round(result.confidence * 100)}%</Badge>
            </div>
            <Meter value={result.confidence * 100} tone={conf.tone} label="Translation confidence" />
            {result.notes.length ? (
              <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">{result.notes.join(" ")}</p>
            ) : null}
          </div>

          {/* correction */}
          <div className="border-t px-4 py-3">
            {saved ? (
              <p className="flex items-center gap-2 text-[13px] text-[var(--accent)]">
                <Check size={14} /> Saved to the review queue. Thank you.
              </p>
            ) : editing ? (
              <div className="space-y-2">
                <input
                  autoFocus
                  value={suggestion}
                  onChange={(e) => setSuggestion(e.target.value)}
                  placeholder={`Correct ${targetLang?.name} translation…`}
                  className="indic h-10 w-full rounded-xl border bg-[var(--surface)] px-3 text-sm"
                />
                <div className="flex gap-2">
                  <Button size="sm" onClick={saveCorrection}>Submit correction</Button>
                  <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => { setEditing(true); setSuggestion(result.text); }}
                className="flex items-center gap-2 text-[13px] text-[var(--muted)] hover:text-[var(--brand)]"
              >
                <PenLine size={14} /> This is wrong — suggest a better translation
              </button>
            )}
          </div>
        </Card>
      </div>

      {/* glossary */}
      {result.glossary.length > 0 ? (
        <Card>
          <div className="flex items-center gap-2 border-b px-5 py-3">
            <Sparkles size={16} className="text-[var(--brand)]" />
            <h2 className="font-semibold tracking-tight">Auto-glossary</h2>
            <span className="text-[13px] text-[var(--muted)]">
              the words this sentence taught — ready to put on the board
            </span>
          </div>
          <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
            {result.glossary.map((g) => (
              <div key={g.en} className="rounded-xl border p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="indic text-lg font-medium">{g.t[to as VernCode] ?? "—"}</p>
                  {statusOf(g, to as VernCode) === "verified" ? (
                    <Badge tone="good">verified</Badge>
                  ) : (
                    <Badge tone="warn">review</Badge>
                  )}
                </div>
                <p className="indic mt-1 text-sm text-[var(--muted)]">{g.hi}</p>
                <p className="text-sm text-[var(--muted)]">{g.en}</p>
                <p className="mt-2 text-[11px] uppercase tracking-wide text-[var(--muted)]">{g.cat}</p>
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      {/* corpus coverage for the chosen language */}
      {stats ? (
        <Card className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[13px] font-medium">{targetLang?.name} corpus coverage</p>
              <p className="mt-0.5 text-xs text-[var(--muted)]">
                {stats.covered} of {stats.total} seed entries have a {targetLang?.name} form ·{" "}
                {Math.round(stats.verifiedShare * 100)}% of those are native-speaker verified
              </p>
            </div>
            <div className="w-full max-w-xs">
              <Meter value={stats.coverage * 100} tone="brand" label="Corpus coverage" />
            </div>
          </div>
        </Card>
      ) : null}

      {/* classroom display */}
      {big ? (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--bg)] p-8">
          <button
            onClick={() => setBig(false)}
            className="absolute right-5 top-5 rounded-xl p-2 hover:bg-[var(--surface-2)]"
            aria-label="Close classroom display"
          >
            <X size={22} />
          </button>
          <p className="indic max-w-4xl text-center text-3xl text-[var(--muted)]">{text}</p>
          <div className="my-8 h-px w-24 bg-[var(--border-strong)]" />
          <p className="indic max-w-5xl text-center text-6xl font-semibold leading-tight">{result.text}</p>
          {ttsOk ? (
            <Button size="lg" className="mt-10" onClick={() => speak(result.text, targetLang?.speechTag, "big")}>
              <Volume2 size={18} /> Read aloud
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
