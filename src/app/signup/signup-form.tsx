"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { signUp, type AuthState } from "@/lib/actions/auth";
import { Button, Field, Input, Select } from "@/components/ui";
import { LANGUAGES } from "@/lib/languages";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? <Loader2 size={16} className="animate-spin" /> : null}
      Create account
    </Button>
  );
}

export function SignupForm({
  configured,
  schools,
}: {
  configured: boolean;
  schools: { id: string; label: string }[];
}) {
  const [state, action] = useActionState<AuthState, FormData>(signUp, {});

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Create an account</h1>
      <p className="mt-1.5 text-sm text-[var(--muted)]">
        Your mother tongue sets the default language pair everywhere in the app.
      </p>

      <form action={action} className="mt-6 space-y-4">
        <Field label="Full name">
          <Input name="full_name" autoComplete="name" placeholder="Sarita Murmu" />
        </Field>
        <Field label="Email">
          <Input name="email" type="email" autoComplete="email" placeholder="you@jharkhand.gov.in" />
        </Field>
        <Field label="Password" hint="At least 8 characters.">
          <Input name="password" type="password" autoComplete="new-password" placeholder="••••••••" />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="I am a">
            <Select name="role" defaultValue="teacher">
              <option value="teacher">Teacher</option>
              <option value="student">Learner</option>
              <option value="admin">Block education officer</option>
            </Select>
          </Field>
          <Field label="Mother tongue">
            <Select name="mother_tongue" defaultValue="sat">
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.name} — {l.native}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <Field label="School">
          <Select name="school_id" defaultValue={schools[0]?.id}>
            {schools.map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </Select>
        </Field>

        {state.error ? (
          <p className="flex items-start gap-2 rounded-xl bg-[var(--danger-soft)] px-3 py-2.5 text-[13px] leading-snug text-[var(--danger)]">
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            {state.error}
          </p>
        ) : null}
        {state.message ? (
          <p className="flex items-start gap-2 rounded-xl bg-[var(--accent-soft)] px-3 py-2.5 text-[13px] leading-snug text-[var(--accent)]">
            <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
            {state.message}
          </p>
        ) : null}

        <Submit />
      </form>

      <p className="mt-4 text-center text-sm text-[var(--muted)]">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-[var(--brand)] hover:underline">Sign in</Link>
      </p>

      {!configured ? (
        <p className="mt-6 rounded-xl border bg-[var(--surface-2)] px-3 py-2.5 text-xs leading-relaxed text-[var(--muted)]">
          Supabase is not configured on this deployment, so account creation is inactive.
          Use a demo persona on the sign-in page.
        </p>
      ) : null}
    </div>
  );
}
