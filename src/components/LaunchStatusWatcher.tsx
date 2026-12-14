"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { INTRO_TRIGGER_EVENT } from "@/components/SiteIntroLoader";

export const CMS_SYNC_STORAGE_KEY = "methum_cms_sync_ts";

/**
 * Real-time watcher for launch lock state and CMS content version.
 * - Immediately reloads/transitions when admin toggles "Launching Soon" lock on/off.
 * - Calls router.refresh() automatically when any CMS data (projects,
 *   machinery, contacts, FAQs, etc.) is updated from the Admin panel.
 * - Uses BroadcastChannel + localStorage storage events for <50ms instant same-browser updates,
 *   and fast cache-busted polling (every 2s) for cross-device / custom .com domain visitors.
 */
export default function LaunchStatusWatcher({
  locked,
  initialVersion = "",
  intervalMs = 2000,
}: {
  locked: boolean;
  initialVersion?: string;
  intervalMs?: number;
}) {
  const router = useRouter();
  const versionRef = useRef(initialVersion);
  const lockedRef = useRef(locked);
  const transitioningRef = useRef(false);

  useEffect(() => {
    lockedRef.current = locked;
    transitioningRef.current = false;
  }, [locked]);

  useEffect(() => {
    if (initialVersion) {
      versionRef.current = initialVersion;
    }
  }, [initialVersion]);

  useEffect(() => {
    let stopped = false;

    const check = async () => {
      if (stopped || transitioningRef.current) return;
      try {
        const res = await fetch(`/api/launch-status?t=${Date.now()}`, {
          cache: "no-store",
          headers: {
            Pragma: "no-cache",
            "Cache-Control": "no-cache",
          },
        });
        if (!res.ok) return;
        const json = await res.json();
        if (stopped || transitioningRef.current) return;

        if (
          typeof json.locked === "boolean" &&
          json.locked !== lockedRef.current
        ) {
          transitioningRef.current = true;
          if (lockedRef.current && !json.locked) {
            // Unlocking from Coming Soon -> Live Website
            if (window.__methumLaunchRevealActive) {
              router.refresh();
              setTimeout(() => {
                transitioningRef.current = false;
              }, 2500);
            } else {
              // Full reload guarantees fresh SSR HTML and plays the Intro Video cleanly before opening the site
              window.location.reload();
            }
          } else {
            // Locking from Live Website -> Coming Soon Screen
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
        } else if (
          typeof json.version === "string" &&
          json.version &&
          !versionRef.current
        ) {
          versionRef.current = json.version;
        }
      } catch {
        /* ignore transient network errors */
      }
    };

    // Immediate check on mount to catch any edge/browser discrepancy right away
    check();

    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      try {
        channel = new BroadcastChannel("methum_cms_sync");
        channel.onmessage = (event) => {
          if (event?.data?.type === "cms-updated") {
            check();
          }
        };
      } catch {
        channel = null;
      }
    }

    const handleStorage = (e: StorageEvent) => {
      if (e.key === CMS_SYNC_STORAGE_KEY) {
        check();
      }
    };

    const handleVisibility = () => {
      if (!document.hidden) check();
    };

    const timer = setInterval(() => {
      if (!document.hidden) check();
    }, intervalMs);

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("focus", check);
    window.addEventListener("storage", handleStorage);

    return () => {
      stopped = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("focus", check);
      window.removeEventListener("storage", handleStorage);
      channel?.close();
    };
  }, [intervalMs, router]);

  return null;
}
