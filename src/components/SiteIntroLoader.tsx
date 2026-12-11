"use client";

import React, { useState, useEffect } from "react";

const INTRO_SESSION_KEY = "methum_intro_seen_v1";

export default function SiteIntroLoader() {
  const [mounted, setMounted] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [isDismissing, setIsDismissing] = useState(false);

  useEffect(() => {
    setMounted(true);

    // Only play once per browser session so page refreshes feel instant
    try {
      if (sessionStorage.getItem(INTRO_SESSION_KEY) === "1") {
        return;
      }
      sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    } catch {
      // Proceed normally if sessionStorage is unavailable
    }

    setIsActive(true);
    setIsDismissing(false);

    const dismissTimer = setTimeout(() => {
      setIsDismissing(true);
    }, 650);

    const removeTimer = setTimeout(() => {
      setIsActive(false);
    }, 1050);

    return () => {
      clearTimeout(dismissTimer);
      clearTimeout(removeTimer);
    };
  }, []);

  if (!mounted || !isActive) return null;

  return (
    <div
      onClick={() => {
        setIsDismissing(true);
        setTimeout(() => setIsActive(false), 250);
      }}
      className={`fixed inset-0 z-[100] bg-[#070b14] text-white flex flex-col items-center justify-center p-6 select-none cursor-pointer transition-all duration-400 ease-out ${
        isDismissing
          ? "opacity-0 -translate-y-4 pointer-events-none"
          : "opacity-100 translate-y-0 pointer-events-auto"
      }`}
    >
      {/* Architectural Dot Grid */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.06] bg-arch-dots z-0"
        aria-hidden="true"
      />

      {/* Subtle Ambient Amber Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] h-[380px] bg-amber-500/15 rounded-full blur-[110px] pointer-events-none" />

      {/* Center Emblem */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center space-y-4">
        <img
          src="/logo-intro.png"
          alt="Methum Construction"
          className="h-24 sm:h-32 w-auto object-contain filter drop-shadow-[0_0_28px_rgba(245,158,11,0.4)]"
        />
        <div className="w-40 h-[2px] bg-white/10 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 animate-[reelProgress_0.65s_ease-out_forwards]" />
        </div>
        <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-amber-400/80">
          CIDA Grade C6 • Civil &amp; Plant
        </span>
      </div>
    </div>
  );
}
