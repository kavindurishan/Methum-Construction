"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";

export const INTRO_TRIGGER_EVENT = "methum:trigger-intro";

export default function SiteIntroLoader() {
  const [mounted, setMounted] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [isDismissing, setIsDismissing] = useState(false);
  const isActiveRef = useRef(true);
  const timersRef = useRef<{ dismiss?: ReturnType<typeof setTimeout>; remove?: ReturnType<typeof setTimeout> }>({});

  const clearTimers = useCallback(() => {
    if (timersRef.current.dismiss) clearTimeout(timersRef.current.dismiss);
    if (timersRef.current.remove) clearTimeout(timersRef.current.remove);
    timersRef.current = {};
  }, []);

  const playIntro = useCallback(() => {
    clearTimers();
    isActiveRef.current = true;
    setIsActive(true);
    setIsDismissing(false);

    timersRef.current.dismiss = setTimeout(() => {
      setIsDismissing(true);
    }, 1500);

    timersRef.current.remove = setTimeout(() => {
      isActiveRef.current = false;
      setIsActive(false);
    }, 2100);
  }, [clearTimers]);

  // Initial Page Load, Browser Refresh (F5), and Launch Unlock Trigger
  useEffect(() => {
    setMounted(true);
    playIntro();

    const handleTrigger = () => {
      if (!isActiveRef.current) {
        playIntro();
      }
    };

    window.addEventListener(INTRO_TRIGGER_EVENT, handleTrigger);
    return () => {
      window.removeEventListener(INTRO_TRIGGER_EVENT, handleTrigger);
      clearTimers();
    };
  }, [playIntro, clearTimers]);

  if (!mounted || !isActive) return null;

  const handleSkip = () => {
    clearTimers();
    setIsDismissing(true);
    timersRef.current.remove = setTimeout(() => {
      isActiveRef.current = false;
      setIsActive(false);
    }, 300);
  };

  return (
    <div
      onClick={handleSkip}
      className={`fixed inset-0 z-[100] bg-[#070b14] text-white flex flex-col items-center justify-center p-6 select-none cursor-pointer transition-all duration-500 ease-out ${
        isDismissing
          ? "opacity-0 blur-lg scale-105 pointer-events-none"
          : "opacity-100 blur-none scale-100 pointer-events-auto"
      }`}
    >
      {/* Background Cinematic Video Asset (Dark Vignette Overlay) */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <video
          autoPlay
          loop
          muted
          playsInline
          poster="/hero-banner.jpg"
          className="w-full h-full object-cover filter brightness-[0.3] contrast-125 scale-105 transition duration-700"
        >
          <source src="/hero-video.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-[#070b14]/65 backdrop-blur-[1px]" />
        <div className="absolute inset-0 bg-radial from-transparent via-[#070b14]/75 to-[#070b14]" />
      </div>

      {/* Background Ambient Amber Glow */}
      <div
        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[480px] sm:w-[600px] h-[480px] sm:h-[600px] bg-amber-500/20 rounded-full blur-[130px] pointer-events-none transition-all duration-700 ease-out z-0 ${
          isDismissing ? "scale-150 opacity-0" : "scale-100 opacity-100"
        }`}
      />

      {/* Architectural Dot Grid */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.06] bg-arch-dots z-0"
        aria-hidden="true"
      />

      {/* Center Brand Emblem */}
      <div
        className={`relative z-10 flex flex-col items-center justify-center text-center px-4 space-y-4 transition-all duration-500 ease-out ${
          isDismissing
            ? "scale-110 blur-md opacity-0"
            : "scale-100 blur-none opacity-100"
        }`}
      >
        <img
          src="/logo-intro.png"
          alt="Methum Construction"
          className="h-28 sm:h-36 md:h-40 w-auto object-contain filter drop-shadow-[0_0_35px_rgba(245,158,11,0.45)] transition duration-300"
        />
        <div className="w-40 h-[2px] bg-white/15 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 animate-[reelProgress_1.5s_ease-out_forwards]" />
        </div>
      </div>
    </div>
  );
}
