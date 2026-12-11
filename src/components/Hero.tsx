"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { siteConfig } from "@/data/siteData";
import type { SiteData } from "@/lib/cmsStore";
import { useLanguage } from "@/components/LanguageContext";
import { ArrowRight, Calculator, Play, Truck } from "lucide-react";

interface HeroVideoClip {
  id: string;
  src: string;
  label: string;
  tag: string;
  title: string;
  desc: string;
}

const HERO_PLAYLIST: HeroVideoClip[] = [
  {
    id: "clip-excavator",
    src: "/hero-video-1.mp4",
    label: "Excavator Earthworks",
    tag: "EARTHWORKS & TRENCHING",
    title: "Heavy Excavator Precision Digging",
    desc: "Site preparation, foundation excavation & slope stabilization",
  },
  {
    id: "clip-infrastructure",
    src: "/hero-video-2.mp4",
    label: "Civil Operations",
    tag: "CIVIL INFRASTRUCTURE",
    title: "Civil Engineering Site Operations",
    desc: "Commercial roadway subgrade & plant mobilization",
  },
  {
    id: "clip-paving",
    src: "/hero-video-3.mp4",
    label: "Highway Paving",
    tag: "BITUMEN & ASPHALT",
    title: "Highway Asphalt Metalling & Compaction",
    desc: "Single & second-coat tarring with heavy vibratory compaction",
  },
];

export default function Hero({ data = siteConfig as SiteData }: { data?: SiteData }) {
  const { lang } = useLanguage();
  const [currentIdx, setCurrentIdx] = useState(0);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  const handleVideoEnded = (endedIdx: number) => {
    if (endedIdx === currentIdx) {
      setCurrentIdx((prev) => (prev + 1) % HERO_PLAYLIST.length);
    }
  };

  useEffect(() => {
    const activeVideo = videoRefs.current[currentIdx];
    if (activeVideo) {
      activeVideo.currentTime = 0;
      const playPromise = activeVideo.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Handled gracefully if browser policy blocks instant autoplay
        });
      }
    }

    const pauseTimer = setTimeout(() => {
      videoRefs.current.forEach((vid, idx) => {
        if (idx !== currentIdx && vid) {
          vid.pause();
        }
      });
    }, 1000);

    return () => clearTimeout(pauseTimer);
  }, [currentIdx]);

  const activeClip = HERO_PLAYLIST[currentIdx];

  return (
    <section
      id="home"
      className="relative min-h-[700px] lg:min-h-[800px] flex items-end lg:items-center border-b border-white/10 overflow-hidden"
    >
      {/* Multi-Video Sequential Playlist */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        {HERO_PLAYLIST.map((clip, index) => {
          const isActive = currentIdx === index;
          return (
            <video
              key={clip.id}
              ref={(el) => {
                videoRefs.current[index] = el;
              }}
              autoPlay={index === 0}
              muted
              playsInline
              poster="/hero-banner.jpg"
              preload="auto"
              onEnded={() => handleVideoEnded(index)}
              className={`absolute inset-0 w-full h-full object-cover object-right sm:object-[75%_center] lg:object-[82%_center] filter brightness-[0.72] contrast-[1.12] saturate-[1.1] transition-opacity duration-1000 ease-in-out ${
                isActive ? "opacity-100 z-0" : "opacity-0 -z-10 pointer-events-none"
              }`}
            >
              <source src={clip.src} type="video/mp4" />
            </video>
          );
        })}

        {/* Fallback Static Image */}
        <img
          src="/hero-banner.jpg"
          alt="Methum Construction Hero Infrastructure"
          className="w-full h-full object-cover object-right filter brightness-[0.4] contrast-125 -z-20 pointer-events-none absolute inset-0"
        />

        {/* Multilayer Atmospheric Gradients */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#070b14] via-[#070b14]/88 via-40% to-[#070b14]/25 pointer-events-none z-[1]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070b14] via-[#070b14]/45 to-transparent pointer-events-none z-[1]" />
        <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-[#070b14]/85 via-transparent to-transparent pointer-events-none z-[1]" />
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 pt-28 pb-12 sm:pt-36 sm:pb-16 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
          {/* Left Column: Editorial Headline + CTAs */}
          <div className="lg:col-span-8 space-y-6">
            {/* Accreditation Monospace Spec Pill */}
            <div className="inline-flex flex-wrap items-center gap-2.5 px-3.5 py-1.5 rounded-lg bg-[#0b1120]/80 border border-amber-500/30 text-amber-300 text-[11px] font-mono tracking-wider uppercase backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              <span className="whitespace-nowrap font-bold">{data.company.cidaGrading}</span>
              <span className="text-white/20">|</span>
              <span className="whitespace-nowrap text-slate-300">
                REG: {data.company.cidaRegNo}
              </span>
              <span className="text-white/20 hidden sm:inline">|</span>
              <span className="whitespace-nowrap text-slate-400 hidden sm:inline">
                {data.company.businessRegistration}
              </span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-[64px] font-black text-white tracking-tight leading-[1.06] drop-shadow-lg">
              {lang === "si" ? (
                <>
                  ජාතික යටිතල පහසුකම් <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-200">
                    විශ්වාසනීයව ගොඩනගන්නෝ
                  </span>
                </>
              ) : (
                <>
                  Engineering Sri Lanka&apos;s <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-200">
                    Vital Infrastructure
                  </span>
                </>
              )}
            </h1>

            {/* Subheading */}
            <p className="text-slate-300 text-sm sm:text-base lg:text-lg max-w-2xl font-normal leading-relaxed">
              {lang === "si"
                ? "මාර්ග ඉදිකිරීම්, තාර දැමීම, කොන්ක්‍රීට් මාර්ග, රාජ්‍ය හා වාණිජ ගොඩනැගිලි ඉදිකිරීම් සහ බර යන්ත්‍රෝපකරණ කුලියට දීම හා විකිණීම සඳහා CIDA Grade C6 බලයලත් ඉංජිනේරු ආයතනය."
                : "Specializing in roadway metalling, second-coat bitumen tarring, rigid concrete pavements, institutional facilities, and reliable heavy plant machinery rental and sales."}
            </p>

            {/* Action CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/#projects"
                className="px-6 py-3.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm tracking-wider uppercase rounded-xl shadow-xl shadow-amber-500/20 transition inline-flex items-center gap-2 group"
              >
                <span>{lang === "si" ? "ව්‍යාපෘති නරඹන්න" : "Explore Projects"}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
              </Link>

              <Link
                href="/#machinery"
                className="px-5 py-3.5 bg-[#0b1120]/90 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm rounded-xl border border-white/15 backdrop-blur-md transition inline-flex items-center gap-2"
              >
                <Truck className="w-4 h-4 text-amber-400" />
                <span>{lang === "si" ? "යන්ත්‍ර සූත්‍ර (Rent / Buy)" : "Machinery Fleet"}</span>
              </Link>

              <Link
                href="/#estimator"
                className="px-5 py-3.5 bg-white/5 hover:bg-white/10 text-amber-300 font-bold text-xs sm:text-sm rounded-xl border border-amber-500/30 backdrop-blur-md transition inline-flex items-center gap-2"
              >
                <Calculator className="w-4 h-4" />
                <span>{lang === "si" ? "මිල ඇස්තමේන්තුව" : "Quick Estimator"}</span>
              </Link>
            </div>
          </div>

          {/* Right Column: Live Site Reel Switcher (Surfaces HERO_PLAYLIST metadata) */}
          <div className="lg:col-span-4">
            <div className="rounded-2xl bg-[#0b1120]/80 backdrop-blur-xl border border-white/10 p-4 space-y-3 shadow-2xl">
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-slate-400">
                <span className="inline-flex items-center gap-1.5 text-amber-400 font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                  LIVE SITE REEL
                </span>
                <span>
                  0{currentIdx + 1} / 0{HERO_PLAYLIST.length}
                </span>
              </div>

              <div className="space-y-1">
                <div className="text-[10px] font-mono text-amber-400/90 uppercase tracking-wider">
                  {activeClip.tag}
                </div>
                <div className="text-sm font-bold text-white leading-snug">
                  {activeClip.title}
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {activeClip.desc}
                </p>
              </div>

              {/* Clip Selector Buttons */}
              <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-white/10">
                {HERO_PLAYLIST.map((clip, idx) => {
                  const active = idx === currentIdx;
                  return (
                    <button
                      key={clip.id}
                      type="button"
                      onClick={() => setCurrentIdx(idx)}
                      className={`text-left px-2.5 py-2 rounded-lg border transition cursor-pointer ${
                        active
                          ? "bg-amber-500/15 border-amber-500/50 text-amber-300"
                          : "bg-white/[0.03] border-white/5 text-slate-400 hover:text-white hover:bg-white/[0.07]"
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono font-bold">
                        <span>0{idx + 1}</span>
                        {active && <Play className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />}
                      </div>
                      <div className="text-[10px] font-semibold truncate mt-0.5">
                        {clip.label}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Architectural Hairline Stats Ribbon */}
        <div className="mt-10 rounded-2xl border border-white/10 bg-[#0b1120]/70 backdrop-blur-xl grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/10 overflow-hidden">
          {data.stats.map((stat, idx) => (
            <div key={idx} className="px-5 py-4 flex flex-col justify-between gap-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">
                  0{idx + 1} // SPEC
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500/60" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-amber-400 tracking-tight">
                {stat.value}
              </div>
              <div className="text-xs text-slate-300 font-medium">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
