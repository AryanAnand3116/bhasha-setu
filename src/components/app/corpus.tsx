"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCheck, CloudUpload, Inbox, Search, Trash2, TrendingUp } from "lucide-react";
import { Badge, Button, Card, CardHeader, Empty, Input, Meter, Select } from "@/components/ui";
import { VERNACULARS, LANG_MAP } from "@/lib/languages";
import { LEXICON, TARGET_CODES, statusOf, type VernCode } from "@/lib/translate/lexicon";
import { corpusStats } from "@/lib/translate/engine";
import { getCorrections, removeCorrection, type Correction } from "@/lib/corpus-store";

export interface Demand {
  code: string;
  requests: number;
  avgConfidence: number;
  unmetShare: number;
}

export function Corpus({ canReview, demand = [] }: { canReview: boolean; demand?: Demand[] }) {
  const [lang, setLang] = useState<VernCode>("sat");
  const [q, setQ] = useState("");
  const [corrections, setCorrections] = useState<Correction[]>([]);

  useEffect(() => {
    const load = () => setCorrections(getCorrections());
    load();
    window.addEventListener("bs:store", load);
    return () => window.removeEventListener("bs:store", load);
  }, []);

  const entries = useMemo(() => {
    const n = q.trim().toLowerCase();
    return LEXICON.filter((e) => {
      if (!n) return true;
      return (
        e.en.toLowerCase().includes(n) ||
        e.hi.includes(q.trim()) ||
        (e.t[lang] ?? "").toLowerCase().includes(n)
      );
    });
  }, [q, lang]);

  const missing = entries.filter((e) => !e.t[lang]).length;

  return (
    <div className="space-y-5">
      {/* coverage per language */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {VERNACULARS.filter((v) => (TARGET_CODES as string[]).includes(v.code)).map((v) => {
          const s = corpusStats(v.code as VernCode);
          return (
            <Card key={v.code} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-medium">{v.name}</p>
                  <p className="indic text-[13px] text-[var(--muted)]">{v.native} · {v.family}</p>
                </div>
                <Badge tone={s.coverage > 0.9 ? "good" : s.coverage > 0.5 ? "warn" : "bad"}>
                  {Math.round(s.coverage * 100)}%
                </Badge>
              </div>
              <Meter className="mt-3" value={s.coverage * 100} tone={s.coverage > 0.9 ? "good" : s.coverage > 0.5 ? "warn" : "bad"} label={`${v.name} coverage`} />
              <p className="mt-2 text-xs text-[var(--muted)]">
                {s.covered}/{s.total} entries · {s.verified} native-speaker verified
              </p>
            </Card>
          );
        })}
      </div>

      {/* where the corpus is failing real requests */}
      {demand.length ? (
        <Card>
          <CardHeader
            title="Unmet demand"
            subtitle="What teachers asked for, versus what the corpus could answer — this is the funding case for native-speaker validation"
            icon={<TrendingUp size={18} />}
          />
          <div className="overflow-x-auto scroll-slim">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b text-left text-[13px] text-[var(--muted)]">
                  <th className="px-5 py-2.5 font-medium">Language</th>
                  <th className="px-3 py-2.5 font-medium">Requests</th>
                  <th className="px-3 py-2.5 font-medium">Mean confidence</th>
                  <th className="px-5 py-2.5 font-medium">Requests it could not answer</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {demand.map((d) => (
                  <tr key={d.code} className="hover:bg-[var(--surface-2)]">
                    <td className="px-5 py-2.5 font-medium">{LANG_MAP[d.code]?.name ?? d.code}</td>
                    <td className="px-3 py-2.5 tabular-nums">{d.requests}</td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <Meter
                          className="w-24"
                          value={d.avgConfidence * 100}
                          tone={d.avgConfidence > 0.8 ? "good" : d.avgConfidence > 0.5 ? "warn" : "bad"}
                          label={`${d.code} mean confidence`}
                        />
                        <span className="tabular-nums text-[var(--muted)]">
                          {Math.round(d.avgConfidence * 100)}%
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-2.5">
                      <Badge tone={d.unmetShare > 0.4 ? "bad" : d.unmetShare > 0.15 ? "warn" : "good"}>
                        {Math.round(d.unmetShare * 100)}%
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : null}

      {/* pending corrections */}
      <Card>
        <CardHeader
          title="Correction queue"
          subtitle="Teacher-submitted fixes waiting to sync and be reviewed"
          icon={<Inbox size={18} />}
          right={
            corrections.length ? (
              <Badge tone="warn"><CloudUpload size={11} /> {corrections.length} queued locally</Badge>
            ) : null
          }
        />
        {corrections.length === 0 ? (
          <Empty
            title="Nothing queued"
            body="When a teacher corrects a translation in the Live translate screen, it lands here and syncs to the review board when a connection returns."
          />
        ) : (
          <ul className="divide-y">
            {corrections.map((c) => (
              <li key={c.at} className="flex flex-wrap items-start gap-4 px-5 py-4">
                <div className="min-w-[200px] flex-1">
                  <p className="indic text-sm">{c.source}</p>
                  <p className="mt-0.5 text-xs text-[var(--muted)]">
                    {LANG_MAP[c.from]?.name} → {LANG_MAP[c.to]?.name} ·{" "}
                    {new Date(c.at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
                <div className="min-w-[180px] flex-1">
                  <p className="indic text-sm text-[var(--danger)] line-through decoration-1">{c.machine || "—"}</p>
                  <p className="indic text-sm font-medium text-[var(--accent)]">{c.suggestion}</p>
                </div>
                <div className="flex gap-2">
                  {canReview ? (
                    <Button size="sm" variant="secondary" onClick={() => removeCorrection(c.at)}>
                      <CheckCheck size={14} /> Accept
                    </Button>
                  ) : null}
                  <Button size="sm" variant="ghost" onClick={() => removeCorrection(c.at)} aria-label="Discard">
                    <Trash2 size={14} />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {/* dictionary */}
      <Card>
        <CardHeader
          title="Seed dictionary"
          subtitle={`${LEXICON.length} classroom entries · ${missing} with no ${LANG_MAP[lang]?.name} form yet`}
          right={
            <div className="flex gap-2">
              <div className="relative w-44">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
                <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="h-9 pl-8" aria-label="Search dictionary" />
              </div>
              <div className="w-36">
                <Select value={lang} onChange={(e) => setLang(e.target.value as VernCode)} className="h-9" aria-label="Language">
                  {VERNACULARS.filter((v) => (TARGET_CODES as string[]).includes(v.code)).map((v) => (
                    <option key={v.code} value={v.code}>{v.name}</option>
                  ))}
                </Select>
              </div>
            </div>
          }
        />
        <div className="max-h-[520px] overflow-y-auto scroll-slim">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-[var(--surface)]">
              <tr className="border-b text-left text-[13px] text-[var(--muted)]">
                <th className="px-5 py-2.5 font-medium">English</th>
                <th className="px-3 py-2.5 font-medium">हिन्दी</th>
                <th className="px-3 py-2.5 font-medium">{LANG_MAP[lang]?.name}</th>
                <th className="px-3 py-2.5 font-medium">Category</th>
                <th className="px-5 py-2.5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {entries.map((e) => (
                <tr key={e.en} className="hover:bg-[var(--surface-2)]">
                  <td className="px-5 py-2.5">{e.en}</td>
                  <td className="indic px-3 py-2.5">{e.hi}</td>
                  <td className="indic px-3 py-2.5 font-medium">
                    {e.t[lang] ?? <span className="text-[var(--muted)]">—</span>}
                  </td>
                  <td className="px-3 py-2.5 text-[var(--muted)]">{e.cat}</td>
                  <td className="px-5 py-2.5">
                    {statusOf(e, lang) === "missing" ? (
                      <Badge tone="bad">missing</Badge>
                    ) : statusOf(e, lang) === "verified" ? (
                      <Badge tone="good">verified</Badge>
                    ) : (
                      <Badge tone="warn">needs review</Badge>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="border-t px-5 py-3 text-xs leading-relaxed text-[var(--muted)]">
          &ldquo;Needs review&rdquo; means the entry is in the seed corpus but has not been confirmed by a
          native speaker. It is shown to teachers with the same label, so nobody mistakes a
          machine guess for settled vocabulary. Verifying these is the single highest-value
          contribution a Santali, Ho, Mundari, Kurukh, Khortha or Nagpuri speaker can make to this project.
        </p>
      </Card>
    </div>
  );
}
