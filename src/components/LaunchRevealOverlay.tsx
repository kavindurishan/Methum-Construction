"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Scissors, Sparkles } from "lucide-react";
import { INTRO_TRIGGER_EVENT } from "@/components/SiteIntroLoader";

export const LAUNCH_REVEAL_EVENT = "methum:launch-reveal";

type Phase = "idle" | "ribbon" | "cut" | "celebrate" | "closing";

declare global {
  interface Window {
    __methumLaunchRevealActive?: boolean;
  }
}

export default function LaunchRevealOverlay() {
  const [phase, setPhase] = useState<Phase>("idle");
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  }, []);

  const finishReveal = useCallback(() => {
    clearAllTimers();
    setPhase("closing");
    window.dispatchEvent(new CustomEvent(INTRO_TRIGGER_EVENT));

    const endTimer = setTimeout(() => {
      window.__methumLaunchRevealActive = false;
      setPhase("idle");
    }, 350);
    timersRef.current.push(endTimer);
  }, [clearAllTimers]);

  const startReveal = useCallback(() => {
    if (window.__methumLaunchRevealActive) return;
    window.__methumLaunchRevealActive = true;
    clearAllTimers();
    setPhase("ribbon");

    // 0.85s: Scissors snip the red ribbon -> golden flash + split
    timersRef.current.push(
      setTimeout(() => {
        setPhase("cut");
      }, 850)
    );

    // 1.55s: Transition to celebratory highlight video clip
    timersRef.current.push(
      setTimeout(() => {
        setPhase("celebrate");
      }, 1550)
    );

    // 4.15s: Hand off smoothly to SiteIntroLoader -> Website
    timersRef.current.push(
      setTimeout(() => {
        finishReveal();
      }, 4150)
    );
  }, [clearAllTimers, finishReveal]);

  useEffect(() => {
    window.addEventListener(LAUNCH_REVEAL_EVENT, startReveal);
    return () => {
      window.removeEventListener(LAUNCH_REVEAL_EVENT, startReveal);
      clearAllTimers();
      window.__methumLaunchRevealActive = false;
    };
  }, [startReveal, clearAllTimers]);

  if (phase === "idle") return null;

  const isRibbonSplit = phase === "cut" || phase === "celebrate" || phase === "closing";
  const isCelebrating = phase === "celebrate" || phase === "closing";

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

      {/* Ambient Crimson & Amber Glow */}
      <div
        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full blur-[140px] pointer-events-none transition-all duration-700 z-0 ${
          isCelebrating ? "bg-amber-500/25 scale-110" : "bg-red-600/20 scale-100"
        }`}
      />

      {/* Skip Button */}
      <button
        onClick={finishReveal}
        className="absolute top-5 right-5 z-40 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold tracking-wide text-slate-200 backdrop-blur-md transition cursor-pointer"
      >
        Skip →
      </button>

      {/* Ceremonial Red Ribbon Cut Layer */}
      <div
        className={`absolute inset-x-0 top-1/2 -translate-y-1/2 z-30 pointer-events-none transition-opacity duration-500 ${
          isCelebrating ? "opacity-0" : "opacity-100"
        }`}
      >
        <div className="relative w-full h-24 flex items-center justify-center">
          {/* Left Half of Satin Red Ribbon */}
          <div
            className={`absolute left-0 right-1/2 h-14 sm:h-16 bg-gradient-to-b from-red-500 via-red-600 to-red-800 border-y-2 border-amber-300/80 shadow-[0_10px_35px_rgba(220,38,38,0.55)] flex items-center justify-end pr-6 transition-all duration-700 ease-in-out origin-left ${
              isRibbonSplit
                ? "-translate-x-full translate-y-6 -rotate-6 opacity-0"
                : "translate-x-0 rotate-0 opacity-100"
            }`}
          >
            <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-red-300/40 to-transparent" />
          </div>

          {/* Right Half of Satin Red Ribbon */}
          <div
            className={`absolute left-1/2 right-0 h-14 sm:h-16 bg-gradient-to-b from-red-500 via-red-600 to-red-800 border-y-2 border-amber-300/80 shadow-[0_10px_35px_rgba(220,38,38,0.55)] flex items-center justify-start pl-6 transition-all duration-700 ease-in-out origin-right ${
              isRibbonSplit
                ? "translate-x-full translate-y-6 rotate-6 opacity-0"
                : "translate-x-0 rotate-0 opacity-100"
            }`}
          >
            <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-red-300/40 to-transparent" />
          </div>

          {/* Center Ceremonial Bow / Rosette */}
          <div
            className={`relative z-10 flex items-center justify-center transition-all duration-500 ${
              isRibbonSplit ? "scale-150 opacity-0" : "scale-100 opacity-100"
            }`}
          >
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-red-500 via-red-600 to-red-900 border-2 border-amber-300 shadow-[0_0_30px_rgba(245,158,11,0.5)] flex items-center justify-center">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-300 to-amber-500 flex items-center justify-center text-slate-950 font-black text-xs tracking-tighter shadow-inner">
                LIVE
              </div>
            </div>
          </div>

          {/* Golden Scissors & Cut Flash */}
          <div
            className={`absolute z-20 flex items-center justify-center transition-all duration-500 ${
              phase === "ribbon"
                ? "translate-y-0 scale-110 opacity-100"
                : phase === "cut"
                ? "-translate-y-2 scale-90 opacity-100"
                : "opacity-0 scale-75"
            }`}
          >
            <div className="p-3 rounded-full bg-slate-950/90 border-2 border-amber-400 shadow-[0_0_35px_rgba(245,158,11,0.85)]">
              <Scissors
                className={`w-7 h-7 text-amber-400 transition-transform duration-200 ${
                  phase === "cut" ? "-rotate-12 scale-90" : "-rotate-45"
                }`}
              />
            </div>
          </div>

          {/* Light Burst on Snip */}
          {phase === "cut" && (
            <div className="absolute z-30 w-44 h-44 rounded-full bg-amber-300/60 blur-xl animate-ping pointer-events-none" />
          )}
        </div>
      </div>

      {/* Top Caption During Ribbon Cut */}
      {!isCelebrating && (
        <div className="relative z-20 mb-40 text-center px-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-500/20 border border-red-400/40 text-red-200 text-xs font-bold uppercase tracking-widest backdrop-blur-md">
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
              className="h-full bg-gradient-to-r from-red-500 via-amber-400 to-yellow-300"
              style={{ animation: "reelProgress 2.6s linear forwards" }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
