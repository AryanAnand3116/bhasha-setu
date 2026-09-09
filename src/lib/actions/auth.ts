"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DEMO_COOKIE, isSupabaseConfigured } from "@/lib/supabase/config";
import { DEMO_PERSONAS, encodeDemo } from "@/lib/auth";
import type { Role } from "@/lib/types";
import type { LangCode } from "@/lib/languages";
import { schools } from "@/lib/demo/data";

export type AuthState = { error?: string; message?: string };

const COOKIE_OPTS = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 12,
  secure: process.env.NODE_ENV === "production",
};

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Email and password are required." };

  if (!isSupabaseConfigured) {
    return {
      error:
        "Supabase is not configured on this deployment. Use a demo persona below, or add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase!.auth.signInWithPassword({ email, password });
  if (error) return { error: error.message };
  redirect("/dashboard");
}

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const full_name = String(formData.get("full_name") ?? "").trim();
  const role = (String(formData.get("role") ?? "teacher") || "teacher") as Role;
  const mother_tongue = (String(formData.get("mother_tongue") ?? "sat")) as LangCode;
  const school_id = String(formData.get("school_id") ?? schools[0].id);

  if (!email || !password || !full_name) return { error: "All fields are required." };
  if (password.length < 8) return { error: "Password must be at least 8 characters." };

  if (!isSupabaseConfigured) {
    return { error: "Supabase is not configured on this deployment. Use a demo persona on the sign-in page." };
  }

  const supabase = await createClient();
  const { error } = await supabase!.auth.signUp({
    email,
    password,
    options: { data: { full_name, role, mother_tongue, school_id } },
  });
  if (error) return { error: error.message };
  return { message: "Account created. Check your inbox to confirm, then sign in." };
}

/** One-click persona login — the path used during a live demo. */
export async function demoSignIn(formData: FormData) {
  const role = String(formData.get("role") ?? "teacher") as Role;
  const persona = DEMO_PERSONAS.find((p) => p.role === role) ?? DEMO_PERSONAS[0];
  const jar = await cookies();
  jar.set(DEMO_COOKIE, encodeDemo(persona), COOKIE_OPTS);
  redirect("/dashboard");
}

export async function signOut() {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    await supabase?.auth.signOut();
  }
  const jar = await cookies();
  jar.delete(DEMO_COOKIE);
  redirect("/login");
}
