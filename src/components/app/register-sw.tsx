"use client";

import { useEffect } from "react";

/** Registers the offline shell. Silent on failure — a browser without service
 *  workers still gets a fully working app, just without the offline cache. */
export function RegisterSW() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return null;
}
