import { cookies } from "next/headers";
import { createClient } from "./supabase/server";
import { DEMO_COOKIE, isSupabaseConfigured } from "./supabase/config";
import type { Role } from "./types";
import type { LangCode } from "./languages";
import { schools, teachers, students } from "./demo/data";

export interface AppSession {
  id: string;
  name: string;
  email: string;
  role: Role;
  motherTongue: LangCode;
  schoolId: string;
  grade: number | null;
  mode: "supabase" | "demo";
}

/**
 * Demo mode is a *convenience*, not a security boundary — the cookie is plain
 * JSON and anyone can forge it. It exists so the app is demonstrable with no
 * network. Anything that matters is guarded by Supabase RLS in configured mode.
 */
function decodeDemo(raw: string): AppSession | null {
  try {
    const json = JSON.parse(Buffer.from(raw, "base64").toString("utf8"));
    if (!json?.id || !json?.role) return null;
    return { ...json, mode: "demo" } as AppSession;
  } catch {
    return null;
  }
}

export function encodeDemo(s: Omit<AppSession, "mode">) {
  return Buffer.from(JSON.stringify(s), "utf8").toString("base64");
}

export async function getSession(): Promise<AppSession | null> {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const { data } = (await supabase!.auth.getUser()) ?? { data: { user: null } };
    const user = data?.user;
    if (user) {
      const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
      return {
        id: user.id,
        name: (meta.full_name as string) ?? user.email?.split("@")[0] ?? "Teacher",
        email: user.email ?? "",
        role: ((meta.role as Role) ?? "teacher") as Role,
        motherTongue: ((meta.mother_tongue as LangCode) ?? "sat") as LangCode,
        schoolId: (meta.school_id as string) ?? schools[0].id,
        grade: (meta.grade as number) ?? null,
        mode: "supabase",
      };
    }
  }

  const jar = await cookies();
  const raw = jar.get(DEMO_COOKIE)?.value;
  return raw ? decodeDemo(raw) : null;
}

/** Pre-built personas for the one-click demo logins on the sign-in page. */
export const DEMO_PERSONAS: Omit<AppSession, "mode">[] = [
  {
    id: teachers[0].id,
    name: teachers[0].full_name,
    email: teachers[0].email,
    role: "teacher",
    motherTongue: (schools[0].dominant_language ?? "nag") as LangCode,
    schoolId: schools[0].id,
    grade: null,
  },
  {
    id: students[0].id,
    name: students[0].full_name,
    email: "student@demo.jharkhand.gov.in",
    role: "student",
    motherTongue: students[0].mother_tongue,
    schoolId: students[0].school_id,
    grade: students[0].grade,
  },
  {
    id: "adm-001",
    name: "District Education Office",
    email: "deo.ranchi@jharkhand.gov.in",
    role: "admin",
    motherTongue: "hi",
    schoolId: schools[0].id,
    grade: null,
  },
];
