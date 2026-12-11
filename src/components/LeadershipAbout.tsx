"use client";

import React from "react";
import { siteConfig } from "@/data/siteData";
import type { SiteData } from "@/lib/cmsStore";
import { useLanguage } from "@/components/LanguageContext";
import { Award, Clock, Wrench, CheckCircle2, Star } from "lucide-react";

export default function LeadershipAbout({ data = siteConfig as SiteData }: { data?: SiteData }) {
  const { lang } = useLanguage();

  const pillars = [
    {
      index: "01",
      title: lang === "si" ? "ප්‍රමිතිගත නිමාව" : "Workmanship",
      desc:
        lang === "si"
          ? "RDA සහ CIDA සිවිල් ප්‍රමිතීන්ට අනුකූලව ඉහළ ගුණාත්මකභාවයෙන් යුතු ඉදිකිරීම්."
          : "Strict adherence to RDA & CIDA civil engineering specifications.",
      Icon: Award,
    },
    {
      index: "02",
      title: lang === "si" ? "විශ්වාසනීයත්වය" : "Reliability",
      desc:
        lang === "si"
          ? "නියමිත කාලසීමාවට 100% ව්‍යාපෘති නිම කර භාරදීමේ තහවුරු කළ වාර්තාව."
          : "Proven track record of 100% on-time project handover.",
      Icon: Clock,
    },
    {
      index: "03",
      title: lang === "si" ? "නවීන යන්ත්‍ර සූත්‍ර" : "In-House Fleet",
      desc:
        lang === "si"
          ? "ඕනෑම අවස්ථාවක යෙදවීමට සූදානම් අපගේම බර යන්ත්‍රෝපකරණ ඇණිය."
          : "Company-owned heavy plant fleet ready for immediate mobilization.",
      Icon: Wrench,
    },
  ];

  return (
    <section
      id="about"
      className="scroll-mt-28 relative max-w-7xl mx-auto px-4 md:px-8 py-16 sm:py-20 space-y-12 overflow-hidden"
    >
      {/* Subtle Ambient Glow */}
      <div className="absolute top-1/2 left-0 -translate-y-1/2 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Column: Corporate Legacy */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[11px] font-mono font-bold uppercase tracking-widest">
            <span>01 //</span>
            <span>{lang === "si" ? "අපගේ අත්දැකීම් සහ දැක්ම" : "Our Experience & Vision"}</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight leading-tight">
            {lang === "si"
              ? "දශකයකට වැඩි සිවිල් ඉදිකිරීම් හා යටිතල පහසුකම් පළපුරුද්ද"
              : "Over a Decade of Solid Civil & Infrastructure Experience"}
          </h2>

          <p className="text-slate-300 text-sm sm:text-[15px] leading-relaxed">
            Registered officially as Methum Construction, our operations represent more than 10 years of active field experience in civil road contracting, municipal drainage systems, and government building construction across Monaragala and the Uva province.
          </p>

          <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
            From executing provincial road metalling and second-coat bitumen tarring to upgrading District Secretariat facilities and maintaining an active heavy plant machinery fleet, we deliver high-reliability civil infrastructure conforming to national standards.
          </p>

          {/* Architectural Hairline Core Values Strip */}
          <div className="rounded-2xl border border-white/10 bg-[#0b1120]/70 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-white/10 overflow-hidden">
            {pillars.map(({ index, title, desc, Icon }) => (
              <div key={index} className="p-4 space-y-2 hover:bg-white/[0.02] transition">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-amber-400/80 font-bold">
                    {index}
                  </span>
                  <Icon className="w-4 h-4 text-amber-400" />
                </div>
                <div className="text-white font-bold text-sm">{title}</div>
                <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Founder's Message Card with Architectural Corner Crosshairs */}
        <div className="lg:col-span-6">
          <div className="relative bg-gradient-to-br from-[#0f172a] via-[#0a0f1d] to-[#070b14] border border-amber-500/25 rounded-3xl p-7 md:p-10 shadow-2xl">
            {/* Precision Crosshair Corner Ticks */}
            <span className="absolute top-3 left-3 text-[10px] font-mono text-amber-500/40 select-none">+</span>
            <span className="absolute top-3 right-3 text-[10px] font-mono text-amber-500/40 select-none">+</span>
            <span className="absolute bottom-3 left-3 text-[10px] font-mono text-amber-500/40 select-none">+</span>
            <span className="absolute bottom-3 right-3 text-[10px] font-mono text-amber-500/40 select-none">+</span>

            <div className="text-6xl text-amber-500/15 font-serif leading-none absolute top-6 right-8 select-none">
              “
            </div>

            <div className="space-y-5 relative z-10">
              <div className="text-[11px] font-mono font-bold uppercase tracking-widest text-amber-400">
                {lang === "si" ? "නිර්මාතෘගේ පණිවිඩය" : "Message from the Founder"}
              </div>

              <blockquote className="text-slate-200 text-sm md:text-base leading-relaxed italic">
                &ldquo;{data.leadership.message}&rdquo;
              </blockquote>

              <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[10px] font-mono font-bold uppercase tracking-wider mb-1">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    <span>Executive Leadership</span>
                  </div>
                  <h4 className="font-extrabold text-white text-lg sm:text-xl tracking-tight">
                    {data.leadership.directorName}
                  </h4>
                  <p className="text-xs sm:text-sm text-amber-400 font-bold">
                    {data.leadership.title}
                  </p>
                  <p className="text-xs text-slate-400">
                    {data.company.name} • Badalkumbura, Monaragala
                  </p>
                  <p className="text-[11px] font-mono text-slate-500 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 pt-0.5">
                    <span className="whitespace-nowrap">{data.company.cidaGrading}</span>
                    <span>• Reg: {data.company.cidaRegNo}</span>
                    <span>• {data.company.businessRegistration}</span>
                  </p>
                </div>

                {/* Owner Executive Portrait */}
                <div className="relative shrink-0 self-start sm:self-center">
                  <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden border border-amber-500/60 shadow-2xl shadow-amber-500/15 bg-slate-900 ring-4 ring-amber-500/10 group">
                    <img
                      src={data.leadership.image}
                      alt={`${data.leadership.directorName} - Founder & Proprietor`}
                      className="w-full h-full object-cover group-hover:scale-[1.45] transition duration-500"
                      style={{ transform: "scale(1.36)", transformOrigin: "50% 20%" }}
                    />
                  </div>
                  <div className="absolute -bottom-2 -right-2 px-2.5 py-1 rounded-lg bg-amber-500 text-slate-950 font-black text-[10px] font-mono uppercase tracking-wider shadow-lg border border-[#070b14] flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>FOUNDER</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Architectural Engineering Spec Ticker */}
      <div className="-mx-4 md:-mx-8 pt-6 relative overflow-hidden select-none group">
        <div className="absolute inset-y-0 left-0 w-16 sm:w-32 bg-gradient-to-r from-[#070b14] to-transparent z-10 pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-16 sm:w-32 bg-gradient-to-l from-[#070b14] to-transparent z-10 pointer-events-none" />

        <div className="border-y border-white/10 py-3.5 bg-[#0b1120]/60 backdrop-blur-sm">
          <div className="flex w-max whitespace-nowrap animate-kinetic-left group-hover:[animation-play-state:paused] text-xl sm:text-3xl md:text-4xl font-black font-mono tracking-widest">
            {[0, 1].map((dup) => (
              <span key={dup} className="flex items-center gap-6 sm:gap-8 shrink-0 pr-6 sm:pr-8">
                <span className="text-stroke-amber-bold">METHUM CONSTRUCTION</span>
                <span className="text-amber-500/60 text-sm">//</span>
                <span className="text-white/90 tracking-tight">CIVIL ENGINEERING</span>
                <span className="text-amber-500/60 text-sm">//</span>
                <span className="text-stroke-amber-bold">CIDA GRADE C7</span>
                <span className="text-amber-500/60 text-sm">//</span>
                <span className="text-amber-400 tracking-tight">HEAVY PLANT FLEET</span>
                <span className="text-amber-500/60 text-sm">//</span>
                <span className="text-stroke-amber-bold">BADALKUMBURA</span>
                <span className="text-amber-500/60 text-sm">//</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
