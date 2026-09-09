"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BarChart3, BookOpen, Languages, Menu, PenSquare, Settings,
  Users, X, LogOut, LogIn, WifiOff, Wifi, SpellCheck2,
} from "lucide-react";
import { cn, Badge } from "@/components/ui";
import type { Role } from "@/lib/types";
import { useOnline } from "@/lib/hooks/use-online";

const NAV: { href: string; label: string; icon: React.ElementType; roles: (Role | "guest")[] }[] = [
  { href: "/dashboard", label: "Dashboard", icon: BarChart3, roles: ["teacher", "admin", "student"] },
  { href: "/translate", label: "Live translate", icon: Languages, roles: ["teacher", "admin", "student", "guest"] },
  { href: "/lessons", label: "Lessons", icon: BookOpen, roles: ["teacher", "admin", "student", "guest"] },
  { href: "/classroom", label: "My class", icon: Users, roles: ["teacher", "admin"] },
  { href: "/studio", label: "Content studio", icon: PenSquare, roles: ["teacher", "admin"] },
  { href: "/corpus", label: "Corpus review", icon: SpellCheck2, roles: ["teacher", "admin", "guest", "student"] },
  { href: "/settings", label: "Settings", icon: Settings, roles: ["teacher", "admin", "student"] },
];

export function Shell({
  role,
  name,
  subtitle,
  signOutAction,
  children,
}: {
  role: Role | "guest";
  name: string;
  subtitle: string;
  signOutAction: () => Promise<void>;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const online = useOnline();
  const items = NAV.filter((n) => n.roles.includes(role));

  const nav = (
    <nav className="flex flex-col gap-0.5">
      {items.map((item) => {
        const active = pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors",
              active
                ? "bg-[var(--brand-soft)] font-medium text-[var(--brand-ink)]"
                : "text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
            )}
            aria-current={active ? "page" : undefined}
          >
            <item.icon size={17} className="shrink-0" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  const footer = (
    <div className="border-t pt-3">
      <div className="mb-2 flex items-center gap-2 px-3">
        {online ? (
          <Badge tone="good"><Wifi size={11} /> Online</Badge>
        ) : (
          <Badge tone="warn"><WifiOff size={11} /> Offline — lexicon &amp; lessons still work</Badge>
        )}
      </div>
      <div className="rounded-xl bg-[var(--surface-2)] px-3 py-2.5">
        <p className="truncate text-sm font-medium">{name}</p>
        <p className="truncate text-xs text-[var(--muted)]">{subtitle}</p>
      </div>
      {role === "guest" ? (
        <Link
          href="/login"
          className="mt-2 flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
        >
          <LogIn size={17} /> Sign in
        </Link>
      ) : (
        <form action={signOutAction}>
          <button
            type="submit"
            className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
          >
            <LogOut size={17} /> Sign out
          </button>
        </form>
      )}
    </div>
  );

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[260px_1fr]">
      {/* mobile bar */}
      <div className="sticky top-0 z-40 flex h-14 items-center justify-between border-b bg-[var(--bg)]/90 px-4 backdrop-blur lg:hidden">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--brand)] text-white">
            <Languages size={16} />
          </span>
          Bhasha Setu
        </Link>
        <button onClick={() => setOpen((v) => !v)} aria-label="Toggle navigation" className="rounded-lg p-2 hover:bg-[var(--surface-2)]">
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* sidebar */}
      <aside
        className={cn(
          "z-30 flex-col justify-between border-r bg-[var(--surface)] p-3 lg:sticky lg:top-0 lg:flex lg:h-dvh",
          open ? "flex" : "hidden"
        )}
      >
        <div>
          <Link href="/" className="mb-6 hidden items-center gap-2.5 px-2 pt-3 font-semibold lg:flex">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--brand)] text-white">
              <Languages size={18} />
            </span>
            <span className="tracking-tight">Bhasha Setu</span>
          </Link>
          {nav}
        </div>
        {footer}
      </aside>

      <main className="min-w-0">{children}</main>
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b px-5 py-5 sm:px-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {subtitle ? <p className="mt-1 text-sm text-[var(--muted)]">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}
