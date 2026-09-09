import Link from "next/link";
import {
  AlertTriangle, BookOpen, GraduationCap, Languages, School,
  TrendingDown, Users,
} from "lucide-react";
import { PageHeader } from "@/components/app/shell";
import { Badge, Button, Card, CardHeader, Empty, Meter, Stat } from "@/components/ui";
import {
  EngagementChart, GradeGapChart, LanguageMixChart, SubjectRadar,
} from "@/components/app/charts";
import { getSession } from "@/lib/auth";
import { langName } from "@/lib/languages";
import {
  atRisk, gradeBreakdown, languageMix, lessonPopularity, progressForStudent,
  schoolById, stateRollup, students, studentsForSchool, subjectMastery,
  weeklyEngagement,
} from "@/lib/demo/data";
import { LESSON_MAP, LESSONS } from "@/lib/demo/lessons";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) return null; // middleware redirects; this satisfies the type

  if (session.role === "student") return <StudentDashboard session={session} />;
  if (session.role === "admin") return <AdminDashboard />;
  return <TeacherDashboard schoolId={session.schoolId} name={session.name} />;
}

/* ── teacher ──────────────────────────────────────────────────────────── */

function TeacherDashboard({ schoolId, name }: { schoolId: string; name: string }) {
  const school = schoolById(schoolId);
  const roster = studentsForSchool(schoolId);
  const risks = atRisk(roster).slice(0, 5);
  const grades = gradeBreakdown(roster);
  const mix = languageMix(roster);
  const weeks = weeklyEngagement(roster);
  const subjects = subjectMastery(roster);

  const avgGap = roster.length
    ? Math.round(roster.reduce((t, s) => t + (s.comprehension_score - s.hindi_readiness), 0) / roster.length)
    : 0;
  const avgAttendance = roster.length
    ? Math.round(roster.reduce((t, s) => t + s.attendance_pct, 0) / roster.length)
    : 0;

  return (
    <>
      <PageHeader
        title={`Johar, ${name.split(" ")[0]}`}
        subtitle={school ? `${school.name} · ${school.block}, ${school.district}` : undefined}
        actions={
          <>
            <Link href="/translate"><Button variant="secondary" size="sm"><Languages size={15} /> Translate</Button></Link>
            <Link href="/classroom"><Button size="sm"><Users size={15} /> My class</Button></Link>
          </>
        }
      />

      <div className="space-y-5 px-5 py-6 sm:px-8">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label="Learners in this school" value={roster.length} icon={<Users size={18} />} tone="brand" />
          <Stat
            label="Mother tongue → Hindi gap"
            value={`${avgGap} pts`}
            sub="average across all grades"
            icon={<TrendingDown size={18} />}
            tone={avgGap > 25 ? "bad" : avgGap > 15 ? "warn" : "good"}
          />
          <Stat label="Average attendance" value={`${avgAttendance}%`} icon={<School size={18} />} tone={avgAttendance >= 80 ? "good" : "warn"} />
          <Stat
            label="Needs attention"
            value={atRisk(roster).length}
            sub="language gap or attendance"
            icon={<AlertTriangle size={18} />}
            tone={risks.length ? "warn" : "good"}
          />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader
              title="The gap, by grade"
              subtitle="What children understand in their own language, versus in Hindi"
            />
            <div className="p-4"><GradeGapChart data={grades} /></div>
          </Card>

          <Card>
            <CardHeader title="Mother tongues in this school" subtitle="Who is actually in the room" />
            <div className="p-4"><LanguageMixChart data={mix} /></div>
          </Card>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
          <Card>
            <CardHeader title="Engagement, last 8 weeks" subtitle="Lessons completed and average quiz score" />
            <div className="p-4"><EngagementChart data={weeks} /></div>
          </Card>
          <Card>
            <CardHeader title="Subject mastery" subtitle="Average quiz score by subject" />
            <div className="p-4">
              {subjects.length ? <SubjectRadar data={subjects} /> : <Empty title="No attempts yet" />}
            </div>
          </Card>
        </div>

        <Card>
          <CardHeader
            title="Children to check on this week"
            subtitle="Ranked by how far their Hindi readiness trails their comprehension"
            icon={<AlertTriangle size={18} />}
            right={<Link href="/classroom"><Button variant="ghost" size="sm">Full roster</Button></Link>}
          />
          {risks.length === 0 ? (
            <Empty title="Nobody is flagged" body="Every child is within range on both language and attendance." />
          ) : (
            <ul className="divide-y">
              {risks.map(({ student, reasons }) => (
                <li key={student.id} className="flex flex-wrap items-center gap-4 px-5 py-3">
                  <div className="min-w-[180px] flex-1">
                    <p className="font-medium">{student.full_name}</p>
                    <p className="text-[13px] text-[var(--muted)]">
                      Grade {student.grade} · {langName(student.mother_tongue)}
                    </p>
                  </div>
                  <div className="w-full max-w-[220px]">
                    <div className="mb-1 flex justify-between text-xs text-[var(--muted)]">
                      <span>Mother tongue {student.comprehension_score}%</span>
                      <span>Hindi {student.hindi_readiness}%</span>
                    </div>
                    <Meter value={student.hindi_readiness} tone="warn" label="Hindi readiness" />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {reasons.map((r) => <Badge key={r} tone="warn">{r}</Badge>)}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}

/* ── block education officer ──────────────────────────────────────────── */

function AdminDashboard() {
  const roll = stateRollup();
  const grades = gradeBreakdown(students);
  const mix = languageMix(students);
  const popular = lessonPopularity().slice(0, 6);

  return (
    <>
      <PageHeader
        title="District rollup"
        subtitle="All schools in the pilot, aggregated. Seeded from Mockaroo test data — no real learner records."
        actions={<Badge tone="brand">14 schools · {roll.totalStudents} learners</Badge>}
      />

      <div className="space-y-5 px-5 py-6 sm:px-8">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label="Learners" value={roll.totalStudents} icon={<GraduationCap size={18} />} tone="brand" />
          <Stat label="Teachers" value={roll.totalTeachers} sub={`${roll.trainedTeachers} trained in mother-tongue pedagogy`} icon={<Users size={18} />} />
          <Stat label="Average language gap" value={`${roll.avgGap} pts`} icon={<TrendingDown size={18} />} tone={roll.avgGap > 20 ? "bad" : "warn"} />
          <Stat label="Schools without reliable internet" value={`${roll.offlineSchools}/${roll.totalSchools}`} sub="offline mode is not optional here" icon={<School size={18} />} tone="warn" />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader title="District-wide gap by grade" />
            <div className="p-4"><GradeGapChart data={grades} /></div>
          </Card>
          <Card>
            <CardHeader title="Mother tongues across the district" />
            <div className="p-4"><LanguageMixChart data={mix} /></div>
          </Card>
        </div>

        <Card>
          <CardHeader title="Most-used lessons" subtitle="Attempts and average score across all schools" icon={<BookOpen size={18} />} />
          <ul className="divide-y">
            {popular.map(({ lesson, attempts, avgScore }) => (
              <li key={lesson.id} className="flex items-center gap-4 px-5 py-3">
                <span className="text-2xl" aria-hidden>{lesson.emoji}</span>
                <div className="min-w-0 flex-1">
                  <Link href={`/lessons/${lesson.id}`} className="font-medium hover:text-[var(--brand)]">
                    {lesson.title}
                  </Link>
                  <p className="text-[13px] text-[var(--muted)]">
                    Grade {lesson.grade} · {langName(lesson.language)} · {attempts} attempts
                  </p>
                </div>
                <div className="w-32">
                  <Meter value={avgScore} tone={avgScore >= 70 ? "good" : "warn"} label="Average score" />
                  <p className="mt-1 text-right text-xs tabular-nums text-[var(--muted)]">{avgScore}%</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}

/* ── learner ──────────────────────────────────────────────────────────── */

function StudentDashboard({
  session,
}: {
  session: { id: string; name: string; grade: number | null; motherTongue: string };
}) {
  const rows = progressForStudent(session.id);
  const done = new Set(rows.map((r) => r.lesson_id));
  const mine = LESSONS.filter((l) => !session.grade || Math.abs(l.grade - session.grade) <= 1);
  const next = mine.filter((l) => !done.has(l.id)).slice(0, 3);
  const avg = rows.length ? Math.round(rows.reduce((t, r) => t + r.score, 0) / rows.length) : 0;

  return (
    <>
      <PageHeader
        title={`Johar, ${session.name.split(" ")[0]}!`}
        subtitle={`Grade ${session.grade ?? "—"} · learning in ${langName(session.motherTongue)}`}
      />
      <div className="space-y-5 px-5 py-6 sm:px-8">
        <div className="grid gap-4 sm:grid-cols-3">
          <Stat label="Lessons finished" value={rows.length} icon={<BookOpen size={18} />} tone="brand" />
          <Stat label="Average score" value={`${avg}%`} icon={<GraduationCap size={18} />} tone={avg >= 70 ? "good" : "warn"} />
          <Stat label="Minutes learned" value={rows.reduce((t, r) => t + r.time_spent_min, 0)} icon={<Users size={18} />} />
        </div>

        <Card>
          <CardHeader title="Next for you" subtitle="Picked for your grade and mother tongue" />
          {next.length === 0 ? (
            <Empty title="You have finished everything for your grade" body="Ask your teacher to open the next grade's pack." />
          ) : (
            <ul className="divide-y">
              {next.map((l) => (
                <li key={l.id}>
                  <Link href={`/lessons/${l.id}`} className="flex items-center gap-4 px-5 py-4 hover:bg-[var(--surface-2)]">
                    <span className="text-3xl" aria-hidden>{l.emoji}</span>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{l.title}</p>
                      <p className="indic text-[13px] text-[var(--muted)]">{l.title_hi}</p>
                    </div>
                    <Badge>{l.duration_min} min</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader title="What you have done" />
          {rows.length === 0 ? (
            <Empty title="Nothing yet" body="Open a lesson to get started." />
          ) : (
            <ul className="divide-y">
              {rows.slice(0, 8).map((r) => {
                const l = LESSON_MAP[r.lesson_id];
                if (!l) return null;
                return (
                  <li key={r.id} className="flex items-center gap-4 px-5 py-3">
                    <span className="text-2xl" aria-hidden>{l.emoji}</span>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{l.title}</p>
                      <p className="text-[13px] text-[var(--muted)]">
                        {new Date(r.completed_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })} · {r.time_spent_min} min
                      </p>
                    </div>
                    <Badge tone={r.score >= 70 ? "good" : "warn"}>{r.score}%</Badge>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
