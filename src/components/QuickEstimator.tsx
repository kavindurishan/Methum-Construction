"use client";

import React, { useState } from "react";
import Link from "next/link";
import { siteConfig } from "@/data/siteData";
import type { SiteData } from "@/lib/cmsStore";
import { useLanguage } from "@/components/LanguageContext";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import {
  Calculator,
  CheckCircle2,
  ChevronDown,
  HardHat,
  MapPin,
  Route,
  Truck,
  ArrowRight,
} from "lucide-react";

type EstimatorTab = "machinery" | "civil";

const ZONE_OPTIONS = [
  { id: "monaragala", label: "Badalkumbura / Monaragala", window: "1 – 3 Hours", carrierNote: "Local Yard Dispatch" },
  { id: "uva", label: "Uva Province (Badulla / Wellawaya)", window: "Same Day", carrierNote: "Low-Bed Regional Transport" },
  { id: "islandwide", label: "Islandwide / Other Provinces", window: "24 – 48 Hours", carrierNote: "Dedicated Heavy Carrier" },
];

const CIVIL_SCOPES = [
  {
    id: "tarring",
    label: "Bitumen Road Metalling & Tarring",
    unit: "Meters (Road Length)",
    defaultScale: 500,
    min: 50,
    max: 5000,
    step: 50,
    fleet: ["Sakai SV512D Vibratory Roller", "CAT 140K Motor Grader", "Isuzu 10-Wheeler Tipper"],
    qa: "Bitumen core density check & RDA/PRDA aggregate subbase grading",
    timelinePerUnit: "Approx. 10–18 days per 500m",
  },
  {
    id: "concrete-road",
    label: "Reinforced Concrete Road Paving",
    unit: "Meters (Road Length)",
    defaultScale: 300,
    min: 50,
    max: 3000,
    step: 50,
    fleet: ["Sany 37m Concrete Pump", "JCB 3DX Backhoe", "Sakai Compactor"],
    qa: "Concrete slump test & 25–40 MPa cube compressive strength test",
    timelinePerUnit: "Approx. 12–21 days per 300m",
  },
  {
    id: "building",
    label: "Institutional / Commercial Building",
    unit: "Sq. Ft. (Floor Area)",
    defaultScale: 2500,
    min: 500,
    max: 25000,
    step: 250,
    fleet: ["CAT 320D Excavator", "Concrete Boom Pump", "Structural Scaffolding & Crew"],
    qa: "CIDA Grade C6 supervision, steel & concrete lab evaluations",
    timelinePerUnit: "Phased milestone BOQ schedule",
  },
  {
    id: "drainage",
    label: "Stormwater Drainage & Retaining Wall",
    unit: "Meters (Wall / Drain Length)",
    defaultScale: 150,
    min: 20,
    max: 1500,
    step: 10,
    fleet: ["Komatsu PC200-8 Excavator", "Isuzu Tipper Truck", "De-watering & Shoring Kit"],
    qa: "Trench shoring safety & optical gradient verification",
    timelinePerUnit: "Approx. 10–15 days per 150m",
  },
];

export default function QuickEstimator({ data = siteConfig as SiteData }: { data?: SiteData }) {
  const { lang } = useLanguage();
  const [activeTab, setActiveTab] = useState<EstimatorTab>("machinery");

  // Machinery Estimator State
  const rentableMachines = data.machinery.filter((m) => m.type !== "sale");
  const [selectedMachineId, setSelectedMachineId] = useState<string>(
    rentableMachines[0]?.id || ""
  );
  const [days, setDays] = useState<number>(7);
  const [rateMode, setRateMode] = useState<"wet" | "dry">("wet");
  const [zoneId, setZoneId] = useState<string>("monaragala");

  // Civil Scope Estimator State
  const [civilScopeId, setCivilScopeId] = useState<string>("tarring");
  const [civilScale, setCivilScale] = useState<number>(500);

  // FAQ Accordion State
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const selectedMachine =
    rentableMachines.find((m) => m.id === selectedMachineId) || rentableMachines[0];
  const selectedZone = ZONE_OPTIONS.find((z) => z.id === zoneId) || ZONE_OPTIONS[0];
  const selectedCivil =
    CIVIL_SCOPES.find((c) => c.id === civilScopeId) || CIVIL_SCOPES[0];

  const durationTier =
    days >= 26 ? "Monthly Contract Tier (Best Value)" : days >= 7 ? "Weekly Project Tier" : "Short-Term Daily Tier";

  const machineryWhatsAppText = selectedMachine
    ? `Hello Methum Construction, I used the Quick Estimator and need a quote:\n• Machine: ${selectedMachine.name}\n• Duration: ${days} Day(s) (${durationTier})\n• Rate Basis: ${
        rateMode === "wet" ? "Wet Rate (With Diesel & Operator)" : "Dry Rate (Operator Included, Client Diesel)"
      }\n• Site Location: ${selectedZone.label}\nPlease confirm availability and total rate.`
    : "";

  const civilWhatsAppText = `Hello Methum Construction, I would like a BOQ / Engineering Estimate:\n• Scope: ${selectedCivil.label}\n• Approx. Scale: ${civilScale} ${selectedCivil.unit}\n• Site Location: ${selectedZone.label}\nPlease arrange a site inspection / quotation.`;

  return (
    <section
      id="estimator"
      className="scroll-mt-28 max-w-7xl mx-auto px-4 md:px-8 py-16 sm:py-20 space-y-16"
    >
      {/* PART 1: INTERACTIVE QUICK SCOPE & MACHINERY ESTIMATOR */}
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <div className="text-[11px] font-mono font-bold uppercase tracking-widest text-amber-400">
              07 // {lang === "si" ? "ක්ෂණික මිල හා ව්‍යාපෘති ඇස්තමේන්තුව" : "Interactive Planning Tool"}
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-white mt-1.5 tracking-tight">
              {lang === "si"
                ? "ක්ෂණික යන්ත්‍ර හා ඉදිකිරීම් ඇස්තමේන්තුකරු"
                : "Quick Machinery & Project Scope Estimator"}
            </h2>
            <p className="text-slate-400 text-sm mt-2 max-w-2xl">
              Configure your equipment hire duration or civil engineering scope below to get mobilization timelines, recommended plant lineup, and an instant WhatsApp quotation brief.
            </p>
          </div>

          {/* Mode Tabs */}
          <div className="inline-flex p-1.5 rounded-xl bg-[#0b1120] border border-white/10 self-start md:self-end gap-1">
            <button
              type="button"
              onClick={() => setActiveTab("machinery")}
              className={`px-4 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-2 transition cursor-pointer ${
                activeTab === "machinery"
                  ? "bg-amber-500 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <Truck className="w-3.5 h-3.5" />
              <span>{lang === "si" ? "යන්ත්‍ර කුලී ඇස්තමේන්තුව" : "Machinery Hire"}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("civil")}
              className={`px-4 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-2 transition cursor-pointer ${
                activeTab === "civil"
                  ? "bg-amber-500 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <Route className="w-3.5 h-3.5" />
              <span>{lang === "si" ? "සිවිල් ව්‍යාපෘති සැලසුම" : "Civil & Road Scope"}</span>
            </button>
          </div>
        </div>

        {/* Estimator Workbench Card */}
        <div className="rounded-3xl border border-white/10 bg-[#0b1120]/90 overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-2xl">
          {/* Left Controls (7 Cols) */}
          <div className="lg:col-span-7 p-6 sm:p-8 space-y-6 border-b lg:border-b-0 lg:border-r border-white/10">
            {activeTab === "machinery" ? (
              <>
                <div className="space-y-2">
                  <label className="text-xs font-mono uppercase tracking-wider text-slate-400 block">
                    1. Select Plant / Machinery Unit
                  </label>
                  <select
                    value={selectedMachine?.id || ""}
                    onChange={(e) => setSelectedMachineId(e.target.value)}
                    className="w-full rounded-xl bg-[#070b14] border border-white/15 px-4 py-3 text-sm font-semibold text-white focus:outline-none focus:border-amber-500 transition"
                  >
                    {rentableMachines.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.category} — {m.availability})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono uppercase tracking-wider text-slate-400">
                      2. Rental Duration
                    </span>
                    <span className="font-mono font-bold text-amber-400">
                      {days} {days === 1 ? "Day" : "Days"}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={60}
                    value={days}
                    onChange={(e) => setDays(Number(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] font-mono text-slate-500">
                    <span>1 Day</span>
                    <span>7 Days (Weekly)</span>
                    <span>30 Days (Monthly)</span>
                    <span>60 Days</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-mono uppercase tracking-wider text-slate-400 block">
                      3. Fuel &amp; Rate Basis
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {(["wet", "dry"] as const).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setRateMode(mode)}
                          className={`px-3 py-2.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
                            rateMode === mode
                              ? "bg-amber-500/15 border-amber-500 text-amber-300"
                              : "bg-[#070b14] border-white/10 text-slate-400 hover:text-white"
                          }`}
                        >
                          {mode === "wet" ? "Wet (With Diesel)" : "Dry (No Diesel)"}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-mono uppercase tracking-wider text-slate-400 block">
                      4. Project Site Zone
                    </label>
                    <select
                      value={zoneId}
                      onChange={(e) => setZoneId(e.target.value)}
                      className="w-full rounded-xl bg-[#070b14] border border-white/15 px-3 py-2.5 text-xs font-semibold text-white focus:outline-none focus:border-amber-500 transition"
                    >
                      {ZONE_OPTIONS.map((z) => (
                        <option key={z.id} value={z.id}>
                          {z.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="space-y-2">
                  <label className="text-xs font-mono uppercase tracking-wider text-slate-400 block">
                    1. Select Civil Engineering Scope
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {CIVIL_SCOPES.map((sc) => {
                      const active = sc.id === civilScopeId;
                      return (
                        <button
                          key={sc.id}
                          type="button"
                          onClick={() => {
                            setCivilScopeId(sc.id);
                            setCivilScale(sc.defaultScale);
                          }}
                          className={`p-3 rounded-xl border text-left text-xs font-bold transition cursor-pointer ${
                            active
                              ? "bg-amber-500/15 border-amber-500 text-amber-300"
                              : "bg-[#070b14] border-white/10 text-slate-300 hover:border-white/25"
                          }`}
                        >
                          {sc.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono uppercase tracking-wider text-slate-400">
                      2. Estimated Scale ({selectedCivil.unit})
                    </span>
                    <span className="font-mono font-bold text-amber-400">
                      {civilScale.toLocaleString()}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={selectedCivil.min}
                    max={selectedCivil.max}
                    step={selectedCivil.step}
                    value={civilScale}
                    onChange={(e) => setCivilScale(Number(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] font-mono text-slate-500">
                    <span>{selectedCivil.min}</span>
                    <span>{Math.round((selectedCivil.min + selectedCivil.max) / 2)}</span>
                    <span>{selectedCivil.max.toLocaleString()}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-mono uppercase tracking-wider text-slate-400 block">
                    3. Project Location Zone
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {ZONE_OPTIONS.map((z) => (
                      <button
                        key={z.id}
                        type="button"
                        onClick={() => setZoneId(z.id)}
                        className={`px-3 py-2.5 rounded-xl border text-xs font-semibold transition cursor-pointer text-left ${
                          zoneId === z.id
                            ? "bg-amber-500/15 border-amber-500 text-amber-300"
                            : "bg-[#070b14] border-white/10 text-slate-400 hover:text-white"
                        }`}
                      >
                        {z.label}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Right Live Output Panel (5 Cols) */}
          <div className="lg:col-span-5 p-6 sm:p-8 bg-gradient-to-br from-[#0f172a] to-[#070b14] flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-widest text-amber-400">
                  <Calculator className="w-3.5 h-3.5" />
                  <span>Generated Dispatch Summary</span>
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono font-bold">
                  {selectedZone.window}
                </span>
              </div>

              {activeTab === "machinery" && selectedMachine ? (
                <div className="space-y-4">
                  <div>
                    <div className="text-lg font-extrabold text-white">
                      {selectedMachine.name}
                    </div>
                    <div className="text-xs text-amber-400 font-semibold mt-0.5">
                      {durationTier} • {selectedMachine.specs.weightOrCap}
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[#070b14]/80 p-4 space-y-2 text-xs">
                    <div className="flex items-center gap-2 text-slate-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{selectedMachine.specs.operator}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>
                        {rateMode === "wet"
                          ? "Diesel & daily field servicing covered"
                          : "Dry hire basis (Client provides diesel)"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-300">
                      <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>
                        {selectedZone.carrierNote} ({selectedZone.label})
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <div className="text-lg font-extrabold text-white">
                      {selectedCivil.label}
                    </div>
                    <div className="text-xs text-amber-400 font-semibold mt-0.5">
                      Scale: {civilScale.toLocaleString()} {selectedCivil.unit} •{" "}
                      {selectedCivil.timelinePerUnit}
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[#070b14]/80 p-4 space-y-2.5 text-xs">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                      Recommended Fleet Allocation
                    </div>
                    {selectedCivil.fleet.map((f, i) => (
                      <div key={i} className="flex items-center gap-2 text-slate-200">
                        <HardHat className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span>{f}</span>
                      </div>
                    ))}
                    <div className="pt-2 border-t border-white/10 text-[11px] text-slate-400">
                      <strong className="text-emerald-400">QA Standard:</strong> {selectedCivil.qa}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2.5 pt-2 border-t border-white/10">
              <a
                href={`https://wa.me/${data.contacts.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(
                  activeTab === "machinery" ? machineryWhatsAppText : civilWhatsAppText
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black uppercase tracking-wider text-center transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>Send Configured Estimate on WhatsApp</span>
              </a>

              <Link
                href="/#contact"
                className="w-full py-3 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-xs font-bold text-center transition flex items-center justify-center gap-1.5"
              >
                <span>Open Formal Tender / BOQ Form</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* PART 2: INTERACTIVE FAQ ACCORDION */}
      {data.faqs && data.faqs.length > 0 && (
        <div id="faqs" className="scroll-mt-28 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-white/10 pb-5">
            <div>
              <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-amber-400">
                Client Information // FAQ
              </span>
              <h3 className="text-2xl sm:text-3xl font-black text-white mt-1">
                Frequently Asked Questions
              </h3>
            </div>
            <p className="text-xs text-slate-400">
              Everything you need to know about tendering, machinery hire &amp; mobilization.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0b1120]/80 divide-y divide-white/10 overflow-hidden">
            {data.faqs.map((faq, fIdx) => {
              const isOpen = openFaqIdx === fIdx;
              return (
                <div key={fIdx} className="transition">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : fIdx)}
                    className="w-full px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-4 text-left hover:bg-white/[0.02] transition cursor-pointer"
                  >
                    <div className="flex items-center gap-3 sm:gap-4">
                      <span className="text-[11px] font-mono font-bold text-amber-400 shrink-0">
                        0{fIdx + 1}
                      </span>
                      <span className="font-bold text-white text-sm sm:text-base">
                        {faq.q}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-amber-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-5 pl-12 sm:pl-14 text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
