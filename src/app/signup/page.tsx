import Link from "next/link";
import { Languages } from "lucide-react";
import { SignupForm } from "./signup-form";
import { schools } from "@/lib/demo/data";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata = { title: "Create account" };

export default function SignupPage() {
  return (
    <div className="flex min-h-dvh items-center justify-center px-5 py-12">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-8 flex items-center gap-2.5 font-semibold">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--brand)] text-white">
            <Languages size={18} />
          </span>
          Bhasha Setu
        </Link>
        <SignupForm
          configured={isSupabaseConfigured}
          schools={schools.map((s) => ({ id: s.id, label: `${s.name} — ${s.district}` }))}
        />
      </div>
    </div>
  );
}
