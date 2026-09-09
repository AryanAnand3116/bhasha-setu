"use client";

import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart,
  PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer, Tooltip,
  XAxis, YAxis,
} from "recharts";
import { LANG_MAP, langColor, langName } from "@/lib/languages";

const AXIS = { fontSize: 12, fill: "var(--muted)" };
const GRID = "var(--border)";

const tooltipStyle = {
  background: "var(--surface)",
  border: "1px solid var(--border)",
  borderRadius: 12,
  fontSize: 13,
  color: "var(--text)",
  boxShadow: "var(--shadow)",
};

/** Mother-tongue comprehension vs Hindi readiness, per grade. The whole
 *  argument of the product is the distance between these two bars. */
export function GradeGapChart({
  data,
}: {
  data: { grade: string; mother_tongue: number; hindi: number }[];
}) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
        <XAxis dataKey="grade" tick={AXIS} axisLine={false} tickLine={false} />
        <YAxis tick={AXIS} axisLine={false} tickLine={false} domain={[0, 100]} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--surface-2)" }} />
        <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
        <Bar dataKey="mother_tongue" name="Mother tongue" fill="var(--accent)" radius={[6, 6, 0, 0]} isAnimationActive={false} />
        <Bar dataKey="hindi" name="Hindi readiness" fill="var(--brand)" radius={[6, 6, 0, 0]} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function LanguageMixChart({ data }: { data: { code: string; value: number }[] }) {
  const rows = data.map((d) => ({ ...d, name: langName(d.code) }));
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={rows}
          dataKey="value"
          nameKey="name"
          innerRadius={58}
          outerRadius={92}
          paddingAngle={2}
          stroke="var(--surface)"
          strokeWidth={2}
          isAnimationActive={false}
        >
          {rows.map((r) => (
            <Cell key={r.code} fill={langColor(r.code)} />
          ))}
        </Pie>
        <Tooltip contentStyle={tooltipStyle} formatter={(v, n) => [`${v} learners`, String(n)]} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function EngagementChart({
  data,
}: {
  data: { week: string; lessons: number; avgScore: number }[];
}) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
        <XAxis dataKey="week" tick={AXIS} axisLine={false} tickLine={false} />
        <YAxis tick={AXIS} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={tooltipStyle} />
        <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
        <Line type="monotone" dataKey="lessons" name="Lessons completed" stroke="var(--brand)" strokeWidth={2.5} dot={false} isAnimationActive={false} />
        <Line type="monotone" dataKey="avgScore" name="Average score" stroke="var(--accent)" strokeWidth={2.5} dot={false} isAnimationActive={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function SubjectRadar({ data }: { data: { subject: string; score: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <RadarChart data={data} outerRadius={92}>
        <PolarGrid stroke={GRID} />
        <PolarAngleAxis dataKey="subject" tick={AXIS} />
        <Radar dataKey="score" stroke="var(--brand)" fill="var(--brand)" fillOpacity={0.28} isAnimationActive={false} />
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}%`, "Average"]} />
      </RadarChart>
    </ResponsiveContainer>
  );
}

export function LanguageLegend({ codes }: { codes: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {codes.map((c) => (
        <span key={c} className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)]">
          <span className="h-2 w-2 rounded-full" style={{ background: langColor(c) }} />
          {LANG_MAP[c]?.name}
        </span>
      ))}
    </div>
  );
}
