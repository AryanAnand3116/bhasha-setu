"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { AlertCircle, GraduationCap, Landmark, Loader2, User } from "lucide-react";
import { signIn, demoSignIn, type AuthState } from "@/lib/actions/auth";
import { Badge, Button, Field, Input } from "@/components/ui";

function SubmitButton({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? <Loader2 size={16} className="animate-spin" /> : null}
      {children}
    </Button>
  );
}

function PersonaButton({
  role, label, hint, icon: Icon,
}: {
  role: string; label: string; hint: string; icon: React.ElementType;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      name="role"
      value={role}
      disabled={pending}
      className="flex w-full items-center gap-3 rounded-xl border bg-[var(--surface)] px-3 py-2.5 text-left transition-colors hover:bg-[var(--surface-2)] disabled:opacity-50"
    >
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[var(--brand-soft)] text-[var(--brand)]">
        <Icon size={17} />
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-medium">{label}</span>
        <span className="block truncate text-xs text-[var(--muted)]">{hint}</span>
      </span>
    </button>
  );
}

export function LoginForm({ configured }: { configured: boolean }) {
  const [state, formAction] = useActionState<AuthState, FormData>(signIn, {});

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
      <p className="mt-1.5 text-sm text-[var(--muted)]">
        For teachers, learners and block education officers.
      </p>

      {/* demo personas first — this is the path a judge will take */}
      <form action={demoSignIn} className="mt-6">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[13px] font-medium">Enter as a demo persona</span>
          <Badge tone="good">no password</Badge>
        </div>
        <div className="space-y-2">
          <PersonaButton role="teacher" icon={User} label="Teacher" hint="Class roster, live translation, content studio" />
          <PersonaButton role="student" icon={GraduationCap} label="Learner (Grade 1–5)" hint="Lessons in the mother tongue, quizzes, streak" />
          <PersonaButton role="admin" icon={Landmark} label="Block Education Officer" hint="District rollup across all 14 schools" />
        </div>
      </form>

      <div className="my-6 flex items-center gap-3 text-xs text-[var(--muted)]">
        <span className="h-px flex-1 bg-[var(--border)]" />
        or sign in with an account
        <span className="h-px flex-1 bg-[var(--border)]" />
      </div>

      <form action={formAction} className="space-y-4">
        <Field label="Email">
          <Input name="email" type="email" autoComplete="email" placeholder="teacher@jharkhand.gov.in" />
        </Field>
        <Field label="Password">
          <Input name="password" type="password" autoComplete="current-password" placeholder="••••••••" />
        </Field>

        {state.error ? (
          <p className="flex items-start gap-2 rounded-xl bg-[var(--danger-soft)] px-3 py-2.5 text-[13px] leading-snug text-[var(--danger)]">
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            {state.error}
          </p>
        ) : null}

        <SubmitButton>Sign in</SubmitButton>
      </form>

      <p className="mt-4 text-center text-sm text-[var(--muted)]">
        No account?{" "}
        <Link href="/signup" className="font-medium text-[var(--brand)] hover:underline">
          Create one
        </Link>
      </p>

      {!configured ? (
        <p className="mt-6 rounded-xl border bg-[var(--surface-2)] px-3 py-2.5 text-xs leading-relaxed text-[var(--muted)]">
          Supabase env vars are not set on this deployment, so email/password sign-in is
          inactive and the demo personas above are used instead. Add{" "}
          <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
          <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to enable real auth.
        </p>
      ) : null}
    </div>
  );
}
