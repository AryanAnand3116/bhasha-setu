# Bhasha Setu · भाषा सेतु

**AI-Powered Vernacular Pedagogy and Real-Time Translation Tool for Mother Tongue-Based Primary Education**
Smart India Hackathon · **SIH26042** · Smart Education · Government of Jharkhand

---

## The problem, stated plainly

Teaching in Jharkhand's government primary schools happens in Hindi. A large share of the
children in those rooms think in Santali, Ho, Mundari, Kurukh, Khortha or Nagpuri. Before a
child can learn fractions, they are asked to learn a second language — and the ones who cannot
are recorded as slow at maths.

NEP 2020 §4.11 says the medium of instruction until at least Grade 5 should be the home
language. The gap is not policy. It is tooling: no teacher has a way to say *"drink water"* in
Ho on demand, no lesson pack exists in Kurukh, and no block office can see which children are
failing on language rather than on content.

Bhasha Setu closes those three gaps.

## What it does

| | |
|---|---|
| **Live translate** | Hindi/English → eight mother tongues (Santali, Ho, Mundari, Kurukh, Khortha, Nagpuri, Bengali, Odia), with per-sentence confidence, word-level provenance (which words the engine actually knew), an auto-built glossary for the blackboard, dictation, read-aloud, and a full-screen classroom display. |
| **Lesson library** | 12 lessons across Grades 1–5, authored mother-tongue-first with the Hindi bridge text under every line, illustrated word cards, read-aloud, and a scored comprehension quiz. |
| **Content studio** | Paste any textbook paragraph → get a mother-tongue adaptation, extracted vocabulary cards, and auto-generated MCQs whose distractors come from the same word category. Printable for classes with no devices. |
| **Teacher dashboard** | Mother-tongue comprehension vs Hindi readiness per grade, language mix of the actual room, 8-week engagement, subject mastery, and a ranked "check on these children this week" list. |
| **Block officer view** | The same picture rolled up across all 14 pilot schools. |
| **Corpus review** | Per-language coverage across all 8 targets, an unmet-demand table showing which languages the corpus fails, the dictionary with verified/needs-review/missing status per entry, and the teacher correction queue. |
| **Offline** | Lexicon, lessons and quiz engine all run in the browser. A service worker caches the shell; attempts and corrections queue in local storage and sync when a signal returns. |

## Stack

- **Next.js 16** (App Router, React 19, Server Components, Server Actions) + **TypeScript**
- **Tailwind CSS v4** with a token-based light/dark design system
- **Supabase** — email/password auth, Postgres, row-level security
- **Recharts** for the analytics
- **Mockaroo** for learner/teacher/school/usage test data (it does not, and cannot, generate translations)
- **Vercel** for deployment
- Web Speech API for read-aloud and dictation; `next/font` self-hosts Noto Devanagari + Ol Chiki so tribal scripts never render as boxes

## Run it locally

```bash
npm install
npm run dev
```

Open <http://localhost:3000> and click one of the three demo personas on the sign-in page —
Teacher, Learner, or Block Education Officer. **No configuration is required to run the full
demo**; see "Two modes" below.

## Two modes, on purpose

The app detects whether Supabase credentials are present.

| | Configured | Demo |
|---|---|---|
| Auth | Supabase email/password, `profiles` table, RLS | signed cookie persona |
| Progress | Postgres | browser local storage |
| Translation | neural MT endpoint if set, else lexicon | lexicon |

Demo mode exists because hackathon venues and rural schools share a property: the network
cannot be relied on. It is a convenience, not a security boundary — the cookie is plain JSON.
Everything that matters is behind Supabase RLS in configured mode.

## Enable Supabase

1. Create a project at <https://supabase.com>.
2. SQL Editor → run `supabase/schema.sql`, then `supabase/seed.sql`.
3. Copy `.env.example` to `.env.local` and fill in:

```
NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key>
```

4. Restart `npm run dev`. Sign-up and sign-in are now live, and Settings will show
   "Supabase session".

`schema.sql` creates `schools`, `profiles`, `students`, `progress`, `translation_logs` and
`corrections`, a trigger that mirrors `auth.users` into `profiles`, and RLS policies that scope
a teacher to their own school while letting an admin see the district.

## Deploy to Vercel

```bash
npm i -g vercel
vercel
```

Or push to GitHub and import the repo at <https://vercel.com/new>. Next.js needs no build
configuration. In **Project → Settings → Environment Variables**, add
`NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (and optionally
`TRANSLATE_API_URL` / `TRANSLATE_API_KEY`), then redeploy. Without them the deployment still
works — in demo mode.

## Test data (Mockaroo)

```bash
npm run data:gen     # regenerate learner/teacher/school/usage records
npm run eval         # score the translation engine (dev server must be running)
```

- **With `MOCKAROO_API_KEY` set** — POSTs the field schemas in `data/mockaroo/*.json` to the
  Mockaroo API and merges the returned names and phone numbers.
- **Without a key** — generates the identical shape locally from a fixed seed (26042), so the
  build is reproducible and needs no network.

Either way it writes `data/*.json` (read directly by the app) and regenerates
`supabase/seed.sql`. The schemas in `data/mockaroo/` can be pasted straight into the Mockaroo
web designer.

The 240 learners, 20 teachers and 14 schools use real Jharkhand districts and a realistic
language distribution. Scores are derived, not random: mother-tongue comprehension is high,
Hindi readiness lags and closes with grade — the exact relationship the product exists to fix.
**No real child's data is in this repository.**

## The corpus — scale, and where it is thin

The corpus is **data, not code**: `data/corpus/*.json`, so a linguist can edit it
without touching TypeScript.

| | |
|---|---|
| Entries | **307** — 238 words + 69 phrases |
| Languages | 10 (Hindi, English + 8 targets) |
| Translation directions | Hindi/English → Santali, Ho, Mundari, Kurukh, Khortha, Nagpuri, Bengali, Odia |

Provenance is tracked **per language, per entry**, not per row:

- `verified` — high-confidence form
- `needs review` — present but unconfirmed by a native speaker
- `missing` — no attested form; the engine passes the source word through
  untranslated rather than inventing one

Coverage is deliberately uneven, and the app publishes it:

| Language | Coverage | Verified |
|---|---|---|
| Bengali, Odia | 100% | ~100% |
| Khortha, Nagpuri | 100% | ~93% |
| Santali | 83% | 64% |
| Ho, Mundari | 60% | 60% |
| **Kurukh** | **12%** | 57% |

That last row is the honest one. Kurukh is Dravidian, isolated from the other five,
and genuinely under-resourced — so the tool answers ~3% of Kurukh requests and says
so, instead of fabricating words in an endangered language. The **Unmet demand**
table on `/corpus` turns that into the funding case for native-speaker validation.

## Morphology

A finite corpus covers far more than its entry count because the engine stems
symmetrically — corpus surfaces and input tokens both — so `trees → tree`,
`पेड़ों → पेड़`, `running → run`, `किताबें → किताब` all resolve.

Two guardrails keep that from backfiring. Stemming once collapsed `पियो` (drink)
and `पिता` (father) onto the same stem, and the translator confidently returned
*father* — a wrong answer is worse than no answer. So a stem must retain at least
3 units, and candidates are tried longest-first, meaning the least aggressive
strip that matches wins. Both cases are pinned by assertions in `npm run eval`.

## Measured performance

`npm run eval` scores the engine over 40 realistic classroom sentences:

| Language | High confidence (≥85%) | Mean |
|---|---|---|
| Khortha, Nagpuri, Bengali, Odia | 40/40 | 97% |
| Santali | 38/40 | 92% |
| Ho, Mundari | 28/40 | 69% |
| Kurukh | 8/40 | 19% |

It also runs regression assertions (including the `पियो`/`पिता` collision) and
exits non-zero on failure, so it can gate CI.

## Honest notes on the translation engine

- The corpus is authored, not scraped or model-generated. Bengali, Odia, Khortha
  and Nagpuri entries are reliable; Santali, Ho and Mundari are partial; Kurukh is
  a stub. This is stated in the product UI, not just here.
- **Mockaroo cannot produce translations** — it generates random data. It is used
  for what it is good at: learner, teacher, school and usage records. The usage
  logs draw their phrases from the real corpus, so the analytics reflect requests
  the tool could actually receive. Schemas: `data/mockaroo/`.
- `remoteTranslate()` in `src/lib/translate/engine.ts` is the production adapter
  for **Bhashini / IndicTrans2**. Set `TRANSLATE_API_URL` and the API route prefers
  it, falling back to the local corpus on timeout or error.
- Read-aloud uses the closest available Indic browser voice; none of the six tribal
  languages has a native TTS voice. It helps pre-literate learners but is not
  correct native prosody. A recorded audio pack from native speakers is the right
  next step.

## Project layout

```
src/
  app/
    page.tsx                  landing
    login/ signup/            auth
    (app)/                    signed-in shell
      dashboard/              role-aware: teacher | admin | learner
      translate/              live translator
      lessons/[id]/           reader + quiz
      classroom/              roster, filters, CSV export
      studio/                 lesson generator
      corpus/                 coverage + correction queue
      settings/
    api/translate/            MT endpoint with lexicon fallback
  lib/
    translate/                lexicon + engine
    demo/                     lessons + Mockaroo data views
    supabase/                 browser & server clients
    auth.ts                   unified session (Supabase or demo)
    pedagogy.ts               lesson & quiz generation
  components/
  proxy.ts                    route protection + Supabase session refresh
data/                         generated test data + Mockaroo schemas
supabase/                     schema.sql + seed.sql
scripts/generate-data.mjs     test-data pipeline
```

## Roadmap

1. Native-speaker validation sprints per language; ship the recorded audio pack.
2. Swap the lexicon for Bhashini as primary, keeping it as the offline tier.
3. Ol Chiki keyboard input for Santali.
4. Android WebView build for the low-end phones teachers actually carry.
5. Push the corrections queue into a moderated public corpus other tools can use.
