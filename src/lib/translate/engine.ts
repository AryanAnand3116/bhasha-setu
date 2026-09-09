import { ALL_ENTRIES, LEXICON, PHRASES, type LexEntry, type VernCode } from "./lexicon";

export type Pivot = "en" | "hi";

export interface TokenResult {
  source: string;
  target: string;
  matched: boolean;
  verified: boolean;
  /** entry the token resolved against, for the glossary panel */
  entry?: LexEntry;
}

export interface TranslationResult {
  text: string;
  tokens: TokenResult[];
  /** 0..1 — share of source tokens that resolved against the corpus */
  confidence: number;
  engine: "lexicon" | "remote";
  from: string;
  to: string;
  /** distinct entries used, for the auto-glossary */
  glossary: LexEntry[];
  unknown: string[];
  notes: string[];
}

const PUNCT = /[.,!?;:"'`()\[\]{}।॥]/g;

function normalise(s: string) {
  return s.toLowerCase().replace(PUNCT, " ").replace(/\s+/g, " ").trim();
}

/** Hindi/Devanagari stop-forms that carry no lexical weight in the seed corpus. */
const HI_SKIP = new Set(["है", "हैं", "का", "की", "के", "को", "में", "से", "और", "एक", "यह", "वह", "पर"]);
const EN_SKIP = new Set(["is", "are", "the", "a", "an", "to", "of", "in", "on", "and", "it", "was", "am"]);

function surfaceOf(e: LexEntry, lang: string): string | undefined {
  if (lang === "en") return e.en;
  if (lang === "hi") return e.hi;
  return e.t[lang as VernCode];
}

/* ── indexes, built once ──────────────────────────────────────────────── */

type Index = Map<string, LexEntry>;
const indexCache = new Map<string, Index>();

function indexFor(lang: string): Index {
  const cached = indexCache.get(lang);
  if (cached) return cached;
  const idx: Index = new Map();
  // LEXICON first then PHRASES so multi-word phrases win on ties
  for (const e of [...LEXICON, ...PHRASES]) {
    const s = surfaceOf(e, lang);
    if (!s) continue;
    const key = normalise(s);
    if (key && !idx.has(key)) idx.set(key, e);
  }
  indexCache.set(lang, idx);
  return idx;
}

/** Longest phrase in the corpus, in words — bounds the n-gram window. */
const MAX_NGRAM = ALL_ENTRIES.reduce(
  (m, e) => Math.max(m, e.en.split(" ").length, e.hi.split(" ").length),
  1
);

/* ── core lexicon translation ─────────────────────────────────────────── */

export function translate(text: string, from: string, to: string): TranslationResult {
  const notes: string[] = [];
  if (!text.trim()) {
    return { text: "", tokens: [], confidence: 0, engine: "lexicon", from, to, glossary: [], unknown: [], notes };
  }
  if (from === to) {
    return { text, tokens: [], confidence: 1, engine: "lexicon", from, to, glossary: [], unknown: [], notes };
  }

  const src = indexFor(from);
  const words = normalise(text).split(" ").filter(Boolean);
  const tokens: TokenResult[] = [];
  const glossary: LexEntry[] = [];
  const unknown: string[] = [];

  let i = 0;
  let matchedCount = 0;
  let skipCount = 0;

  while (i < words.length) {
    let hit: { entry: LexEntry; len: number } | null = null;

    for (let n = Math.min(MAX_NGRAM, words.length - i); n >= 1; n--) {
      const gram = words.slice(i, i + n).join(" ");
      const entry = src.get(gram);
      if (entry) {
        hit = { entry, len: n };
        break;
      }
    }

    if (hit) {
      const out = surfaceOf(hit.entry, to);
      const source = words.slice(i, i + hit.len).join(" ");
      if (out) {
        tokens.push({ source, target: out, matched: true, verified: !!hit.entry.verified, entry: hit.entry });
        if (!glossary.includes(hit.entry)) glossary.push(hit.entry);
        matchedCount += hit.len;
      } else {
        // Known concept, but this language has no attested form yet.
        tokens.push({ source, target: source, matched: false, verified: false, entry: hit.entry });
        unknown.push(source);
      }
      i += hit.len;
      continue;
    }

    const w = words[i];
    const skippable = (from === "hi" && HI_SKIP.has(w)) || (from === "en" && EN_SKIP.has(w));
    if (skippable) {
      skipCount++;
    } else {
      tokens.push({ source: w, target: w, matched: false, verified: false });
      unknown.push(w);
    }
    i++;
  }

  const scored = words.length - skipCount;
  const confidence = scored === 0 ? 1 : matchedCount / scored;

  if (unknown.length) {
    notes.push(
      `${unknown.length} word${unknown.length > 1 ? "s" : ""} outside the seed corpus were carried across unchanged.`
    );
  }
  if (glossary.some((g) => !g.verified)) {
    notes.push("Some entries are pending native-speaker review.");
  }

  return {
    text: tokens.map((t) => t.target).join(" "),
    tokens,
    confidence,
    engine: "lexicon",
    from,
    to,
    glossary,
    unknown,
    notes,
  };
}

/* ── production adapter ───────────────────────────────────────────────── */

/**
 * Production path. Point TRANSLATE_API_URL at a Bhashini ULCA pipeline or a
 * self-hosted IndicTrans2 endpoint; the route handler falls back to the
 * offline lexicon whenever this is unset or the call fails, which is what
 * keeps the tool usable on a low-connectivity school network.
 */
export async function remoteTranslate(
  text: string,
  from: string,
  to: string
): Promise<TranslationResult | null> {
  const url = process.env.TRANSLATE_API_URL;
  if (!url) return null;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(process.env.TRANSLATE_API_KEY
          ? { Authorization: `Bearer ${process.env.TRANSLATE_API_KEY}` }
          : {}),
      },
      body: JSON.stringify({ text, sourceLanguage: from, targetLanguage: to }),
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { translation?: string; text?: string };
    const out = data.translation ?? data.text;
    if (!out) return null;
    return {
      text: out,
      tokens: [],
      confidence: 0.95,
      engine: "remote",
      from,
      to,
      glossary: [],
      unknown: [],
      notes: ["Served by the configured neural MT endpoint."],
    };
  } catch {
    return null;
  }
}

/* ── helpers used by the UI ───────────────────────────────────────────── */

export function searchLexicon(q: string, lang: string, limit = 40): LexEntry[] {
  const n = normalise(q);
  const pool = LEXICON;
  if (!n) return pool.slice(0, limit);
  return pool
    .filter((e) => {
      const forms = [e.en, e.hi, surfaceOf(e, lang) ?? ""].map(normalise);
      return forms.some((f) => f.includes(n));
    })
    .slice(0, limit);
}

export function corpusStats(lang: VernCode) {
  const total = ALL_ENTRIES.length;
  const covered = ALL_ENTRIES.filter((e) => e.t[lang]).length;
  const verified = ALL_ENTRIES.filter((e) => e.t[lang] && e.verified).length;
  return { total, covered, verified, coverage: covered / total, verifiedShare: covered ? verified / covered : 0 };
}

export function confidenceLabel(c: number) {
  if (c >= 0.85) return { label: "High", tone: "good" as const };
  if (c >= 0.55) return { label: "Medium", tone: "warn" as const };
  return { label: "Low", tone: "bad" as const };
}
