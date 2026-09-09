import { translate } from "./translate/engine";
import { LEXICON, type LexEntry, type VernCode } from "./translate/lexicon";
import type { QuizQuestion, VocabItem } from "./types";

const EMOJI: Record<string, string> = {
  water: "💧", fire: "🔥", sun: "☀️", moon: "🌙", star: "⭐", tree: "🌳",
  forest: "🌲", flower: "🌸", leaf: "🍃", soil: "🟤", rain: "🌧️", wind: "💨",
  river: "🏞️", hill: "⛰️", stone: "🪨", dog: "🐕", cow: "🐄", goat: "🐐",
  bird: "🐦", fish: "🐟", elephant: "🐘", tiger: "🐅", snake: "🐍",
  mother: "👩", father: "👨", brother: "👦", sister: "👧", child: "🧒",
  friend: "🧑‍🤝‍🧑", village: "🏘️", school: "🏫", teacher: "👩‍🏫", book: "📖",
  pen: "🖊️", hand: "✋", eye: "👁️", ear: "👂", head: "🧠", leg: "🦵",
  mouth: "👄", rice: "🍚", food: "🍛", milk: "🥛", fruit: "🍎", salt: "🧂",
  one: "1️⃣", two: "2️⃣", three: "3️⃣", four: "4️⃣", five: "5️⃣", ten: "🔟",
  red: "🔴", white: "⚪", black: "⚫", green: "🟢", yellow: "🟡",
  day: "🌞", night: "🌙", eat: "🍽️", drink: "🥤", run: "🏃", play: "⚽",
  sleep: "😴", read: "📚", write: "✍️", sing: "🎵", song: "🎵", story: "📖",
};

export interface GeneratedLesson {
  paragraphs: { vern: string; hi: string; confidence: number }[];
  vocab: VocabItem[];
  quiz: QuizQuestion[];
  coverage: number;
  unknown: string[];
}

/**
 * Turns a Hindi/English source passage into a mother-tongue-first lesson:
 * translated paragraphs, an extracted vocabulary set, and comprehension
 * questions built from the words the passage actually used.
 *
 * The quiz distractors are drawn from the same semantic category as the answer,
 * so a child cannot get it right by elimination on topic alone.
 */
export function generateLesson(
  source: string,
  from: string,
  to: VernCode
): GeneratedLesson {
  const paras = source
    .split(/\n{2,}|(?<=[।.!?])\s{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const used: LexEntry[] = [];
  const unknown: string[] = [];
  let confTotal = 0;

  const paragraphs = paras.map((p) => {
    const r = translate(p, from, to);
    for (const g of r.glossary) if (!used.includes(g)) used.push(g);
    for (const u of r.unknown) if (!unknown.includes(u)) unknown.push(u);
    confTotal += r.confidence;
    return { vern: r.text, hi: p, confidence: r.confidence };
  });

  const vocab: VocabItem[] = used
    .filter((e) => e.t[to])
    .slice(0, 8)
    .map((e) => ({
      en: e.en,
      hi: e.hi,
      vern: e.t[to] as string,
      emoji: EMOJI[e.en] ?? "🔤",
    }));

  const quiz = buildQuiz(used, to);

  return {
    paragraphs,
    vocab,
    quiz,
    coverage: paras.length ? confTotal / paras.length : 0,
    unknown,
  };
}

function buildQuiz(used: LexEntry[], to: VernCode): QuizQuestion[] {
  const answerable = used.filter((e) => e.t[to] && e.cat !== "pronoun");
  const out: QuizQuestion[] = [];

  for (const entry of answerable.slice(0, 4)) {
    const sameCat = LEXICON.filter(
      (e) => e.cat === entry.cat && e.en !== entry.en && e.t[to]
    );
    const pool = (sameCat.length >= 2 ? sameCat : LEXICON.filter((e) => e.t[to] && e.en !== entry.en))
      .slice(0, 2)
      .map((e) => `${e.t[to]} (${e.hi})`);

    const right = `${entry.t[to]} (${entry.hi})`;
    const options = [right, ...pool];
    // deterministic shuffle so a rebuild produces the same paper
    const seed = entry.en.length % options.length;
    const rotated = [...options.slice(seed), ...options.slice(0, seed)];

    out.push({
      q: `Which word means "${entry.en}"?`,
      q_hi: `"${entry.hi}" के लिए कौन सा शब्द है?`,
      options: rotated,
      answer: rotated.indexOf(right),
    });
  }

  return out;
}
