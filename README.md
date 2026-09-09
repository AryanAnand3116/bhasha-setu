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
| **Live translate** | Hindi/English → six tribal mother tongues, with per-sentence confidence, word-level provenance (which words the engine actually knew), an auto-built glossary for the blackboard, dictation, read-aloud, and a full-screen classroom display. |
| **Lesson library** | 12 lessons across Grades 1–5, authored mother-tongue-first with the Hindi bridge text under every line, illustrated word cards, read-aloud, and a scored comprehension quiz. |
| **Content studio** | Paste any textbook paragraph → get a mother-tongue adaptation, extracted vocabulary cards, and auto-generated MCQs whose distractors come from the same word category. Printable for classes with no devices. |
| **Teacher dashboard** | Mother-tongue comprehension vs Hindi readiness per grade, language mix of the actual room, 8-week engagement, subject mastery, and a ranked "check on these children this week" list. |
| **Block officer view** | The same picture rolled up across all 14 pilot schools. |
| **Corpus review** | Per-language coverage, the seed dictionary with a verified/needs-review/missing status on every entry, and the queue of teacher-submitted corrections. |
| **Offline** | Lexicon, lessons and quiz engine all run in the browser. A service worker caches the shell; attempts and corrections queue in local storage and sync when a signal returns. |

## Stack

- **Next.js 16** (App Router, React 19, Server Components, Server Actions) + **TypeScript**
- **Tailwind CSS v4** with a token-based light/dark design system
- **Supabase** — email/password auth, Postgres, row-level security
- **Recharts** for the analytics
- **Mockaroo** for test data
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
npm run data:gen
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

## Honest notes on the translation engine

This matters more than a demo score, so it is stated in the product UI too.

- `src/lib/translate/lexicon.ts` is a **curated seed corpus** of ~135 primary-classroom words
  and phrases, not a finished dictionary. Every entry carries a `verified` flag; unverified
  entries render with a "needs review" badge everywhere they appear.
- Coverage is uneven and shown as such: Santali/Ho/Mundari/Khortha/Nagpuri ~99–100%,
  **Kurukh ~26%**. Words with no attested form pass through untranslated and the sentence
  confidence drops accordingly — the tool says "I don't know this" rather than inventing.
- Teachers can correct any translation in place; corrections enter the review queue in
  `/corpus`. That loop is the intended path to real coverage.
- `remoteTranslate()` in `src/lib/translate/engine.ts` is the production adapter for
  **Bhashini / IndicTrans2**. Set `TRANSLATE_API_URL` and the API route prefers it, falling back
  to the local lexicon on timeout or error.
- Read-aloud uses the closest available Indic browser voice; none of the six languages has a
  native TTS voice. It genuinely helps pre-literate learners, but it is not correct native
  prosody. A recorded audio pack from native speakers is the right next step.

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
