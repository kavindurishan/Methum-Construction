"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Scissors, Sparkles } from "lucide-react";

export const LAUNCH_REVEAL_EVENT = "methum:launch-reveal";

type Phase = "idle" | "ribbon" | "cut" | "celebrate" | "closing";

declare global {
  interface Window {
    __methumLaunchRevealActive?: boolean;
    __methumSkipIntroOnce?: boolean;
  }
}

// Module-level locks & timers so React StrictMode double-effects or concurrent
// ComingSoonScreen + LaunchStatusWatcher events can NEVER cut the ribbon twice.
let isCurrentlyPlaying = false;
let hasPlayedAutoReveal = false;
let activeTimers: ReturnType<typeof setTimeout>[] = [];

function clearModuleTimers() {
  activeTimers.forEach((t) => clearTimeout(t));
  activeTimers = [];
}

export default function LaunchRevealOverlay() {
  const [phase, setPhase] = useState<Phase>("idle");

  const finishReveal = useCallback(() => {
    clearModuleTimers();
    setPhase("closing");

    const endTimer = setTimeout(() => {
      isCurrentlyPlaying = false;
      if (typeof window !== "undefined") {
        window.__methumLaunchRevealActive = false;
      }
      setPhase("idle");
    }, 380);
    activeTimers.push(endTimer);
  }, []);

  useEffect(() => {
    const handleLaunchEvent = (ev: Event) => {
      const detail = (ev as CustomEvent<{ manualPreview?: boolean }>)?.detail;
      const isManualPreview = Boolean(detail?.manualPreview);

      // Prevent overlapping or duplicate cuts
      if (isCurrentlyPlaying) return;
      if (!isManualPreview && hasPlayedAutoReveal) return;

      isCurrentlyPlaying = true;
      if (!isManualPreview) {
        hasPlayedAutoReveal = true;
      }
      if (typeof window !== "undefined") {
        window.__methumLaunchRevealActive = true;
        window.__methumSkipIntroOnce = true;
      }

      clearModuleTimers();
      setPhase("ribbon");

      // 0.85s: Scissors snip the Methum Gold ribbon -> golden flash + split (once)
      activeTimers.push(
        setTimeout(() => {
          setPhase("cut");
        }, 850)
      );

      // 1.55s: Transition to celebratory highlight video clip
      activeTimers.push(
        setTimeout(() => {
          setPhase("celebrate");
        }, 1550)
      );

      // 4.15s: Smoothly fade out directly into the unlocked website
      activeTimers.push(
        setTimeout(() => {
          finishReveal();
        }, 4150)
      );
    };

    window.addEventListener(LAUNCH_REVEAL_EVENT, handleLaunchEvent);
    return () => {
      window.removeEventListener(LAUNCH_REVEAL_EVENT, handleLaunchEvent);
    };
  }, [finishReveal]);

  if (phase === "idle") return null;

  const isRibbonSplit =
    phase === "cut" || phase === "celebrate" || phase === "closing";
  const isCelebrating = phase === "celebrate" || phase === "closing";

  const brushedMetallicStyle: React.CSSProperties = {
    backgroundImage:
      "linear-gradient(to bottom, #fcd34d, #f59e0b, #b45309), repeating-linear-gradient(90deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.18) 24px, rgba(0,0,0,0.12) 48px, rgba(255,255,255,0.06) 72px)",
    backgroundBlendMode: "overlay",
  };

  return (
    <div
      className={`fixed inset-0 z-[110] bg-[#070b14] text-white flex flex-col items-center justify-center overflow-hidden select-none transition-opacity duration-300 ${
        phase === "closing" ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Background Launch Video Clip */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <video
          autoPlay
          loop
          muted
          playsInline
          poster="/hero-banner.jpg"
          className={`w-full h-full object-cover transition-all duration-1000 ${
            isCelebrating
              ? "brightness-[0.6] contrast-115 scale-105"
              : "brightness-[0.35] contrast-125 scale-110"
          }`}
        >
          <source src="/hero-video-1.mp4" type="video/mp4" />
          <source src="/hero-video.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-[#070b14]/75 via-[#070b14]/35 to-[#070b14]/90" />
      </div>

      {/* Golden Light Beam Sweep on Celebrate */}
      {phase === "celebrate" && (
        <div className="absolute inset-y-0 left-0 w-48 bg-gradient-to-r from-transparent via-amber-400/30 to-transparent animate-launch-beam pointer-events-none z-10" />
      )}

      {/* Ambient 24K Gold Glow */}
      <div
        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full blur-[140px] pointer-events-none transition-all duration-700 z-0 ${
          isCelebrating ? "bg-amber-400/30 scale-110" : "bg-amber-500/25 scale-100"
        }`}
      />

      {/* Skip Button */}
      <button
        onClick={finishReveal}
        className="absolute top-5 right-5 z-40 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold tracking-wide text-slate-200 backdrop-blur-md transition cursor-pointer"
      >
        Skip →
      </button>

      {/* Ceremonial Methum Gold & Obsidian Ribbon Cut Layer */}
      <div
        className={`absolute inset-x-0 top-1/2 -translate-y-1/2 z-30 pointer-events-none transition-opacity duration-500 ${
          isCelebrating ? "opacity-0" : "opacity-100"
        }`}
      >
        <div className="relative w-full h-28 flex items-center justify-center">
          {/* Left Half of Methum 24K Gold Satin Ribbon */}
          <div
            style={brushedMetallicStyle}
            className={`absolute left-0 right-1/2 h-14 sm:h-16 border-y-2 border-yellow-100 shadow-[0_10px_35px_rgba(245,158,11,0.5)] overflow-hidden flex items-center transition-all duration-700 ease-in-out origin-left ${
              isRibbonSplit
                ? "-translate-x-full translate-y-7 -rotate-6 opacity-0"
                : "translate-x-0 rotate-0 opacity-100"
            }`}
          >
            <div className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent animate-logo-sheen pointer-events-none" />
            <div className="w-full h-5 sm:h-6 bg-[#070b14]/85 border-y border-amber-200/70 flex items-center justify-around px-4 sm:px-8 pr-12 text-[10px] sm:text-xs font-mono font-bold text-amber-300 tracking-[0.25em] overflow-hidden">
              <span className="hidden md:inline">METHUM</span>
              <span className="hidden md:inline text-amber-400/70">•</span>
              <span>METHUM</span>
              <span className="text-amber-400/70">•</span>
              <span>LIVE</span>
            </div>
          </div>

          {/* Right Half of Methum 24K Gold Satin Ribbon */}
          <div
            style={brushedMetallicStyle}
            className={`absolute left-1/2 right-0 h-14 sm:h-16 border-y-2 border-yellow-100 shadow-[0_10px_35px_rgba(245,158,11,0.5)] overflow-hidden flex items-center transition-all duration-700 ease-in-out origin-right ${
              isRibbonSplit
                ? "translate-x-full translate-y-7 rotate-6 opacity-0"
                : "translate-x-0 rotate-0 opacity-100"
            }`}
          >
            <div className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent animate-logo-sheen pointer-events-none" />
            <div className="w-full h-5 sm:h-6 bg-[#070b14]/85 border-y border-amber-200/70 flex items-center justify-around px-4 sm:px-8 pl-12 text-[10px] sm:text-xs font-mono font-bold text-amber-300 tracking-[0.25em] overflow-hidden">
              <span>METHUM</span>
              <span className="text-amber-400/70">•</span>
              <span>LIVE</span>
              <span className="hidden md:inline text-amber-400/70">•</span>
              <span className="hidden md:inline">METHUM</span>
            </div>
          </div>

          {/* Center 24K Gold & Obsidian Brand Emblem Seal */}
          <div
            className={`relative z-10 flex items-center justify-center transition-all duration-500 ${
              isRibbonSplit ? "scale-150 opacity-0" : "scale-100 opacity-100"
            }`}
          >
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-amber-200 via-amber-400 to-amber-700 p-1 shadow-[0_0_35px_rgba(245,158,11,0.85)] flex items-center justify-center">
              <div className="w-full h-full rounded-full bg-[#070b14] border-2 border-amber-300 flex flex-col items-center justify-center">
                <span className="text-xs sm:text-sm font-black tracking-wider text-amber-400 leading-none">
                  MC
                </span>
                <span className="text-[10px] sm:text-xs font-mono font-semibold text-amber-200 mt-0.5">
                  2026
                </span>
              </div>
            </div>
          </div>

          {/* Golden Ceremonial Scissors */}
          <div
            className={`absolute z-20 -top-4 flex items-center justify-center transition-all duration-500 ${
              phase === "ribbon"
                ? "translate-y-0 scale-105 opacity-100"
                : phase === "cut"
                ? "translate-y-4 scale-90 opacity-100"
                : "opacity-0 scale-75"
            }`}
          >
            <div className="p-2.5 rounded-full bg-slate-950/95 border-2 border-amber-300 shadow-[0_0_30px_rgba(245,158,11,0.9)]">
              <Scissors
                className={`w-6 h-6 text-amber-300 transition-transform duration-200 ${
                  phase === "cut" ? "-rotate-12 scale-90" : "-rotate-45"
                }`}
              />
            </div>
          </div>

          {/* Golden Light Burst on Snip */}
          {phase === "cut" && (
            <div className="absolute z-30 w-48 h-48 rounded-full bg-yellow-200/70 blur-xl animate-ping pointer-events-none" />
          )}
        </div>
      </div>

      {/* Top Caption During Ribbon Cut */}
      {!isCelebrating && (
        <div className="relative z-20 mb-44 text-center px-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/45 text-amber-200 text-xs font-bold uppercase tracking-widest backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Official Launch Ceremony</span>
          </div>
        </div>
      )}

      {/* Phase 2: Short Celebratory Video Clip Overlay */}
      <div
        className={`relative z-20 flex flex-col items-center justify-center text-center px-6 max-w-2xl space-y-5 transition-all duration-700 ${
          isCelebrating
            ? "opacity-100 translate-y-0 scale-100"
            : "opacity-0 translate-y-6 scale-95 pointer-events-none"
        }`}
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-xs font-mono font-bold uppercase tracking-widest backdrop-blur-md">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>Portal Unlocked • Officially Live</span>
        </div>

        <img
          src="/logo-footer.png"
          alt="Methum Constructions"
          className="h-16 sm:h-20 w-auto object-contain drop-shadow-[0_0_30px_rgba(245,158,11,0.45)]"
        />

        <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
          Welcome to{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-200">
            Methum Constructions
          </span>
        </h2>

        <p className="text-xs sm:text-sm text-slate-300 max-w-lg">
          CIDA Grade C7 Civil Engineering, Highway Construction &amp; Heavy Machinery Fleet
        </p>

        <div className="w-52 h-1 bg-white/15 rounded-full overflow-hidden">
          {phase === "celebrate" && (
            <div
              className="h-full bg-gradient-to-r from-amber-600 via-amber-400 to-yellow-200"
              style={{ animation: "reelProgress 2.6s linear forwards" }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
