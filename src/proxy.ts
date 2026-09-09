import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { SUPABASE_URL, SUPABASE_ANON_KEY, DEMO_COOKIE, isSupabaseConfigured } from "@/lib/supabase/config";

/** The translator, the lesson library and the corpus are deliberately open —
 *  a judge (or a parent) should be able to try them without an account. The
 *  pages that carry learner records are the ones that need a session. */
const PROTECTED = ["/dashboard", "/classroom", "/studio", "/settings"];

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  let signedIn = !!request.cookies.get(DEMO_COOKIE);

  if (isSupabaseConfigured) {
    const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(toSet) {
          toSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    });
    // Refreshes the auth token; must not be removed.
    const { data } = await supabase.auth.getUser();
    signedIn = signedIn || !!data.user;
  }

  const path = request.nextUrl.pathname;
  const needsAuth = PROTECTED.some((p) => path === p || path.startsWith(p + "/"));

  if (needsAuth && !signedIn) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|sw.js|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
