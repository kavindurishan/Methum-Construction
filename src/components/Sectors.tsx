"use client";

import React from "react";
import Link from "next/link";
import { siteConfig } from "@/data/siteData";
import type { SiteData } from "@/lib/cmsStore";
import { useLanguage } from "@/components/LanguageContext";
import {
  ArrowRight,
  Building2,
  Landmark,
  Route,
  Shield,
  Truck,
  CheckCircle2,
} from "lucide-react";

export default function Sectors({ data = siteConfig as SiteData }: { data?: SiteData }) {
  const { lang } = useLanguage();

  const iconForDivision = (id: string) => {
    if (id === "roads") return Route;
    if (id === "buildings") return Building2;
    return Truck;
  };

  const roadDivision = data.divisions.find((d) => d.id === "roads");
  const buildingDivision = data.divisions.find((d) => d.id === "buildings");
  const machineryDivision = data.divisions.find((d) => d.id === "machinery");
  const civilDivisions = [roadDivision, buildingDivision].filter(Boolean);

  const clientDomains = [
    {
      index: "CLIENT // 01",
      title:
        lang === "si"
          ? "රාජ්‍ය හා පරිපාලන ගොඩනැගිලි"
          : "Government & Administrative Buildings",
      desc: "District Secretariats, Divisional Secretariats, and Pradeshiya Sabha capital infrastructure projects.",
      Icon: Landmark,
    },
    {
      index: "CLIENT // 02",
      title:
        lang === "si"
          ? "මාර්ග සහ යටිතල පහසුකම් සංවර්ධනය"
          : "Road & Infrastructure Development",
      desc: "PRDA and Private Road Metalling, Bitumen Paving, Concrete Surfaces, and Flood Drainage.",
      Icon: Route,
    },
    {
      index: "CLIENT // 03",
      title:
        lang === "si"
          ? "නීතිය හා මහජන පහසුකම් ගොඩනැගිලි"
          : "Law Enforcement & Public Facilities",
      desc: "Police Stations, Sacred City Pilgrims Rests, and Official Staff Quarters Refurbishment.",
      Icon: Shield,
    },
  ];

  return (
    <section
      id="sectors"
      className="scroll-mt-28 relative max-w-7xl mx-auto px-4 md:px-8 py-16 sm:py-20 space-y-12 overflow-hidden"
    >
      {/* Subtle CAD Blueprint Grid */}
      <div className="absolute inset-0 z-0 bg-cad-grid animate-grid-drift opacity-60 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-b from-[#070b14] via-transparent to-[#070b14]" />
        <div className="absolute inset-0 bg-radial from-transparent via-[#070b14]/75 to-[#070b14]" />
        <div className="absolute top-4 right-8 text-[10px] font-mono text-amber-500/35 tracking-wider select-none hidden md:block">
          CAD SPEC: RDA/CIDA-C6 • GRID REF 081.2294° E
        </div>
      </div>

      <div className="relative z-10 space-y-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <div className="text-[11px] font-mono font-bold uppercase tracking-widest text-amber-400">
              02 // {lang === "si" ? "ඉංජිනේරු හැකියාවන්" : "Engineering Capabilities"}
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-white mt-1.5 tracking-tight">
              {lang === "si" ? "ප්‍රධාන මෙහෙයුම් අංශ" : "Core Operational Sectors"}
            </h2>
            <p className="text-slate-400 text-sm mt-2 max-w-2xl leading-relaxed">
              From regional road metalling and tarring contracts to institutional building infrastructure and heavy plant machinery hire, Methum Construction delivers end-to-end execution.
            </p>
          </div>

          <Link
            href="/#contact"
            className="text-xs font-mono font-bold text-amber-400 hover:text-amber-300 inline-flex items-center gap-1.5 transition self-start md:self-end border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 rounded-lg"
          >
            <span>Request Technical Scope &amp; BOQ</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Asymmetric Bento Grid (7 cols Civil Stack + 5 cols Featured Machinery Fleet) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Bento Stack: Roads + Buildings */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            {civilDivisions.map((division, idx) => {
              if (!division) return null;
              const Icon = iconForDivision(division.id);

              return (
                <div
                  key={division.id}
                  className="relative rounded-2xl p-6 sm:p-7 bg-[#0b1120]/90 border border-white/10 hover:border-amber-500/40 transition duration-300 flex flex-col justify-between gap-5 group"
                >
                  {/* Top Meta Row */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <span className="inline-flex items-center gap-2 text-[10px] font-mono font-bold text-amber-400 tracking-widest uppercase">
                        <span>SECTOR 0{idx + 1}</span>
                        <span className="text-white/20">•</span>
                        <span className="text-slate-400">CIVIL INFRASTRUCTURE</span>
                      </span>
                      <h3 className="text-xl sm:text-2xl font-extrabold text-white group-hover:text-amber-400 transition">
                        {division.title}
                      </h3>
                    </div>

                    <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400 shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>

                  <p className="text-slate-400 text-sm leading-relaxed">
                    {division.description}
                  </p>

                  {/* 2-Column Compact Capabilities */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-4 border-t border-white/10">
                    {division.capabilities.map((cap, cIdx) => (
                      <div
                        key={cIdx}
                        className="flex items-start gap-2 text-xs text-slate-300 font-medium"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                        <span>{cap}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <Link
                      href="/#projects"
                      className="inline-flex items-center gap-2 text-xs font-bold text-amber-400 hover:text-amber-300 transition group/link"
                    >
                      <span>View Project Case Studies</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover/link:translate-x-1 transition" />
                    </Link>
                    <span className="text-[10px] font-mono text-slate-500 uppercase">
                      RDA / CIDA Spec
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Bento Feature Card: Heavy Equipment Fleet */}
          {machineryDivision && (
            <div className="lg:col-span-5 relative rounded-2xl p-6 sm:p-8 bg-gradient-to-b from-[#111c35] via-[#0c1426] to-[#080d18] border border-amber-500/40 hover:border-amber-400 transition duration-300 flex flex-col justify-between gap-6 overflow-hidden group shadow-2xl shadow-amber-500/5">
              {/* Architectural Diagonal Hatch Top Accent */}
              <div className="absolute top-0 inset-x-0 h-20 bg-hazard-hatch opacity-60 pointer-events-none" />
              <span className="absolute top-3 left-3 text-[10px] font-mono text-amber-500/50 select-none">+</span>
              <span className="absolute top-3 right-3 text-[10px] font-mono text-amber-500/50 select-none">+</span>

              <div className="relative z-10 space-y-5">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-md bg-amber-500 text-slate-950 text-[10px] font-mono font-black uppercase tracking-wider">
                    Commercial Fleet Division
                  </span>
                  <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-amber-400">
                    <Truck className="w-5 h-5" />
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-mono text-amber-400/80 uppercase tracking-widest">
                    SECTOR 03 • PLANT &amp; EQUIPMENT
                  </span>
                  <h3 className="text-2xl font-black text-white mt-1 leading-tight group-hover:text-amber-400 transition">
                    {machineryDivision.title}
                  </h3>
                </div>

                <p className="text-slate-300 text-sm leading-relaxed">
                  {machineryDivision.description}
                </p>

                {/* Fleet Highlight Strip */}
                <div className="rounded-xl border border-white/10 bg-[#070b14]/70 p-4 space-y-2.5">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                    Active Yard Dispatch Lineup
                  </div>
                  {machineryDivision.capabilities.map((cap, cIdx) => (
                    <div
                      key={cIdx}
                      className="flex items-center gap-2.5 text-xs text-slate-200 font-medium"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                      <span>{cap}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="relative z-10 space-y-3 pt-4 border-t border-white/10">
                <Link
                  href="/#machinery"
                  className="w-full py-3.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black uppercase tracking-wider text-center transition flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20"
                >
                  <span>Access Machinery Fleet (Rent / Sale)</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/#estimator"
                  className="w-full py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-xs font-bold text-center transition block"
                >
                  Calculate Hire Estimate →
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Who We Work With: Architectural Hairline 3-Column Strip */}
        <div className="space-y-4 pt-2">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-amber-400 font-bold">
                Clientele &amp; Domain Focus
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-white mt-0.5">
                {lang === "si" ? "අප සේවය සපයන අංශ" : "Who We Work With / Sectors We Serve"}
              </h3>
            </div>
            <p className="text-xs text-slate-400 max-w-md">
              Trusted by public authorities, provincial road agencies, and private sector developers.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0b1120]/80 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/10 overflow-hidden">
            {clientDomains.map(({ index, title, desc, Icon }) => (
              <div
                key={index}
                className="p-6 space-y-3 hover:bg-white/[0.02] transition"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">
                    {index}
                  </span>
                  <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-400 flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <h4 className="text-base font-bold text-white">{title}</h4>
                <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
