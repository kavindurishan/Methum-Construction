"use client";

import React from "react";
import { siteConfig } from "@/data/siteData";
import type { SiteData } from "@/lib/cmsStore";
import { useLanguage } from "@/components/LanguageContext";
import {
  FileCheck2,
  HardHat,
  Landmark,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

export default function QualityHSE({ data = siteConfig as SiteData }: { data?: SiteData }) {
  const { lang } = useLanguage();

  const pillars = [
    {
      code: "QA // 01",
      badge: "ISO 9001:2015",
      title: "Quality Assurance & Material Integrity",
      Icon: ShieldCheck,
      desc: "Every cubic meter of asphalt, reinforced concrete, and aggregate subbase is laboratory tested. We maintain certified slump tests, cube compressive strength evaluations (25–40 MPa), and bitumen core density checks exceeding RDA standards.",
    },
    {
      code: "HSE // 02",
      badge: "ISO 45001:2018",
      title: "Zero Harm & Jobsite Safety (HSE)",
      Icon: HardHat,
      desc: "Comprehensive safety management across all highway and building sites. Mandatory PPE compliance, daily pre-shift toolbox meetings, crane rigging protocols, and trench shoring ensure zero loss-time injuries.",
    },
    {
      code: "REG // 03",
      badge: "CIDA Grade C6",
      title: "National Civil Compliance",
      Icon: FileCheck2,
      desc: "Adhering strictly to the Construction Industry Development Authority (CIDA) guidelines. Fully certified to undertake public sector highways, bridge rehabilitation, and institutional commercial structures.",
    },
  ];

  return (
    <section
      id="quality"
      className="scroll-mt-28 max-w-7xl mx-auto px-4 md:px-8 py-16 sm:py-20 space-y-10"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-amber-400">
            06 // {lang === "si" ? "ප්‍රමිති සහ ආරක්ෂාව" : "Governance & Compliance"}
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-white mt-1.5 tracking-tight">
            Quality, Health, Safety &amp; Environment (HSE)
          </h2>
        </div>
        <p className="text-slate-400 text-xs sm:text-sm max-w-md">
          Engineering excellence built on unyielding safety protocols and standardized quality control adhering to ISO and CIDA standards.
        </p>
      </div>

      {/* Architectural Hairline 3-Pillar Grid */}
      <div className="rounded-2xl border border-white/10 bg-[#0b1120]/80 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/10 overflow-hidden">
        {pillars.map(({ code, badge, title, Icon, desc }) => (
          <div
            key={code}
            className="p-6 sm:p-7 flex flex-col justify-between gap-6 hover:bg-white/[0.02] transition group"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-slate-500">{code}</span>
                  <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30 uppercase tracking-wide">
                    {badge}
                  </span>
                </div>
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-400 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
              </div>

              <h3 className="text-lg font-extrabold text-white group-hover:text-amber-400 transition">
                {title}
              </h3>

              <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
                {desc}
              </p>
            </div>

            <div className="pt-4 border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-slate-500">
              <span>Audited Annually</span>
              <span className="text-emerald-400 font-bold inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                100% Verified
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Institutional Stakeholders Strip */}
      <div className="rounded-2xl bg-[#0b1120]/70 border border-white/10 p-5 sm:p-6 space-y-4">
        <div className="text-[10px] font-mono text-slate-400 uppercase font-bold text-center tracking-widest">
          Trusted in Collaboration with Leading Institutions &amp; Authorities
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-semibold text-slate-300">
          {data.partners.map((partner, pIdx) => (
            <div
              key={pIdx}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#070b14] border border-white/10 hover:border-amber-500/40 hover:text-amber-300 transition"
            >
              <Landmark className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>{partner}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
