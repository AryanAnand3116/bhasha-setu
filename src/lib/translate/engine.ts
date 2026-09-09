import {
  ALL_ENTRIES, LEXICON, PHRASES, TARGET_CODES,
  statusOf, type LexEntry, type VernCode,
} from "./lexicon";

export interface TokenResult {
  source: string;
  target: string;
  matched: boolean;
  verified: boolean;
  /** Matched only after suffix stripping, e.g. "trees" -> "tree". */
  stemmed: boolean;
  entry?: LexEntry;
}

export interface TranslationResult {
  text: string;
  tokens: TokenResult[];
  /** 0..1 — share of scoreable source tokens resolved against the corpus. */
  confidence: number;
  engine: "lexicon" | "remote";
  from: string;
  to: string;
  glossary: LexEntry[];
  unknown: string[];
  notes: string[];
}

const PUNCT = /[.,!?;:"'`()[\]{}।॥]/g;

function normalise(s: string) {
  return s.toLowerCase().replace(PUNCT, " ").replace(/\s+/g, " ").trim();
}

/* ── morphology ───────────────────────────────────────────────────────────
 * Stemming is applied symmetrically to corpus surfaces and to input tokens,
 * which is what lets a few hundred lemmas cover many more word forms.
 *
 * It is NOT free, though. Strip too far and distinct words collapse onto the
 * same stem: "पियो" (drink) and "पिता" (father) both reduce to "पि", and the
 * translator then confidently returns the wrong word - far worse than
 * returning nothing. Two rules keep that in check: a stem must retain at
 * least MIN_STEM units, and candidates are tried longest-first so the least
 * aggressive strip that matches always wins.
 */

const DEVA_SUFFIXES = [
  "ियों", "ाओं", "ियाँ", "ओं", "ों", "ें", "याँ", "ाएँ",
  "कर", "ता", "ती", "ते", "ना", "ने", "नी", "गा", "गी", "गे",
  "या", "ये", "यी", "यो", "ाँ", "ां", "ो", "े", "ा", "ी", "ू", "ं",
  // independent vowels, which end Hindi imperatives such as "खाओ", "पियो"
  "ओ", "ए", "आ", "ई",
];

const BENG_SUFFIXES = ["গুলো", "গুলি", "টার", "টা", "টি", "রা", "কে", "ের", "য়", "ে", "র"];
const ODIA_SUFFIXES = ["ମାନେ", "ଗୁଡ଼ିକ", "ଟା", "ଟି", "କୁ", "ର", "େ"];
const LATIN_SUFFIXES = ["ingly", "iness", "ies", "ing", "ers", "est", "ed", "es", "er", "ly", "s"];

/** A stem shorter than this is too collision-prone to trust. */
const MIN_STEM = 3;

function suffixesFor(word: string): [string[], number] {
  const ch = word.codePointAt(0) ?? 0;
  if (ch >= 0x0900 && ch <= 0x097f) return [DEVA_SUFFIXES, MIN_STEM]; // Hindi, Khortha, Nagpuri
  if (ch >= 0x0980 && ch <= 0x09ff) return [BENG_SUFFIXES, MIN_STEM];
  if (ch >= 0x0b00 && ch <= 0x0b7f) return [ODIA_SUFFIXES, MIN_STEM];
  return [LATIN_SUFFIXES, MIN_STEM]; // English and the romanised Munda forms
}

/**
 * Every plausible stem of a word, not just the first suffix that happens to
 * match. Committing to one strip order gets this wrong in both directions:
 * "trees" would reduce to "tre" via -es before -s is ever tried, and never
 * meet the corpus entry "tree". Indexing and querying over the whole candidate
 * set makes the match order-independent.
 */
/**
 * Indic scripts distinguish long and short vowels that speakers routinely
 * interchange when writing informally ("पियो" vs "पीयो"). Folding them in the
 * stem key only - never in displayed text - makes matching robust to that.
 */
function foldVowels(w: string) {
  return w
    .replace(/़/g, "")   // nukta
    .replace(/ी/g, "ि")  // ी -> ि
    .replace(/ू/g, "ु")  // ू -> ु
    .replace(/ई/g, "इ")  // ई -> इ
    .replace(/ऊ/g, "उ"); // ऊ -> उ
}

export function stemCandidates(word: string): string[] {
  if (!word) return [word];
  const [suffixes, min] = suffixesFor(word);
  const out = new Set<string>([word]);

  const strip = (w: string) => {
    for (const suf of suffixes) {
      if (w.length - suf.length >= min && w.endsWith(suf)) {
        out.add(w.slice(0, -suf.length));
      }
    }
  };
  strip(word);
  // one more round, so doubly-inflected forms ("पेड़ों") reduce too
  for (const w of [...out]) if (w !== word) strip(w);

  // English doubles the final consonant before -ing/-ed: running -> runn -> run
  for (const w of [...out]) {
    if (w.length >= 3 && /[a-z]/.test(w) && w[w.length - 1] === w[w.length - 2]) {
      out.add(w.slice(0, -1));
    }
  }

  // fold vowel length last, so both the raw and folded keys are available
  for (const w of [...out]) out.add(foldVowels(w));

  // longest first: the least aggressive strip that matches wins
  return [...out].filter((w) => w.length >= MIN_STEM).sort((a, b) => b.length - a.length);
}

/** The single canonical stem — the shortest candidate. Used for phrase keys. */
export function stem(word: string): string {
  const c = stemCandidates(word);
  return c.reduce((a, b) => (b.length < a.length ? b : a), word);
}

function stemPhrase(s: string) {
  return s.split(" ").map(stem).join(" ");
}

/* ── stop words ─────────────────────────────────────────────────────────── */

const SKIP: Record<string, Set<string>> = {
  hi: new Set(["है", "हैं", "हूँ", "हूं", "था", "थी", "थे", "का", "की", "के", "को", "में", "से", "पर", "और", "भी", "ही", "तो", "एक"]),
  en: new Set(["is", "are", "am", "was", "were", "the", "a", "an", "to", "of", "in", "on", "at", "and", "it", "be", "do", "does"]),
};

function surfaceOf(e: LexEntry, lang: string): string | undefined {
  if (lang === "en") return e.en;
  if (lang === "hi") return e.hi;
  return e.t[lang as VernCode];
}

function isVerified(e: LexEntry, lang: string) {
  if (lang === "en" || lang === "hi") return true;
  return e.v.includes(lang as VernCode);
}

/* ── indexes ──────────────────────────────────────────────────────────── */

interface Indexes {
  exact: Map<string, LexEntry>;
  stemmed: Map<string, LexEntry>;
}
const indexCache = new Map<string, Indexes>();

function indexFor(lang: string): Indexes {
  const cached = indexCache.get(lang);
  if (cached) return cached;

  const exact = new Map<string, LexEntry>();
  const stemmed = new Map<string, LexEntry>();

  // Single words first, phrases after, so a phrase never shadows a lemma in
  // the stem map; phrase precedence is handled by the n-gram loop instead.
  for (const e of [...LEXICON, ...PHRASES]) {
    const s = surfaceOf(e, lang);
    if (!s) continue;
    const key = normalise(s);
    if (!key) continue;
    if (!exact.has(key)) exact.set(key, e);

    if (key.includes(" ")) {
      const sk = stemPhrase(key);
      if (sk && !stemmed.has(sk)) stemmed.set(sk, e);
    } else {
      for (const cand of stemCandidates(key)) {
        if (cand && !stemmed.has(cand)) stemmed.set(cand, e);
      }
    }
  }

  const idx = { exact, stemmed };
  indexCache.set(lang, idx);
  return idx;
}

const MAX_NGRAM = ALL_ENTRIES.reduce(
  (m, e) => Math.max(m, e.en.split(" ").length, e.hi.split(" ").length),
  1
);

/* ── translation ──────────────────────────────────────────────────────── */

export function translate(text: string, from: string, to: string): TranslationResult {
  const notes: string[] = [];
  const base = { engine: "lexicon" as const, from, to, glossary: [] as LexEntry[], unknown: [] as string[], notes };

  if (!text.trim()) return { ...base, text: "", tokens: [], confidence: 0 };
  if (from === to) return { ...base, text, tokens: [], confidence: 1 };

  const { exact, stemmed } = indexFor(from);
  const words = normalise(text).split(" ").filter(Boolean);

  const tokens: TokenResult[] = [];
  const glossary: LexEntry[] = [];
  const unknown: string[] = [];

  let i = 0;
  let matchedWeight = 0;
  let scoreable = 0;

  while (i < words.length) {
    let hit: { entry: LexEntry; len: number; stemmed: boolean } | null = null;

    // Longest n-gram first: whole phrases beat word-by-word assembly.
    for (let n = Math.min(MAX_NGRAM, words.length - i); n >= 1 && !hit; n--) {
      const gram = words.slice(i, i + n).join(" ");
      const e = exact.get(gram);
      if (e) {
        hit = { entry: e, len: n, stemmed: false };
        break;
      }
      if (n === 1) {
        for (const cand of stemCandidates(gram)) {
          const se = stemmed.get(cand);
          if (se) { hit = { entry: se, len: n, stemmed: cand !== gram }; break; }
        }
      } else {
        const se = stemmed.get(stemPhrase(gram));
        if (se) hit = { entry: se, len: n, stemmed: true };
      }
    }

    if (hit) {
      const source = words.slice(i, i + hit.len).join(" ");
      const out = surfaceOf(hit.entry, to);
      scoreable += hit.len;

      if (out) {
        tokens.push({
          source,
          target: out,
          matched: true,
          verified: isVerified(hit.entry, to),
          stemmed: hit.stemmed,
          entry: hit.entry,
        });
        if (!glossary.includes(hit.entry)) glossary.push(hit.entry);
        // A stemmed hit is a slightly weaker claim than an exact one.
        matchedWeight += hit.len * (hit.stemmed ? 0.85 : 1);
      } else {
        // The concept is known, but this language has no attested form.
        tokens.push({ source, target: source, matched: false, verified: false, stemmed: false, entry: hit.entry });
        unknown.push(source);
      }
      i += hit.len;
      continue;
    }

    const w = words[i];
    if (SKIP[from]?.has(w)) {
      // grammatical particle - carries no lexical weight, not counted either way
    } else {
      tokens.push({ source: w, target: w, matched: false, verified: false, stemmed: false });
      unknown.push(w);
      scoreable += 1;
    }
    i++;
  }

  const confidence = scoreable === 0 ? 1 : Math.min(1, matchedWeight / scoreable);

  if (unknown.length) {
    notes.push(
      `${unknown.length} word${unknown.length > 1 ? "s" : ""} outside the corpus were carried across unchanged.`
    );
  }
  if (tokens.some((t) => t.matched && t.stemmed)) {
    notes.push("Some words matched after suffix stripping.");
  }
  if (glossary.some((g) => !isVerified(g, to))) {
    notes.push("Some entries are pending native-speaker review.");
  }

  return {
    ...base,
    text: tokens.map((t) => t.target).join(" "),
    tokens,
    confidence,
    glossary,
    unknown,
  };
}

/* ── production adapter ───────────────────────────────────────────────── */

/**
 * Point TRANSLATE_API_URL at a Bhashini ULCA pipeline or a self-hosted
 * IndicTrans2 endpoint. The route handler falls back to the offline corpus
 * whenever this is unset or the call fails, which is what keeps the tool
 * usable on a school network that drops.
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
      text: out, tokens: [], confidence: 0.95, engine: "remote",
      from, to, glossary: [], unknown: [],
      notes: ["Served by the configured neural MT endpoint."],
    };
  } catch {
    return null;
  }
}

/* ── stats for the UI ─────────────────────────────────────────────────── */

export function searchLexicon(q: string, lang: string, limit = 60): LexEntry[] {
  const n = normalise(q);
  if (!n) return LEXICON.slice(0, limit);
  return LEXICON.filter((e) => {
    const forms = [e.en, e.hi, surfaceOf(e, lang) ?? ""].map(normalise);
    return forms.some((f) => f.includes(n));
  }).slice(0, limit);
}

export function corpusStats(lang: VernCode) {
  const total = ALL_ENTRIES.length;
  const covered = ALL_ENTRIES.filter((e) => e.t[lang]).length;
  const verified = ALL_ENTRIES.filter((e) => e.v.includes(lang)).length;
  return {
    total,
    covered,
    verified,
    review: covered - verified,
    coverage: covered / total,
    verifiedShare: covered ? verified / covered : 0,
  };
}

export function corpusTotals() {
  return {
    words: LEXICON.length,
    phrases: PHRASES.length,
    total: ALL_ENTRIES.length,
    languages: TARGET_CODES.length,
    byLanguage: TARGET_CODES.map((code) => ({ code, ...corpusStats(code) })),
  };
}

export { statusOf };

export function confidenceLabel(c: number) {
  if (c >= 0.85) return { label: "High", tone: "good" as const };
  if (c >= 0.55) return { label: "Medium", tone: "warn" as const };
  return { label: "Low", tone: "bad" as const };
}
