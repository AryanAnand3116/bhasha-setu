import Link from "next/link";
import {
  Languages, BookOpen, BarChart3, WifiOff, Volume2, Users,
  ArrowRight, GraduationCap, ShieldCheck,
} from "lucide-react";
import { Badge, Button, Card } from "@/components/ui";
import { LANGUAGES, VERNACULARS } from "@/lib/languages";
import { stateRollup } from "@/lib/demo/data";
import { corpusTotals } from "@/lib/translate/engine";

const FEATURES = [
  {
    icon: Languages,
    title: "Real-time classroom translation",
    body:
      "Hindi or English in, the child's mother tongue out — with a per-sentence confidence score and an auto-built glossary. Falls back to an on-device lexicon when the network drops.",
  },
  {
    icon: BookOpen,
    title: "Mother-tongue-first lesson pack",
    body:
      "Grade 1–5 lessons authored in Santali, Ho, Mundari, Kurukh, Khortha and Nagpuri, each paired line-by-line with the Hindi bridge text NEP 2020 asks for.",
  },
  {
    icon: Volume2,
    title: "Read-aloud for pre-literate learners",
    body:
      "Every passage, vocabulary card and quiz question can be spoken aloud, so a child who cannot yet decode script is not shut out of the lesson.",
  },
  {
    icon: BarChart3,
    title: "The comprehension gap, measured",
    body:
      "Teachers see mother-tongue comprehension and Hindi readiness side by side per child, so the transition to the state language is evidence-led, not guessed.",
  },
  {
    icon: WifiOff,
    title: "Offline-first by design",
    body:
      "The lexicon, the lesson pack and the quiz engine all run in the browser. Progress queues locally and syncs when a signal returns.",
  },
  {
    icon: Users,
    title: "Teachers grow the corpus",
    body:
      "Any translation can be corrected in place. Corrections enter a review queue, so the system gets better in the exact languages it is weakest in.",
  },
];

export default function Landing() {
  const roll = stateRollup();
  const corpus = corpusTotals();

  return (
    <div className="min-h-dvh">
      {/* nav */}
      <header className="sticky top-0 z-40 border-b bg-[var(--bg)]/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link href="/" className="flex items-center gap-2.5 font-semibold">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--brand)] text-white">
              <Languages size={18} />
            </span>
            <span className="tracking-tight">
              Bhasha Setu
              <span className="ml-2 hidden text-xs font-normal text-[var(--muted)] sm:inline">भाषा सेतु</span>
            </span>
          </Link>
          <nav className="flex items-center gap-2">
            <Link href="/translate" className="hidden sm:block">
              <Button variant="ghost" size="sm">Try the translator</Button>
            </Link>
            <Link href="/login">
              <Button size="sm">Sign in <ArrowRight size={15} /></Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* hero */}
      <section className="mx-auto max-w-6xl px-5 pt-14 pb-10 sm:pt-20">
        <div className="fade-up">
          <Badge tone="brand">SIH26042 · Smart Education · Government of Jharkhand</Badge>
          <h1 className="mt-5 max-w-3xl text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">
            A child should not have to learn a second language{" "}
            <span className="text-[var(--brand)]">before they can learn anything else.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-[var(--muted)]">
            In Jharkhand&apos;s primary classrooms, teaching happens in Hindi while roughly a third of
            children think in Santali, Ho, Mundari, Kurukh, Khortha or Nagpuri. Bhasha Setu gives the
            teacher live translation, gives the child lessons in the language they already speak, and
            gives the block office the data to see where the gap actually is.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/login">
              <Button size="lg">Open the demo <ArrowRight size={17} /></Button>
            </Link>
            <Link href="/translate">
              <Button size="lg" variant="secondary">
                <Languages size={17} /> Live translator
              </Button>
            </Link>
          </div>
        </div>

        {/* stat strip */}
        <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { k: `${VERNACULARS.length}`, v: "mother tongues supported" },
            { k: `${corpus.total}`, v: `corpus entries — ${corpus.words} words, ${corpus.phrases} phrases` },
            { k: `${roll.avgGap} pts`, v: "average mother-tongue → Hindi gap" },
            { k: `${roll.offlineSchools}/${roll.totalSchools}`, v: "schools without reliable internet" },
          ].map((s) => (
            <Card key={s.v} className="p-4">
              <p className="text-2xl font-semibold tracking-tight text-[var(--brand)]">{s.k}</p>
              <p className="mt-1 text-[13px] leading-snug text-[var(--muted)]">{s.v}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* languages */}
      <section className="mx-auto max-w-6xl px-5 py-8">
        <h2 className="text-sm font-medium text-[var(--muted)]">Languages in the system</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {LANGUAGES.map((l) => (
            <span
              key={l.code}
              className="inline-flex items-center gap-2 rounded-xl border bg-[var(--surface)] px-3 py-2 text-sm"
            >
              <span className="h-2 w-2 rounded-full" style={{ background: l.color }} />
              <span className="font-medium">{l.name}</span>
              <span className="indic text-[var(--muted)]">{l.native}</span>
              {l.vernacular ? <span className="text-[11px] text-[var(--muted)]">· {l.family}</span> : null}
            </span>
          ))}
        </div>
      </section>

      {/* features */}
      <section className="mx-auto max-w-6xl px-5 py-12">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <Card key={f.title} className="p-5">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand)]">
                <f.icon size={19} />
              </div>
              <h3 className="mt-4 font-semibold tracking-tight">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{f.body}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* how it works */}
      <section className="mx-auto max-w-6xl px-5 py-12">
        <h2 className="text-2xl font-semibold tracking-tight">How a class actually runs</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            {
              n: "1",
              t: "Teacher opens the lesson",
              b: "The passage appears in the class's dominant mother tongue with the Hindi line directly beneath it. Tap any line to hear it read aloud.",
            },
            {
              n: "2",
              t: "Anything unclear gets translated live",
              b: "The teacher types or speaks a sentence in Hindi; it comes back in the child's language with a glossary of the words it used and how confident it is.",
            },
            {
              n: "3",
              t: "The quiz records comprehension, not recall",
              b: "Each attempt updates the child's mother-tongue and Hindi-readiness scores, which roll up to the class, the school and the block.",
            },
          ].map((s) => (
            <Card key={s.n} className="p-5">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-[var(--accent-soft)] font-semibold text-[var(--accent)]">
                {s.n}
              </span>
              <h3 className="mt-4 font-semibold">{s.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{s.b}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* honesty panel */}
      <section className="mx-auto max-w-6xl px-5 py-12">
        <Card className="p-6">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 shrink-0 text-[var(--accent)]" size={20} />
            <div>
              <h3 className="font-semibold tracking-tight">What is real, and what is seeded</h3>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--muted)]">
                <li>
                  <strong className="text-[var(--text)]">Real:</strong> the translation engine, the
                  phrase and word matcher, confidence scoring, the lesson and quiz engine, offline
                  behaviour, auth, and every analytic on the dashboards.
                </li>
                <li>
                  <strong className="text-[var(--text)]">Seeded:</strong> the 240 learners, 20 teachers
                  and 14 schools are Mockaroo-generated test data with Jharkhand-accurate districts and
                  language distributions — no real child&apos;s record is in this build.
                </li>
                <li>
                  <strong className="text-[var(--text)]">Uneven, and shown as such:</strong> the corpus
                  covers Khortha, Nagpuri, Bengali and Odia well, Santali and Ho partially, and Kurukh
                  barely. Every entry is tagged verified, needs-review, or missing per language, and the
                  Corpus page publishes the gaps rather than hiding them. A word with no attested form
                  is passed through untranslated — the tool will not invent vocabulary in an endangered
                  language. Production translation is meant to run on Bhashini / IndicTrans2; the adapter
                  is wired and falls back to this engine.
                </li>
              </ul>
            </div>
          </div>
        </Card>
      </section>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-8 text-sm text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2">
            <GraduationCap size={16} /> Bhasha Setu · built for Smart India Hackathon, problem SIH26042
          </p>
          <p>Aligned to NEP 2020 §4.11 and NIPUN Bharat foundational literacy goals.</p>
        </div>
      </footer>
    </div>
  );
}
