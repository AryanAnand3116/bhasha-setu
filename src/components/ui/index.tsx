import * as React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...parts: (string | false | null | undefined)[]) {
  return twMerge(clsx(parts));
}

/* ── Card ─────────────────────────────────────────────────────────────── */

export function Card({
  className,
  children,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border bg-[var(--surface)] shadow-[var(--shadow)]",
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  subtitle,
  right,
  icon,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  right?: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b px-5 py-4">
      <div className="flex items-start gap-3 min-w-0">
        {icon ? <div className="mt-0.5 text-[var(--brand)] shrink-0">{icon}</div> : null}
        <div className="min-w-0">
          <h2 className="font-semibold tracking-tight truncate">{title}</h2>
          {subtitle ? (
            <p className="text-[13px] text-[var(--muted)] mt-0.5">{subtitle}</p>
          ) : null}
        </div>
      </div>
      {right ? <div className="shrink-0">{right}</div> : null}
    </div>
  );
}

/* ── Button ───────────────────────────────────────────────────────────── */

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
};

const BTN_BASE =
  "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap";

const BTN_VARIANT = {
  primary: "bg-[var(--brand)] text-white hover:bg-[var(--brand-ink)]",
  secondary:
    "border bg-[var(--surface)] hover:bg-[var(--surface-2)] text-[var(--text)]",
  ghost: "hover:bg-[var(--surface-2)] text-[var(--text)]",
  danger: "bg-[var(--danger)] text-white hover:opacity-90",
};

const BTN_SIZE = {
  sm: "h-8 px-3 text-[13px]",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-base",
};

export function Button({
  className,
  variant = "primary",
  size = "md",
  ...rest
}: ButtonProps) {
  return (
    <button
      className={cn(BTN_BASE, BTN_VARIANT[variant], BTN_SIZE[size], className)}
      {...rest}
    />
  );
}

/* ── Badge ────────────────────────────────────────────────────────────── */

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: "neutral" | "brand" | "good" | "warn" | "bad";
  className?: string;
}) {
  const tones = {
    neutral: "bg-[var(--surface-2)] text-[var(--muted)] border-transparent",
    brand: "bg-[var(--brand-soft)] text-[var(--brand-ink)] border-transparent",
    good: "bg-[var(--accent-soft)] text-[var(--accent)] border-transparent",
    warn: "bg-[var(--warn-soft)] text-[var(--warn)] border-transparent",
    bad: "bg-[var(--danger-soft)] text-[var(--danger)] border-transparent",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium leading-5",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

/* ── form controls ────────────────────────────────────────────────────── */

export function Input({
  className,
  ...rest
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-10 w-full rounded-xl border bg-[var(--surface)] px-3 text-sm placeholder:text-[var(--muted)]",
        className
      )}
      {...rest}
    />
  );
}

export function Select({
  className,
  children,
  ...rest
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "h-10 w-full rounded-xl border bg-[var(--surface)] px-3 text-sm appearance-none",
        className
      )}
      {...rest}
    >
      {children}
    </select>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-medium">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-[var(--muted)]">{hint}</span> : null}
    </label>
  );
}

/* ── data display ─────────────────────────────────────────────────────── */

export function Stat({
  label,
  value,
  sub,
  icon,
  tone = "neutral",
}: {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  icon?: React.ReactNode;
  tone?: "neutral" | "brand" | "good" | "warn" | "bad";
}) {
  const ring = {
    neutral: "text-[var(--muted)] bg-[var(--surface-2)]",
    brand: "text-[var(--brand)] bg-[var(--brand-soft)]",
    good: "text-[var(--accent)] bg-[var(--accent-soft)]",
    warn: "text-[var(--warn)] bg-[var(--warn-soft)]",
    bad: "text-[var(--danger)] bg-[var(--danger-soft)]",
  }[tone];

  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] text-[var(--muted)]">{label}</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
          {sub ? <p className="mt-1 text-xs text-[var(--muted)]">{sub}</p> : null}
        </div>
        {icon ? (
          <div className={cn("rounded-xl p-2 shrink-0", ring)}>{icon}</div>
        ) : null}
      </div>
    </Card>
  );
}

export function Meter({
  value,
  tone = "brand",
  className,
  label,
}: {
  value: number;
  tone?: "brand" | "good" | "warn" | "bad";
  className?: string;
  label?: string;
}) {
  const bar = {
    brand: "bg-[var(--brand)]",
    good: "bg-[var(--accent)]",
    warn: "bg-[var(--warn)]",
    bad: "bg-[var(--danger)]",
  }[tone];
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div
      className={cn("h-2 w-full overflow-hidden rounded-full bg-[var(--surface-2)]", className)}
      role="meter"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div className={cn("h-full rounded-full transition-[width] duration-500", bar)} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Empty({ title, body, icon }: { title: string; body?: string; icon?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-14 text-center">
      {icon ? <div className="text-[var(--muted)]">{icon}</div> : null}
      <p className="font-medium">{title}</p>
      {body ? <p className="max-w-sm text-sm text-[var(--muted)]">{body}</p> : null}
    </div>
  );
}
