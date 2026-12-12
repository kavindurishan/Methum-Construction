"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { INTRO_TRIGGER_EVENT } from "@/components/SiteIntroLoader";

/**
 * Watches both launch lock state and CMS content version.
 * - Reloads if the admin toggles "Launching Soon" lock on/off.
 * - Calls router.refresh() automatically when any CMS data (projects,
 *   machinery, contacts, FAQs, etc.) is updated from the Admin panel.
 * - Listens to BroadcastChannel for instant same-browser tab updates.
 */
export default function LaunchStatusWatcher({
  locked,
  initialVersion = "",
  intervalMs = 5000,
}: {
  locked: boolean;
  initialVersion?: string;
  intervalMs?: number;
}) {
  const router = useRouter();
  const versionRef = useRef(initialVersion);

  useEffect(() => {
    if (initialVersion) {
      versionRef.current = initialVersion;
    }
  }, [initialVersion]);

  useEffect(() => {
    let stopped = false;

    const check = async () => {
      if (document.hidden) return;
      try {
        const res = await fetch("/api/launch-status", { cache: "no-store" });
        if (!res.ok) return;
        const json = await res.json();
        if (stopped) return;

        if (typeof json.locked === "boolean" && json.locked !== locked) {
          if (locked && !json.locked) {
            if (!window.__methumLaunchRevealActive) {
              window.dispatchEvent(new CustomEvent(INTRO_TRIGGER_EVENT));
            }
            router.refresh();
          } else {
            window.location.reload();
          }
          return;
        }

        if (
          typeof json.version === "string" &&
          json.version &&
          versionRef.current &&
          json.version !== versionRef.current
        ) {
          versionRef.current = json.version;
          router.refresh();
        }
      } catch {
        /* ignore network errors */
      }
    };

    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      try {
        channel = new BroadcastChannel("methum_cms_sync");
        channel.onmessage = (event) => {
          if (event?.data?.type === "cms-updated") {
            check();
            router.refresh();
          }
        };
      } catch {
        channel = null;
      }
    }

    const timer = setInterval(check, intervalMs);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);

    return () => {
      stopped = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("focus", check);
      channel?.close();
    };
  }, [locked, intervalMs, router]);

  return null;
}
