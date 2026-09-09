"use client";

import { useMemo, useState } from "react";
import { ArrowUpDown, Download, Phone, Search } from "lucide-react";
import { Badge, Button, Card, Empty, Input, Meter, Select, cn } from "@/components/ui";
import type { Student } from "@/lib/types";
import { LANG_MAP, langName } from "@/lib/languages";

type SortKey = "name" | "grade" | "gap" | "attendance";

export function Roster({ students }: { students: Student[] }) {
  const [q, setQ] = useState("");
  const [grade, setGrade] = useState("all");
  const [lang, setLang] = useState("all");
  const [sort, setSort] = useState<SortKey>("gap");

  const langs = useMemo(
    () => [...new Set(students.map((s) => s.mother_tongue))],
    [students]
  );

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const out = students.filter((s) => {
      if (grade !== "all" && String(s.grade) !== grade) return false;
      if (lang !== "all" && s.mother_tongue !== lang) return false;
      if (needle && !s.full_name.toLowerCase().includes(needle)) return false;
      return true;
    });
    const gap = (s: Student) => s.comprehension_score - s.hindi_readiness;
    out.sort((a, b) => {
      switch (sort) {
        case "name": return a.full_name.localeCompare(b.full_name);
        case "grade": return a.grade - b.grade || a.full_name.localeCompare(b.full_name);
        case "attendance": return a.attendance_pct - b.attendance_pct;
        default: return gap(b) - gap(a);
      }
    });
    return out;
  }, [students, q, grade, lang, sort]);

  const exportCsv = () => {
    const head = ["name", "grade", "mother_tongue", "attendance_pct", "comprehension_score", "hindi_readiness", "gap", "lessons_completed", "guardian_phone"];
    const body = rows.map((s) =>
      [
        s.full_name, s.grade, langName(s.mother_tongue), s.attendance_pct,
        s.comprehension_score, s.hindi_readiness, s.comprehension_score - s.hindi_readiness,
        s.lessons_completed, s.guardian_phone,
      ].join(",")
    );
    const blob = new Blob([[head.join(","), ...body].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bhasha-setu-roster.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-end gap-3 p-4">
        <div className="relative min-w-[200px] flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search learners…" className="pl-9" aria-label="Search learners" />
        </div>
        <div className="w-32">
          <Select value={grade} onChange={(e) => setGrade(e.target.value)} aria-label="Grade">
            <option value="all">All grades</option>
            {[1, 2, 3, 4, 5].map((g) => <option key={g} value={g}>Grade {g}</option>)}
          </Select>
        </div>
        <div className="w-40">
          <Select value={lang} onChange={(e) => setLang(e.target.value)} aria-label="Mother tongue">
            <option value="all">All languages</option>
            {langs.map((c) => <option key={c} value={c}>{LANG_MAP[c]?.name}</option>)}
          </Select>
        </div>
        <div className="w-44">
          <Select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} aria-label="Sort by">
            <option value="gap">Sort: largest gap</option>
            <option value="attendance">Sort: lowest attendance</option>
            <option value="name">Sort: name</option>
            <option value="grade">Sort: grade</option>
          </Select>
        </div>
        <Button variant="secondary" onClick={exportCsv}>
          <Download size={15} /> CSV
        </Button>
      </Card>

      <Card>
        {rows.length === 0 ? (
          <Empty title="No learners match those filters" icon={<ArrowUpDown size={20} />} />
        ) : (
          <div className="overflow-x-auto scroll-slim">
            <table className="w-full min-w-[820px] text-sm">
              <thead>
                <tr className="border-b text-left text-[13px] text-[var(--muted)]">
                  <th className="px-5 py-3 font-medium">Learner</th>
                  <th className="px-3 py-3 font-medium">Grade</th>
                  <th className="px-3 py-3 font-medium">Mother tongue</th>
                  <th className="px-3 py-3 font-medium">Comprehension vs Hindi</th>
                  <th className="px-3 py-3 font-medium">Attendance</th>
                  <th className="px-3 py-3 font-medium">Lessons</th>
                  <th className="px-5 py-3 font-medium">Guardian</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {rows.slice(0, 120).map((s) => {
                  const gap = s.comprehension_score - s.hindi_readiness;
                  return (
                    <tr key={s.id} className="hover:bg-[var(--surface-2)]">
                      <td className="px-5 py-3">
                        <p className="font-medium">{s.full_name}</p>
                        <p className="text-xs text-[var(--muted)]">{s.id}</p>
                      </td>
                      <td className="px-3 py-3 tabular-nums">{s.grade}</td>
                      <td className="px-3 py-3">
                        <span
                          className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs"
                          style={{ background: `${LANG_MAP[s.mother_tongue]?.color}1a`, color: LANG_MAP[s.mother_tongue]?.color }}
                        >
                          {langName(s.mother_tongue)}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <div className="w-44">
                          <div className="mb-1 flex justify-between text-xs tabular-nums text-[var(--muted)]">
                            <span>{s.comprehension_score}%</span>
                            <span className={cn(gap >= 30 && "text-[var(--danger)]")}>−{gap}</span>
                            <span>{s.hindi_readiness}%</span>
                          </div>
                          <Meter value={s.hindi_readiness} tone={gap >= 30 ? "bad" : gap >= 18 ? "warn" : "good"} label={`${s.full_name} Hindi readiness`} />
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <Badge tone={s.attendance_pct >= 80 ? "good" : s.attendance_pct >= 65 ? "warn" : "bad"}>
                          {s.attendance_pct}%
                        </Badge>
                      </td>
                      <td className="px-3 py-3 tabular-nums">{s.lessons_completed}</td>
                      <td className="px-5 py-3">
                        <a href={`tel:${s.guardian_phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-1.5 text-[var(--muted)] hover:text-[var(--brand)]">
                          <Phone size={13} /> {s.guardian_phone}
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {rows.length > 120 ? (
              <p className="border-t px-5 py-3 text-[13px] text-[var(--muted)]">
                Showing the first 120 of {rows.length}. Narrow the filters or export the CSV for the full list.
              </p>
            ) : null}
          </div>
        )}
      </Card>
    </div>
  );
}
