/**
 * Bhasha Setu — translation corpus.
 *
 * The corpus lives as data in `data/corpus/*.json`, not as code, so it can be
 * edited by a linguist without touching TypeScript, exported for review, and
 * re-imported once native speakers have validated entries.
 *
 * Provenance is tracked per language, not per row. Each entry's `v` array
 * lists the language codes whose form is high-confidence; a language that
 * appears in `t` but not in `v` renders as "needs review" throughout the UI.
 * A language absent from `t` altogether has NO attested form, and the engine
 * passes the source word through untranslated rather than inventing one.
 *
 * That distinction is the point. Santali, Ho, Mundari and Kurukh are
 * low-resource languages; a tool that quietly fabricates vocabulary in them
 * does more damage than one that admits the gap.
 */

import coreRaw from "@data/corpus/vocabulary-core.json";
import schoolRaw from "@data/corpus/vocabulary-school.json";
import phraseRaw from "@data/corpus/phrases.json";

/** Every language the corpus can translate *into*. */
export type VernCode = "sat" | "hoc" | "unr" | "kru" | "khr" | "nag" | "bn" | "or";

export const TARGET_CODES: VernCode[] = ["sat", "hoc", "unr", "kru", "khr", "nag", "bn", "or"];

export type Category =
  | "greeting" | "number" | "family" | "body" | "classroom"
  | "nature" | "animal" | "verb" | "adjective" | "food"
  | "time" | "question" | "pronoun" | "color" | "math" | "science";

interface RawEntry {
  id: string;
  cat: string;
  en: string;
  hi: string;
  t: Record<string, string>;
  v?: string[];
}

export interface LexEntry {
  id: string;
  en: string;
  hi: string;
  cat: Category;
  t: Partial<Record<VernCode, string>>;
  /** Language codes whose form is native-speaker confident. */
  v: VernCode[];
  /** True when the entry is a multi-word phrase rather than a single lemma. */
  phrase: boolean;
}

function adopt(raw: RawEntry[], phrase: boolean): LexEntry[] {
  return raw.map((r) => ({
    id: r.id,
    en: r.en,
    hi: r.hi,
    cat: r.cat as Category,
    t: r.t as Partial<Record<VernCode, string>>,
    v: (r.v ?? []) as VernCode[],
    phrase,
  }));
}

export const LEXICON: LexEntry[] = [
  ...adopt((coreRaw as { entries: RawEntry[] }).entries, false),
  ...adopt((schoolRaw as { entries: RawEntry[] }).entries, false),
];

export const PHRASES: LexEntry[] = adopt(
  (phraseRaw as { entries: RawEntry[] }).entries,
  true
);

export const ALL_ENTRIES: LexEntry[] = [...PHRASES, ...LEXICON];

/** Is this language's form on this entry confirmed, provisional, or absent? */
export function statusOf(entry: LexEntry, lang: VernCode): "verified" | "review" | "missing" {
  if (!entry.t[lang]) return "missing";
  return entry.v.includes(lang) ? "verified" : "review";
}
