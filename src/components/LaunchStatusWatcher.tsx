"use client";

import { useEffect } from "react";

/**
 * Polls the public launch status and reloads the page automatically
 * when the admin switches between "Launching Soon" lock and live site.
 */
export default function LaunchStatusWatcher({
  locked,
  intervalMs = 5000,
}: {
  locked: boolean;
  intervalMs?: number;
}) {
  useEffect(() => {
    let stopped = false;

    const check = async () => {
      if (document.hidden) return;
      try {
        const res = await fetch("/api/launch-status", { cache: "no-store" });
        if (!res.ok) return;
        const json = await res.json();
        if (!stopped && typeof json.locked === "boolean" && json.locked !== locked) {
          window.location.reload();
        }
      } catch {
        /* ignore network errors */
      }
    };

    const timer = setInterval(check, intervalMs);
    document.addEventListener("visibilitychange", check);
    return () => {
      stopped = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [locked, intervalMs]);

  return null;
}
