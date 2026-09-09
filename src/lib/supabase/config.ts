export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/**
 * The app runs in two modes on purpose.
 *
 * Configured  — real Supabase email/password auth, profiles table, RLS.
 * Demo        — a signed-cookie session with the same shape.
 *
 * The second mode exists because school demos happen on venue wifi that
 * frequently cannot reach the open internet. Every page reads the session
 * through `getSession()` and does not care which mode produced it.
 */
export const isSupabaseConfigured =
  SUPABASE_URL.startsWith("http") && SUPABASE_ANON_KEY.length > 20;

export const DEMO_COOKIE = "bs_session";
