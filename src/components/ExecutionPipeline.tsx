"use client";

import React, { useState } from "react";
import { siteConfig } from "@/data/siteData";
import type { SiteData } from "@/lib/cmsStore";
import { useLanguage } from "@/components/LanguageContext";
import {
  ClipboardCheck,
  Compass,
  HardHat,
  MapPin,
  Radar,
  Truck,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";

interface ExecutionStep {
  id: string;
  num: string;
  title: string;
  siTitle: string;
  duration: string;
  summary: string;
  deliverables: string[];
  Icon: React.ComponentType<{ className?: string }>;
}

const EXECUTION_STEPS: ExecutionStep[] = [
  {
    id: "survey",
    num: "01",
    title: "Site Survey & BOQ Verification",
    siTitle: "භූමි පරීක්ෂාව සහ BOQ සැලසුම",
    duration: "24 – 48 Hours",
    summary:
      "Optical leveling, subgrade inspection, and transparent Bill of Quantities (BOQ) alignment with RDA / PRDA or private client consultants.",
    deliverables: [
      "Topographic & drainage gradient check",
      "Material & aggregate source confirmation",
      "Fixed milestone schedule & itemized BOQ",
    ],
    Icon: Compass,
  },
  {
    id: "mobilization",
    num: "02",
    title: "Plant & Crew Mobilization",
    siTitle: "යන්ත්‍ර සූත්‍ර සහ කාර්ය මණ්ඩලය යෙදවීම",
    duration: "Same Day – 72 Hours",
    summary:
      "Direct dispatch of company-owned excavators, rollers, motor graders, and tipper trucks from our Badalkumbura depot via low-bed carriers.",
    deliverables: [
      "Safety-certified heavy plant operators",
      "Site safety perimeter & HSE toolbox briefing",
      "Backup mechanical support on standby",
    ],
    Icon: Truck,
  },
  {
    id: "execution",
    num: "03",
    title: "Civil Execution & Lab QA",
    siTitle: "ඉදිකිරීම් කටයුතු සහ තත්ත්ව පරීක්ෂාව",
    duration: "Milestone Driven",
    summary:
      "Disciplined execution of metalling, bitumen tarring, reinforced concrete, or institutional structures backed by laboratory material testing.",
    deliverables: [
      "Concrete slump & cube strength (25–40 MPa)",
      "Subbase compaction & bitumen density checks",
      "Daily progress logs & consultant inspections",
    ],
    Icon: HardHat,
  },
  {
    id: "handover",
    num: "04",
    title: "CIDA Inspection & Handover",
    siTitle: "අවසන් පරීක්ෂාව සහ ව්‍යාපෘතිය භාරදීම",
    duration: "100% On-Time",
    summary:
      "Joint final walk-through, as-built measurement verification, defect liability compliance, and clean site demobilization.",
    deliverables: [
      "Final BOQ & engineering certification",
      "As-built QA documentation package",
      "Post-handover warranty & maintenance support",
    ],
    Icon: ClipboardCheck,
  },
];

interface CorridorZone {
  id: string;
  name: string;
  distance: string;
  dispatch: string;
  focus: string;
  x: number;
  y: number;
}

const CORRIDOR_ZONES: CorridorZone[] = [
  {
    id: "badalkumbura",
    name: "Badalkumbura HQ & Yard",
    distance: "0 km (Central Depot)",
    dispatch: "Immediate (< 1 Hour)",
    focus: "Plant Yard, Low-Bed Dispatch & Civil Engineering Desk",
    x: 52,
    y: 52,
  },
  {
    id: "monaragala",
    name: "Monaragala District Corridor",
    distance: "~18 km",
    dispatch: "1 – 2 Hours",
    focus: "District Secretariat, PRDA Roads, Pilisarana & Buddama",
    x: 74,
    y: 46,
  },
  {
    id: "badulla",
    name: "Badulla & Passara Sector",
    distance: "~36 km",
    dispatch: "2 – 3 Hours",
    focus: "Uva Provincial Highways, Slope Stabilization & Retaining Walls",
    x: 34,
    y: 26,
  },
  {
    id: "wellawaya",
    name: "Wellawaya & Buttala",
    distance: "~28 km",
    dispatch: "1.5 – 2.5 Hours",
    focus: "Bitumen Surfacing, Earthworks & Agricultural Access Roads",
    x: 36,
    y: 72,
  },
  {
    id: "kataragama",
    name: "Kataragama & Southern Link",
    distance: "~68 km",
    dispatch: "Same Day Mobilization",
    focus: "Sacred City Pilgrims Rests, Institutional & Commercial Works",
    x: 68,
    y: 84,
  },
];

export default function ExecutionPipeline({ data = siteConfig as SiteData }: { data?: SiteData }) {
  const { lang } = useLanguage();
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [activeZoneId, setActiveZoneId] = useState("badalkumbura");

  const activeStep = EXECUTION_STEPS[activeStepIdx];
  const activeZone =
    CORRIDOR_ZONES.find((z) => z.id === activeZoneId) || CORRIDOR_ZONES[0];

  return (
    <section
      id="execution"
      className="scroll-mt-28 relative max-w-7xl mx-auto px-4 md:px-8 py-16 sm:py-20 overflow-hidden"
    >
      <div className="space-y-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <div className="text-[11px] font-mono font-bold uppercase tracking-widest text-amber-400">
              03 // {lang === "si" ? "ක්‍රියාත්මක කිරීමේ ක්‍රමවේදය" : "Execution & Mobilization"}
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-white mt-1.5 tracking-tight">
              {lang === "si"
                ? "ටෙන්ඩර් සිට භාරදීම දක්වා ක්‍රියාවලිය සහ සේවා කලාප"
                : "Tender-to-Handover Workflow & Dispatch Coverage"}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 max-w-md">
            Transparent engineering workflow backed by rapid heavy-plant dispatch from our Badalkumbura operations hub.
          </p>
        </div>

        {/* 12-Col Split: Interactive 4-Step Pipeline + Coverage Radar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left 7 Cols: Interactive 4-Step Execution Pipeline */}
          <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#0b1120]/85 p-6 sm:p-8 flex flex-col justify-between gap-6">
            {/* Step Selector Pills */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {EXECUTION_STEPS.map((step, idx) => {
                const isActive = idx === activeStepIdx;
                const StepIcon = step.Icon;
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => setActiveStepIdx(idx)}
                    className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                      isActive
                        ? "bg-amber-500/15 border-amber-500/50 text-white"
                        : "bg-white/[0.02] border-white/10 text-slate-400 hover:text-white hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span
                        className={`text-[11px] font-mono font-bold ${
                          isActive ? "text-amber-400" : "text-slate-500"
                        }`}
                      >
                        STEP {step.num}
                      </span>
                      <StepIcon
                        className={`w-4 h-4 ${
                          isActive ? "text-amber-400" : "text-slate-500"
                        }`}
                      />
                    </div>
                    <div className="text-xs font-bold leading-snug line-clamp-2">
                      {lang === "si" ? step.siTitle : step.title}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Step Detail Stage */}
            <div className="rounded-xl border border-white/10 bg-[#070b14]/80 p-5 sm:p-6 space-y-5 flex-grow flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[10px] font-mono font-bold uppercase tracking-wider">
                    Phase {activeStep.num} // {activeStep.duration}
                  </span>
                  <span className="text-[11px] font-mono text-slate-500">
                    CIDA Grade {data.company.cidaRegNo} Protocol
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                  {lang === "si" ? activeStep.siTitle : activeStep.title}
                </h3>

                <p className="text-sm text-slate-300 leading-relaxed">
                  {activeStep.summary}
                </p>
              </div>

              <div className="space-y-2.5 pt-4 border-t border-white/10">
                <div className="text-[10px] font-mono uppercase tracking-widest text-slate-400">
                  Key Engineering Deliverables
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {activeStep.deliverables.map((deliv, i) => (
                    <div
                      key={i}
                      className="rounded-lg bg-white/[0.03] border border-white/10 p-3 flex items-start gap-2 text-xs text-slate-200"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                      <span>{deliv}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="text-slate-400">
                Have tender documents or a BOQ ready for review?
              </span>
              <Link
                href="/#contact"
                className="inline-flex items-center gap-1.5 font-bold text-amber-400 hover:text-amber-300 transition"
              >
                <span>Submit Tender Scope</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Right 5 Cols: Interactive Uva & Islandwide Mobilization Radar */}
          <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-[#0b1120]/85 p-6 flex flex-col justify-between gap-5 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-widest text-amber-400 font-bold flex items-center gap-1.5">
                  <Radar className="w-3.5 h-3.5" />
                  <span>Plant Mobilization Coverage</span>
                </div>
                <h3 className="text-lg font-extrabold text-white mt-0.5">
                  Uva Hub &amp; Islandwide Dispatch
                </h3>
              </div>
              <span className="text-[10px] font-mono text-slate-400 bg-white/5 border border-white/10 px-2 py-1 rounded">
                06°50&apos;N 81°13&apos;E
              </span>
            </div>

            {/* Interactive SVG Corridor Radar */}
            <div className="relative rounded-xl border border-white/10 bg-[#070b14] h-56 overflow-hidden">
              <div className="absolute inset-0 bg-arch-dots opacity-50 pointer-events-none" />
              {/* Radar Rings centered on Badalkumbura (52%, 52%) */}
              <div
                className="absolute w-32 h-32 rounded-full border border-amber-500/20 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                style={{ left: "52%", top: "52%" }}
              />
              <div
                className="absolute w-56 h-56 rounded-full border border-amber-500/10 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                style={{ left: "52%", top: "52%" }}
              />

              {/* SVG Connecting Lines from HQ */}
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none"
              >
                {CORRIDOR_ZONES.filter((z) => z.id !== "badalkumbura").map((z) => (
                  <line
                    key={z.id}
                    x1="52"
                    y1="52"
                    x2={z.x}
                    y2={z.y}
                    stroke={activeZoneId === z.id ? "#f59e0b" : "rgba(245,158,11,0.22)"}
                    strokeWidth={activeZoneId === z.id ? "0.7" : "0.4"}
                    strokeDasharray="1.5 1.5"
                  />
                ))}
              </svg>

              {/* Clickable Corridor Nodes */}
              {CORRIDOR_ZONES.map((zone) => {
                const isSelected = zone.id === activeZoneId;
                const isHQ = zone.id === "badalkumbura";
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => setActiveZoneId(zone.id)}
                    style={{ left: `${zone.x}%`, top: `${zone.y}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer focus:outline-none"
                  >
                    <span
                      className={`flex items-center justify-center rounded-full transition ${
                        isHQ
                          ? "w-4 h-4 bg-amber-500 text-slate-950 ring-4 ring-amber-500/25"
                          : isSelected
                          ? "w-3.5 h-3.5 bg-amber-400 ring-4 ring-amber-400/25"
                          : "w-2.5 h-2.5 bg-slate-300 group-hover:bg-amber-400"
                      }`}
                    />
                    <span
                      className={`mt-1 block px-1.5 py-0.5 rounded text-[9px] font-mono whitespace-nowrap transition ${
                        isSelected
                          ? "bg-amber-500 text-slate-950 font-bold"
                          : "bg-[#0b1120]/90 text-slate-300 border border-white/10"
                      }`}
                    >
                      {zone.name.split(" ")[0]}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Selected Zone Readout */}
            <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-white flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-amber-400" />
                  {activeZone.name}
                </span>
                <span className="text-[10px] font-mono text-amber-400 font-bold">
                  {activeZone.distance}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {activeZone.focus}
              </p>
              <div className="flex items-center justify-between pt-1.5 border-t border-white/10 text-[11px] font-mono">
                <span className="text-slate-400">Est. Mobilization:</span>
                <span className="text-emerald-400 font-bold">{activeZone.dispatch}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
