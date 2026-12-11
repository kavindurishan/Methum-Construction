"use client";

import { useEffect } from "react";

/**
 * On browser refresh (F5 / Reload) of the Home route, clears any #section hash,
 * disables browser scroll restoration, and jumps immediately to the top of Home.
 */
export default function HomeScrollReset() {
  useEffect(() => {
    if (typeof window === "undefined") return;

    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    const navEntry = performance.getEntriesByType?.("navigation")?.[0] as
      | PerformanceNavigationTiming
      | undefined;
    const isReload = navEntry?.type === "reload";

    if (isReload) {
      if (window.location.hash) {
        window.history.replaceState(
          null,
          "",
          window.location.pathname + window.location.search
        );
      }
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
      window.dispatchEvent(new Event("scroll"));
    }
  }, []);

  return null;
}
