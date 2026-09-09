/**
 * Translation evaluation + regression harness.
 *
 *   npm run dev          # in one terminal
 *   npm run eval         # in another
 *
 * Reports corpus coverage over a realistic classroom sentence set, and asserts
 * a small set of regressions that have actually bitten:
 *
 *  - over-aggressive stemming once collapsed "पियो" (drink) and "पिता"
 *    (father) onto the same stem, so the translator confidently returned
 *    "father". A wrong answer is worse than no answer; these cases guard it.
 *
 * Exit code is non-zero if any MUST_NOT assertion fails, so this can gate CI.
 */

const BASE = process.env.EVAL_BASE ?? "http://localhost:3000";

const SENTENCES = [
  // everyday classroom instructions
  ["बैठ जाओ", "hi"], ["खड़े हो जाओ", "hi"], ["अपनी किताब खोलो", "hi"],
  ["ध्यान से सुनो", "hi"], ["हाथ उठाओ", "hi"], ["पानी पियो", "hi"],
  ["हाथ धोओ", "hi"], ["बहुत अच्छा", "hi"], ["फिर से बोलो", "hi"],
  ["अपनी कॉपी में लिखो", "hi"], ["क्या तुम समझ गए", "hi"], ["चुप रहो", "hi"],
  ["तुम्हारा नाम क्या है", "hi"], ["यह क्या है", "hi"], ["कितने हैं", "hi"],
  // content sentences
  ["सूरज बड़ा है", "hi"], ["पेड़ हरा है", "hi"], ["बारिश हो रही है", "hi"],
  ["पौधों को पानी चाहिए", "hi"], ["गाय दूध देती है", "hi"],
  ["मेरे पिता खेत में काम करते हैं", "hi"], ["यह मेरा घर है", "hi"],
  ["मुझे भूख लगी है", "hi"], ["मैं गाँव में रहता हूँ", "hi"],
  // inflected forms - these exercise the stemmer
  ["पेड़ों", "hi"], ["किताबें", "hi"], ["बच्चों", "hi"], ["बच्चे खेलते हैं", "hi"],
  // english
  ["sit down", "en"], ["drink water", "en"], ["open your book", "en"],
  ["what is your name", "en"], ["the cow gives milk", "en"],
  ["count to ten", "en"], ["do not cut trees", "en"], ["plants need water", "en"],
  ["trees", "en"], ["books", "en"], ["running", "en"], ["the sun is big", "en"],
];

const LANGS = ["sat", "hoc", "unr", "kru", "khr", "nag", "bn", "or"];

/** [input, from, to, substring that must NOT appear in the output] */
const MUST_NOT = [
  ["पियो", "hi", "bn", "বাবা"],   // drink must never render as "father"
  ["पिता", "hi", "bn", "খাওয়া"],  // and father must never render as "drink"
];

/** [input, from, to, exact expected output] */
const MUST_EQUAL = [
  ["पानी पियो", "hi", "sat", "dak nyu me"],
  ["what is your name", "en", "or", "ତୁମର ନାମ କଣ"],
  ["सूरज बड़ा है", "hi", "sat", "singi marang"],
];

async function tr(text, from, to) {
  const res = await fetch(`${BASE}/api/translate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, from, to }),
  });
  if (!res.ok) throw new Error(`${res.status} for "${text}"`);
  return res.json();
}

let failures = 0;

console.log(`Bhasha Setu — translation evaluation\n${BASE}\n`);

// ── coverage by language ────────────────────────────────────────────────
console.log("Coverage over " + SENTENCES.length + " classroom sentences:\n");
console.log("  lang   high(>=85%)  partial  miss   mean");
console.log("  " + "-".repeat(46));

const summary = [];
for (const lang of LANGS) {
  let high = 0, partial = 0, miss = 0, total = 0;
  for (const [text, from] of SENTENCES) {
    const j = await tr(text, from, lang);
    const c = j.confidence;
    total += c;
    if (c >= 0.85) high++;
    else if (c > 0) partial++;
    else miss++;
  }
  const mean = total / SENTENCES.length;
  summary.push({ lang, high, mean });
  console.log(
    `  ${lang.padEnd(6)} ${String(high).padStart(6)}      ${String(partial).padStart(5)}  ${String(miss).padStart(4)}  ${(mean * 100).toFixed(0).padStart(4)}%`
  );
}

// ── regressions ─────────────────────────────────────────────────────────
console.log("\nRegression assertions:\n");

for (const [text, from, to, banned] of MUST_NOT) {
  const j = await tr(text, from, to);
  const bad = j.text.includes(banned);
  if (bad) failures++;
  console.log(`  ${bad ? "FAIL" : "ok  "}  "${text}" (${from}->${to}) must not contain "${banned}" — got "${j.text}"`);
}

for (const [text, from, to, expected] of MUST_EQUAL) {
  const j = await tr(text, from, to);
  const ok = j.text === expected;
  if (!ok) failures++;
  console.log(`  ${ok ? "ok  " : "FAIL"}  "${text}" (${from}->${to}) === "${expected}" — got "${j.text}"`);
}

console.log(
  failures === 0
    ? "\nAll assertions passed."
    : `\n${failures} assertion(s) FAILED.`
);
process.exit(failures === 0 ? 0 : 1);
