import Link from "next/link";
import { Languages } from "lucide-react";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { LoginForm } from "./login-form";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      {/* left: brand panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-[var(--brand)] p-10 text-white lg:flex">
        <Link href="/" className="flex items-center gap-2.5 font-semibold">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/15">
            <Languages size={18} />
          </span>
          Bhasha Setu
        </Link>
        <div>
          <p className="indic text-3xl font-semibold leading-snug">
            जोहार! ᱡᱚᱦᱟᱨ!
          </p>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-white/85">
            Teaching in the language a child already thinks in is not a concession.
            It is the fastest route to every other subject.
          </p>
          <p className="mt-6 text-sm text-white/60">
            NEP 2020 §4.11 — medium of instruction until at least Grade 5 should be
            the home language or mother tongue.
          </p>
        </div>
        <p className="text-sm text-white/60">SIH26042 · Government of Jharkhand</p>
      </div>

      {/* right: form */}
      <div className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-sm">
          <Link href="/" className="mb-8 flex items-center gap-2.5 font-semibold lg:hidden">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--brand)] text-white">
              <Languages size={18} />
            </span>
            Bhasha Setu
          </Link>
          <LoginForm configured={isSupabaseConfigured} />
        </div>
      </div>
    </div>
  );
}
