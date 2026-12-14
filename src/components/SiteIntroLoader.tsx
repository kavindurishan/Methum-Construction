"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { usePathname } from "next/navigation";

export const INTRO_TRIGGER_EVENT = "methum:trigger-intro";

export default function SiteIntroLoader() {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/admin") ?? false;

  // Render active from SSR byte 0 so the underlying site NEVER flashes before the intro video plays
  const [isActive, setIsActive] = useState(!isAdminRoute);
  const [isDismissing, setIsDismissing] = useState(false);
  const isActiveRef = useRef(!isAdminRoute);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const timersRef = useRef<{
    dismiss?: ReturnType<typeof setTimeout>;
    remove?: ReturnType<typeof setTimeout>;
    safety?: ReturnType<typeof setTimeout>;
  }>({});

  const clearTimers = useCallback(() => {
    if (timersRef.current.dismiss) clearTimeout(timersRef.current.dismiss);
    if (timersRef.current.remove) clearTimeout(timersRef.current.remove);
    if (timersRef.current.safety) clearTimeout(timersRef.current.safety);
    timersRef.current = {};
  }, []);

  const scheduleDismiss = useCallback(
    (playDurationMs = 1900) => {
      if (timersRef.current.dismiss) clearTimeout(timersRef.current.dismiss);
      if (timersRef.current.remove) clearTimeout(timersRef.current.remove);

      timersRef.current.dismiss = setTimeout(() => {
        setIsDismissing(true);
        if (typeof document !== "undefined") {
          document.documentElement.style.overflow = "";
        }
      }, playDurationMs);

      timersRef.current.remove = setTimeout(() => {
        isActiveRef.current = false;
        setIsActive(false);
        if (typeof document !== "undefined") {
          document.documentElement.style.overflow = "";
        }
      }, playDurationMs + 550);
    },
    []
  );

  const playIntro = useCallback(() => {
    clearTimers();
    isActiveRef.current = true;
    setIsActive(true);
    setIsDismissing(false);

    if (typeof document !== "undefined") {
      document.documentElement.style.overflow = "hidden";
    }

    const vid = videoRef.current;
    if (vid) {
      vid.currentTime = 0;
      const p = vid.play();
      if (p !== undefined) {
        p.catch(() => {
          // Autoplay blocked or delayed — fallback timer below handles reveal smoothly
        });
      }
    }

    // Start standard intro duration; also enforce a hard safety cap so site never hangs
    scheduleDismiss(2000);
    timersRef.current.safety = setTimeout(() => {
      setIsDismissing(true);
      if (typeof document !== "undefined") {
        document.documentElement.style.overflow = "";
      }
      setTimeout(() => {
        isActiveRef.current = false;
        setIsActive(false);
      }, 500);
    }, 3400);
  }, [clearTimers, scheduleDismiss]);

  useEffect(() => {
    let skipOnce = false;
    try {
      if (
        window.__methumSkipIntroOnce ||
        window.__methumLaunchRevealActive ||
        sessionStorage.getItem("methum_skip_intro_once") === "1"
      ) {
        skipOnce = true;
        window.__methumSkipIntroOnce = false;
        sessionStorage.removeItem("methum_skip_intro_once");
      }
    } catch {}

    if (isAdminRoute || skipOnce) {
      clearTimers();
      isActiveRef.current = false;
      setIsActive(false);
      if (typeof document !== "undefined") {
        document.documentElement.style.overflow = "";
      }
      if (isAdminRoute) return;
    } else {
      playIntro();
    }

    const handleTrigger = () => {
      if (!isActiveRef.current) {
        playIntro();
      }
    };

    window.addEventListener(INTRO_TRIGGER_EVENT, handleTrigger);
    return () => {
      window.removeEventListener(INTRO_TRIGGER_EVENT, handleTrigger);
      clearTimers();
      if (typeof document !== "undefined") {
        document.documentElement.style.overflow = "";
      }
    };
  }, [isAdminRoute, playIntro, clearTimers]);

  if (isAdminRoute || !isActive) return null;

  const handleSkip = () => {
    clearTimers();
    setIsDismissing(true);
    if (typeof document !== "undefined") {
      document.documentElement.style.overflow = "";
    }
    timersRef.current.remove = setTimeout(() => {
      isActiveRef.current = false;
      setIsActive(false);
    }, 350);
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
      {/* Background Cinematic Intro Video */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none bg-[#070b14]">
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          poster="/hero-banner.jpg"
          onPlaying={() => {
            // Once video frames actively start rendering, ensure full 1.8s playback before opening site
            if (!isDismissing) {
              scheduleDismiss(1800);
            }
          }}
          className="w-full h-full object-cover filter brightness-[0.45] contrast-115 scale-105 transition duration-700"
        >
          <source src="/hero-video.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-[#070b14]/55 backdrop-blur-[1px]" />
        <div className="absolute inset-0 bg-radial from-transparent via-[#070b14]/70 to-[#070b14]" />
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
        <div className="w-44 h-[2px] bg-white/15 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 animate-[reelProgress_1.9s_ease-out_forwards]" />
        </div>
      </div>
    </div>
  );
}
