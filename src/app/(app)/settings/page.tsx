import { redirect } from "next/navigation";
import { Database, ShieldCheck, User } from "lucide-react";
import { PageHeader } from "@/components/app/shell";
import { SettingsPanel } from "@/components/app/settings-panel";
import { Badge, Card, CardHeader } from "@/components/ui";
import { getSession } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { schoolById } from "@/lib/demo/data";
import { langName, langNative } from "@/lib/languages";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const school = schoolById(session.schoolId);

  const rows = [
    ["Name", session.name],
    ["Email", session.email],
    ["Role", session.role[0].toUpperCase() + session.role.slice(1)],
    ["Mother tongue", `${langName(session.motherTongue)} — ${langNative(session.motherTongue)}`],
    ["School", school ? `${school.name}, ${school.district}` : "—"],
    ...(session.grade ? [["Grade", String(session.grade)]] : []),
  ];

  return (
    <>
      <PageHeader title="Settings" subtitle="Your profile, appearance and offline queue." />
      <div className="grid gap-5 px-5 py-6 sm:px-8 lg:grid-cols-2">
        <div className="space-y-5">
          <Card>
            <CardHeader
              title="Profile"
              icon={<User size={18} />}
              right={
                <Badge tone={session.mode === "supabase" ? "good" : "warn"}>
                  {session.mode === "supabase" ? "Supabase session" : "demo session"}
                </Badge>
              }
            />
            <dl className="divide-y">
              {rows.map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-4 px-5 py-3">
                  <dt className="text-[13px] text-[var(--muted)]">{k}</dt>
                  <dd className="indic text-right text-sm font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <Card>
            <CardHeader title="Backend" icon={<Database size={18} />} />
            <div className="space-y-3 p-5 text-sm leading-relaxed text-[var(--muted)]">
              <p className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${isSupabaseConfigured ? "bg-[var(--accent)]" : "bg-[var(--warn)]"}`} />
                {isSupabaseConfigured
                  ? "Supabase is configured — auth, profiles and progress persist to Postgres with row-level security."
                  : "Supabase is not configured on this deployment. Auth falls back to demo personas and progress is kept in the browser."}
              </p>
              <p className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${process.env.TRANSLATE_API_URL ? "bg-[var(--accent)]" : "bg-[var(--warn)]"}`} />
                {process.env.TRANSLATE_API_URL
                  ? "Neural MT endpoint configured — the offline lexicon is the fallback."
                  : "No neural MT endpoint set — translation runs entirely on the on-device lexicon."}
              </p>
            </div>
          </Card>

          <Card>
            <CardHeader title="Data provenance" icon={<ShieldCheck size={18} />} />
            <p className="p-5 text-sm leading-relaxed text-[var(--muted)]">
              All 240 learners, 20 teachers and 14 schools in this build are Mockaroo-generated
              test records, shaped to Jharkhand&apos;s real districts and language distribution.
              No child&apos;s actual data is present. The generator and its Mockaroo field schemas
              live in <code className="font-mono text-xs">scripts/generate-data.mjs</code> and{" "}
              <code className="font-mono text-xs">data/mockaroo/</code>.
            </p>
          </Card>
        </div>

        <SettingsPanel />
      </div>
    </>
  );
}
