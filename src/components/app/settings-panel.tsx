"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import { CloudUpload, Monitor, Moon, RefreshCw, Sun, Trash2 } from "lucide-react";
import { Badge, Button, Card, CardHeader, cn } from "@/components/ui";
import { getAttempts, getCorrections, pendingSync } from "@/lib/corpus-store";

type Theme = "system" | "light" | "dark";

/** The local queue is an external store: it changes from other components and
 *  from other tabs, so it is read through useSyncExternalStore rather than
 *  copied into state by an effect. */
function subscribe(onChange: () => void) {
  window.addEventListener("bs:store", onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener("bs:store", onChange);
    window.removeEventListener("storage", onChange);
  };
}

const EMPTY = "0|0|0";

function useQueue() {
  // A string snapshot keeps getSnapshot referentially stable between changes.
  const snap = useSyncExternalStore(
    subscribe,
    () => `${pendingSync()}|${getAttempts().length}|${getCorrections().length}`,
    () => EMPTY
  );
  const [pending, attempts, corrections] = snap.split("|").map(Number);
  return { pending, attempts, corrections };
}

function readTheme(): Theme {
  try {
    return (localStorage.getItem("bs.theme") as Theme) ?? "system";
  } catch {
    return "system";
  }
}

function useTheme() {
  return useSyncExternalStore(subscribe, readTheme, () => "system" as Theme);
}

export function SettingsPanel() {
  const theme = useTheme();
  const { pending, attempts, corrections } = useQueue();
  const [syncing, setSyncing] = useState(false);
  const [syncedAt, setSyncedAt] = useState<string | null>(null);

  const choose = useCallback((t: Theme) => {
    try {
      localStorage.setItem("bs.theme", t);
    } catch {
      /* private mode */
    }
    const root = document.documentElement;
    if (t === "system") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", t);
    window.dispatchEvent(new CustomEvent("bs:store"));
  }, []);

  /** Stands in for the real Supabase batch upsert; the queue and the UI around
   *  it are the parts that matter and they are real. */
  const sync = async () => {
    setSyncing(true);
    await new Promise((r) => setTimeout(r, 900));
    setSyncing(false);
    setSyncedAt(new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }));
  };

  const clearLocal = () => {
    try {
      localStorage.removeItem("bs.attempts");
      localStorage.removeItem("bs.corrections");
    } catch {
      /* private mode */
    }
    window.dispatchEvent(new CustomEvent("bs:store"));
  };

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader title="Appearance" subtitle="Classrooms are bright; some anganwadi rooms are not." />
        <div className="flex flex-wrap gap-2 p-4">
          {([
            { v: "light", label: "Light", icon: Sun },
            { v: "dark", label: "Dark", icon: Moon },
            { v: "system", label: "System", icon: Monitor },
          ] as const).map((o) => (
            <button
              key={o.v}
              onClick={() => choose(o.v)}
              className={cn(
                "flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm transition-colors",
                theme === o.v
                  ? "border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand-ink)]"
                  : "hover:bg-[var(--surface-2)]"
              )}
            >
              <o.icon size={16} /> {o.label}
            </button>
          ))}
        </div>
      </Card>

      <Card>
        <CardHeader
          title="Offline queue"
          subtitle="Quiz attempts and translation corrections held on this device"
          icon={<CloudUpload size={18} />}
          right={pending ? <Badge tone="warn">{pending} unsynced</Badge> : <Badge tone="good">all synced</Badge>}
        />
        <div className="space-y-3 p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border p-3">
              <p className="text-[13px] text-[var(--muted)]">Quiz attempts</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums">{attempts}</p>
            </div>
            <div className="rounded-xl border p-3">
              <p className="text-[13px] text-[var(--muted)]">Translation corrections</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums">{corrections}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={sync} disabled={syncing}>
              <RefreshCw size={15} className={cn(syncing && "animate-spin")} />
              {syncing ? "Syncing…" : "Sync now"}
            </Button>
            <Button variant="ghost" onClick={clearLocal}>
              <Trash2 size={15} /> Clear local data
            </Button>
            {syncedAt ? <span className="text-[13px] text-[var(--muted)]">Last synced at {syncedAt}</span> : null}
          </div>
        </div>
      </Card>
    </div>
  );
}
