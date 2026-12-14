"use client";

import React, { useState } from "react";
import { siteConfig } from "@/data/siteData";
import type { SiteData } from "@/lib/cmsStore";
import {
  ClipboardCheck,
  Compass,
  HardHat,
  MapPin,
  Radar,
  Truck,
  CheckCircle2,
  ArrowRight,
  Clock,
  Navigation,
} from "lucide-react";
import Link from "next/link";

interface ExecutionStep {
  id: string;
  num: string;
  title: string;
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
    duration: "24 – 48 Hours",
    summary:
      "Optical leveling, subgrade inspection, and transparent Bill of Quantities (BOQ) alignment with PRDA, CIDA, or private client consultants.",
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
  shortLabel: string;
  sectorTag: string;
  distance: string;
  dispatch: string;
  carrier: string;
  focus: string;
  x: number;
  y: number;
}

const HQ_X = 44;
const HQ_Y = 50;

const CORRIDOR_ZONES: CorridorZone[] = [
  {
    id: "badalkumbura",
    name: "Badalkumbura HQ & Plant Yard",
    shortLabel: "Badalkumbura",
    sectorTag: "CENTRAL DEPOT",
    distance: "0 km (Main Hub)",
    dispatch: "Immediate (< 1 Hour)",
    carrier: "Direct Yard Rollout",
    focus: "Central Heavy Plant Depot, Low-Bed Carriers & Civil Engineering Desk",
    x: HQ_X,
    y: HQ_Y,
  },
  {
    id: "monaragala",
    name: "Monaragala District Corridor",
    shortLabel: "Monaragala",
    sectorTag: "CORE CORRIDOR",
    distance: "~18 km",
    dispatch: "1 – 2 Hours",
    carrier: "Rapid Low-Bed Dispatch",
    focus: "District Secretariat, PRDA Roads, Pilisarana & Buddama Sector",
    x: 63,
    y: 34,
  },
  {
    id: "siyabalanduwa",
    name: "Siyabalanduwa & Eastern Corridor",
    shortLabel: "Siyabalanduwa",
    sectorTag: "EASTERN HUB",
    distance: "~54 km",
    dispatch: "2 – 3 Hours",
    carrier: "Heavy Low-Bed Carrier",
    focus: "A4 Eastern Highway Link, Road Metalling, Earthworks & Civil Infrastructure",
    x: 85,
    y: 48,
  },
  {
    id: "badulla",
    name: "Badulla & Passara Sector",
    shortLabel: "Badulla",
    sectorTag: "HIGHLAND LINK",
    distance: "~36 km",
    dispatch: "2 – 3 Hours",
    carrier: "Mountain Spec Carrier",
    focus: "Uva Provincial Highways, Slope Stabilization & Retaining Walls",
    x: 24,
    y: 22,
  },
  {
    id: "wellawaya",
    name: "Wellawaya & Buttala",
    shortLabel: "Wellawaya",
    sectorTag: "WESTERN LINK",
    distance: "~28 km",
    dispatch: "1.5 – 2.5 Hours",
    carrier: "Regional Fleet Carrier",
    focus: "Bitumen Surfacing, Earthworks & Agricultural Access Roads",
    x: 23,
    y: 75,
  },
  {
    id: "kataragama",
    name: "Kataragama & Southern Link",
    shortLabel: "Kataragama",
    sectorTag: "SOUTHERN LINK",
    distance: "~68 km",
    dispatch: "Same Day Mobilization",
    carrier: "Long-Haul Low-Bed",
    focus: "Sacred City Pilgrims Rests, Institutional & Commercial Developments",
    x: 60,
    y: 84,
  },
];

export default function ExecutionPipeline({ data = siteConfig as SiteData }: { data?: SiteData }) {
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [activeZoneId, setActiveZoneId] = useState("siyabalanduwa");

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
              03 // Execution &amp; Mobilization
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-white mt-1.5 tracking-tight">
              Tender-to-Handover Workflow &amp; Dispatch Coverage
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 max-w-md">
            Transparent engineering workflow backed by rapid heavy-plant dispatch from our Badalkumbura operations hub.
          </p>
        </div>

        {/* 12-Col Split: Interactive 4-Step Pipeline + Modern Telemetry Coverage Radar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left 7 Cols: Interactive 4-Step Execution Pipeline */}
          <div className="lg:col-span-7 rounded-3xl border border-white/10 bg-[#0b1120]/85 p-6 sm:p-8 flex flex-col justify-between gap-6">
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
                      {step.title}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Step Detail Stage */}
            <div className="rounded-2xl border border-white/10 bg-[#070b14]/80 p-5 sm:p-6 space-y-5 flex-grow flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[10px] font-mono font-bold uppercase tracking-wider">
                    Phase {activeStep.num} // {activeStep.duration}
                  </span>
                  <span className="text-[11px] font-mono text-slate-500">
                    CIDA Reg {data.company.cidaRegNo} Protocol
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                  {activeStep.title}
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

          {/* Right 5 Cols: Modernized Uva, Siyabalanduwa & Islandwide Mobilization Telemetry Radar */}
          <div className="lg:col-span-5 rounded-3xl border border-amber-500/25 bg-gradient-to-b from-[#0e172c] via-[#0a1020] to-[#070b14] p-6 flex flex-col justify-between gap-4 relative overflow-hidden shadow-2xl shadow-black/50">
            {/* Top Luminous Hairline Accent */}
            <div className="absolute top-0 inset-x-10 h-[1.5px] bg-gradient-to-r from-transparent via-amber-400/80 to-transparent pointer-events-none" />
            <div className="absolute -top-24 -right-24 w-56 h-56 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />

            {/* Card Header */}
            <div className="relative z-10 flex items-start justify-between gap-3">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-widest text-amber-400 font-bold flex items-center gap-1.5">
                  <Radar className="w-3.5 h-3.5 animate-pulse" />
                  <span>Plant Mobilization Coverage</span>
                </div>
                <h3 className="text-lg sm:text-xl font-black text-white mt-0.5 tracking-tight">
                  Uva Hub &amp; Regional Dispatch Network
                </h3>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded-full shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                <span>{CORRIDOR_ZONES.length} ZONES LIVE</span>
              </span>
            </div>

            {/* Interactive Modern Telemetry Radar Canvas */}
            <div className="relative z-10 rounded-2xl border border-white/10 bg-[#050912] h-60 overflow-hidden shadow-inner">
              {/* Subtle Blueprint Matrix */}
              <div className="absolute inset-0 bg-arch-dots opacity-45 pointer-events-none" />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_44%_50%,rgba(245,158,11,0.12),transparent_70%)] pointer-events-none" />

              {/* Crosshair Axes through Badalkumbura HQ */}
              <div
                className="absolute inset-y-0 w-[1px] bg-gradient-to-b from-transparent via-amber-500/15 to-transparent pointer-events-none"
                style={{ left: `${HQ_X}%` }}
              />
              <div
                className="absolute inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-amber-500/15 to-transparent pointer-events-none"
                style={{ top: `${HQ_Y}%` }}
              />

              {/* Rotating Conic Radar Sweep Beam */}
              <div
                className="absolute w-72 h-72 -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none opacity-45"
                style={{
                  left: `${HQ_X}%`,
                  top: `${HQ_Y}%`,
                }}
              >
                <div
                  className="w-full h-full rounded-full animate-[spin_8s_linear_infinite]"
                  style={{
                    background:
                      "conic-gradient(from 0deg, transparent 0deg, transparent 285deg, rgba(245,158,11,0.06) 325deg, rgba(245,158,11,0.28) 360deg)",
                  }}
                />
              </div>

              {/* Concentric Range Rings */}
              {[
                { size: "w-24 h-24", label: "20km" },
                { size: "w-44 h-44", label: "45km" },
                { size: "w-64 h-64", label: "75km" },
              ].map((ring) => (
                <div
                  key={ring.label}
                  className={`absolute ${ring.size} rounded-full border border-amber-500/15 -translate-x-1/2 -translate-y-1/2 pointer-events-none`}
                  style={{ left: `${HQ_X}%`, top: `${HQ_Y}%` }}
                />
              ))}

              {/* SVG Dispatch Vector Lines from HQ */}
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none"
              >
                {CORRIDOR_ZONES.filter((z) => z.id !== "badalkumbura").map((z) => {
                  const isSelected = activeZoneId === z.id;
                  return (
                    <g key={z.id}>
                      {isSelected && (
                        <line
                          x1={HQ_X}
                          y1={HQ_Y}
                          x2={z.x}
                          y2={z.y}
                          stroke="rgba(245,158,11,0.35)"
                          strokeWidth="1.8"
                        />
                      )}
                      <line
                        x1={HQ_X}
                        y1={HQ_Y}
                        x2={z.x}
                        y2={z.y}
                        stroke={isSelected ? "#fbbf24" : "rgba(148,163,184,0.25)"}
                        strokeWidth={isSelected ? "0.75" : "0.35"}
                        strokeDasharray={isSelected ? "2 1.2" : "1.4 1.6"}
                      />
                    </g>
                  );
                })}
              </svg>

              {/* GPS Coordinate Watermark */}
              <div className="absolute top-2.5 left-3 text-[9px] font-mono text-slate-500 tracking-wider pointer-events-none">
                HUB: 06°50&apos;N 81°13&apos;E
              </div>
              <div className="absolute bottom-2 right-3 text-[9px] font-mono text-amber-400/60 tracking-wider pointer-events-none">
                ISLANDWIDE LOW-BED READY
              </div>

              {/* Clickable Corridor Beacons */}
              {CORRIDOR_ZONES.map((zone) => {
                const isSelected = zone.id === activeZoneId;
                const isHQ = zone.id === "badalkumbura";
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => setActiveZoneId(zone.id)}
                    style={{ left: `${zone.x}%`, top: `${zone.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer focus:outline-none transition-transform duration-200 ${
                      isSelected ? "z-20 scale-105" : "z-10 hover:scale-105"
                    }`}
                  >
                    <span className="relative flex items-center justify-center mx-auto w-5 h-5">
                      {(isSelected || isHQ) && (
                        <span
                          className={`absolute inline-flex rounded-full animate-ping ${
                            isSelected
                              ? "w-5 h-5 bg-amber-400/55"
                              : "w-4 h-4 bg-amber-500/35"
                          }`}
                        />
                      )}
                      <span
                        className={`relative inline-flex rounded-full border transition-all ${
                          isHQ
                            ? "w-3.5 h-3.5 bg-amber-400 border-white shadow-[0_0_12px_rgba(245,158,11,0.9)]"
                            : isSelected
                            ? "w-3.5 h-3.5 bg-emerald-400 border-white shadow-[0_0_14px_rgba(52,211,153,0.95)]"
                            : "w-2.5 h-2.5 bg-slate-300 border-slate-900 group-hover:bg-amber-400"
                        }`}
                      />
                    </span>
                    <span
                      className={`mt-0.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-mono whitespace-nowrap backdrop-blur-md transition-all shadow-md ${
                        isSelected
                          ? "bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 font-extrabold ring-2 ring-amber-400/30"
                          : isHQ
                          ? "bg-amber-500/20 text-amber-200 border border-amber-400/40 font-bold"
                          : "bg-[#0b1326]/90 text-slate-200 border border-white/15 group-hover:border-amber-400/50 group-hover:text-amber-200"
                      }`}
                    >
                      {isHQ && <span className="text-[8px] font-black">HQ•</span>}
                      <span>{zone.shortLabel}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Quick-Select Corridor Pill Switcher */}
            <div className="relative z-10 flex flex-wrap gap-1.5">
              {CORRIDOR_ZONES.map((zone) => {
                const isSelected = zone.id === activeZoneId;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => setActiveZoneId(zone.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer border ${
                      isSelected
                        ? "bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/20"
                        : "bg-white/[0.03] hover:bg-white/[0.07] text-slate-300 border-white/10 hover:border-amber-500/30"
                    }`}
                  >
                    {zone.shortLabel}
                  </button>
                );
              })}
            </div>

            {/* Active Corridor Telemetry Readout Card */}
            <div className="relative z-10 rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-500/[0.08] via-[#091022]/90 to-[#070b14] p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-amber-400/90 block">
                    {activeZone.sectorTag}
                  </span>
                  <span className="text-sm sm:text-base font-extrabold text-white flex items-center gap-1.5 mt-0.5">
                    <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>{activeZone.name}</span>
                  </span>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-[10px] font-mono text-amber-300 font-bold shrink-0">
                  {activeZone.distance}
                </span>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                {activeZone.focus}
              </p>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10 text-[11px]">
                <div className="rounded-xl bg-[#060a14]/80 border border-white/10 px-3 py-2">
                  <div className="text-[9px] font-mono uppercase text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-emerald-400" />
                    <span>Est. Mobilization</span>
                  </div>
                  <div className="font-mono font-bold text-emerald-400 mt-0.5">
                    {activeZone.dispatch}
                  </div>
                </div>
                <div className="rounded-xl bg-[#060a14]/80 border border-white/10 px-3 py-2">
                  <div className="text-[9px] font-mono uppercase text-slate-400 flex items-center gap-1">
                    <Navigation className="w-3 h-3 text-amber-400" />
                    <span>Transport Mode</span>
                  </div>
                  <div className="font-mono font-bold text-amber-300 mt-0.5 truncate">
                    {activeZone.carrier}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
