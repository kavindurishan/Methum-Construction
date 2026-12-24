"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { siteConfig } from "@/data/siteData";
import type { MachineryItem } from "@/data/siteData";
import type { SiteData } from "@/lib/cmsStore";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import {
  MapPin,
  Phone,
  SlidersHorizontal,
  X,
  CheckCircle2,
  Fuel,
  Clock,
  Wrench,
  Gauge,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const MACHINERY_PER_PAGE = 4;

export default function MachineryFleet({ data = siteConfig as SiteData }: { data?: SiteData }) {
  const [filterType, setFilterType] = useState<"all" | "rent" | "sale">("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [selectedMachine, setSelectedMachine] = useState<MachineryItem | null>(null);
  const [hireRateMode, setHireRateMode] = useState<"wet" | "dry">("wet");
  const [hireDuration, setHireDuration] = useState<"Daily" | "Weekly" | "Monthly">("Monthly");

  const categories = ["All", "Excavator", "Roller", "Backhoe", "Truck", "Specialized"];

  const filteredFleet = data.machinery.filter((item) => {
    const matchesType =
      filterType === "all" ||
      item.type === filterType ||
      item.type === "both";

    const matchesCategory =
      categoryFilter === "All" || item.category === categoryFilter;

    return matchesType && matchesCategory;
  });

  const totalPages = Math.max(1, Math.ceil(filteredFleet.length / MACHINERY_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages - 1);

  const pages = Array.from({ length: totalPages }, (_, pageIdx) =>
    filteredFleet.slice(
      pageIdx * MACHINERY_PER_PAGE,
      (pageIdx + 1) * MACHINERY_PER_PAGE
    )
  );

  const handleFilterTypeChange = (type: "all" | "rent" | "sale") => {
    setFilterType(type);
    setCurrentPage(0);
  };

  const handleCategoryChange = (cat: string) => {
    setCategoryFilter(cat);
    setCurrentPage(0);
  };

  const handlePrev = () => {
    setCurrentPage((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    setCurrentPage((prev) => Math.min(totalPages - 1, prev + 1));
  };

  useEffect(() => {
    if (!selectedMachine) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedMachine(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedMachine]);

  const buildWhatsAppLink = (machine: MachineryItem, customNote?: string) => {
    const isSale = machine.type === "sale";
    const text =
      customNote ||
      `Hello Methum Construction, I am inquiring about the ${machine.name} for ${
        isSale ? "purchase" : "rental"
      }. Please share rates and availability.`;
    return `https://wa.me/${data.contacts.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(
      text
    )}`;
  };

  return (
    <section
      id="machinery"
      className="scroll-mt-28 relative max-w-7xl mx-auto px-4 md:px-8 py-16 sm:py-20 space-y-8 overflow-hidden"
    >
      {/* CAD Blueprint Grid & GPS Coordinates */}
      <div className="absolute inset-0 z-0 bg-cad-grid animate-grid-drift opacity-55 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-b from-[#070b14] via-transparent to-[#070b14]" />
        <div className="absolute inset-0 bg-radial from-transparent via-[#070b14]/75 to-[#070b14]" />
        <div className="absolute top-6 left-8 text-[10px] font-mono text-amber-500/30 tracking-widest hidden md:block">
          + PLANT DEPOT: BADALKUMBURA • 06°50&apos;24.4&quot;N 81°13&apos;45.8&quot;E
        </div>
      </div>

      <div className="relative z-10 space-y-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <div className="text-[11px] font-mono font-bold uppercase tracking-widest text-amber-400">
              05 // Plant &amp; Machinery Division
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-white mt-1.5 tracking-tight">
              Certified Equipment Fleet (Rent &amp; Sale)
            </h2>
            <p className="text-slate-400 text-sm mt-2 max-w-2xl">
              Browse our commercial inventory ready for immediate mobilization across the Uva province and nationwide. Click any machine for full technical specs &amp; booking options.
            </p>
          </div>

          {/* Rent vs Sale Switcher */}
          <div className="flex items-center gap-1 p-1.5 bg-[#0b1120] rounded-xl border border-white/10 text-xs font-semibold self-start md:self-end">
            <button
              type="button"
              onClick={() => handleFilterTypeChange("all")}
              className={`px-4 py-2 rounded-lg transition font-bold cursor-pointer ${
                filterType === "all"
                  ? "bg-amber-500 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              All Fleet
            </button>
            <button
              type="button"
              onClick={() => handleFilterTypeChange("rent")}
              className={`px-4 py-2 rounded-lg transition font-bold cursor-pointer ${
                filterType === "rent"
                  ? "bg-amber-500 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              For Rent
            </button>
            <button
              type="button"
              onClick={() => handleFilterTypeChange("sale")}
              className={`px-4 py-2 rounded-lg transition font-bold cursor-pointer ${
                filterType === "sale"
                  ? "bg-blue-600 text-white"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              For Sale
            </button>
          </div>
        </div>

        {/* Category Sub-Filters */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500 font-mono uppercase tracking-wider text-[11px] mr-1 inline-flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400" />
            Category:
          </span>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategoryChange(cat)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition cursor-pointer ${
                categoryFilter === cat
                  ? "bg-amber-500/15 border-amber-500/60 text-amber-400"
                  : "bg-[#0b1120]/80 border-white/10 text-slate-400 hover:text-white hover:border-white/25"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Machinery Sideways Carousel (4 per slide) */}
        {filteredFleet.length === 0 ? (
          <div className="bg-[#0b1120]/90 border border-white/10 rounded-2xl p-10 text-center space-y-3">
            <p className="text-slate-300 text-sm font-semibold">
              No machinery matches the selected filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setFilterType("all");
                setCategoryFilter("All");
                setCurrentPage(0);
              }}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition cursor-pointer"
            >
              Show All Fleet
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="relative group/carousel">
              {totalPages > 1 && safePage > 0 && (
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Slide left"
                  className="flex absolute -left-3 sm:-left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#0a0f1d]/95 hover:bg-amber-500 text-amber-400 hover:text-slate-950 border border-amber-500/40 shadow-2xl shadow-black/60 backdrop-blur items-center justify-center transition-all duration-200 hover:scale-110 cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}
              {totalPages > 1 && safePage < totalPages - 1 && (
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Slide right"
                  className="flex absolute -right-3 sm:-right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#0a0f1d]/95 hover:bg-amber-500 text-amber-400 hover:text-slate-950 border border-amber-500/40 shadow-2xl shadow-black/60 backdrop-blur items-center justify-center transition-all duration-200 hover:scale-110 cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}

              <div className="overflow-hidden rounded-2xl">
                <div
                  className="flex items-start transition-transform duration-500 ease-out"
                  style={{ transform: `translateX(-${safePage * 100}%)` }}
                >
                  {pages.map((pageFleet, pageIdx) => (
                    <div
                      key={pageIdx}
                      className="w-full shrink-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
                    >
                      {pageFleet.map((machine) => {
            const isSale = machine.type === "sale";
            const isBoth = machine.type === "both";
            const showOperator = machine.type === "rent" && Boolean(machine.specs.operator);
            const operatorNotIncluded = /not\s+included|without\s+operator/i.test(
              machine.specs.operator || ""
            );

            return (
              <div
                key={machine.id}
                onClick={() => setSelectedMachine(machine)}
                className={`bg-[#0b1120]/90 rounded-2xl p-4 flex flex-col justify-between space-y-4 transition group cursor-pointer border ${
                  isSale
                    ? "border-blue-500/25 hover:border-blue-400/60"
                    : "border-white/10 hover:border-amber-500/50"
                }`}
              >
                <div>
                  {/* Visual Photo Container */}
                  <div className="relative rounded-xl overflow-hidden bg-slate-900 aspect-video flex items-center justify-center border border-white/10 group-hover:border-amber-500/40 transition duration-300">
                    {machine.image ? (
                      <img
                        src={machine.image}
                        alt={machine.name}
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition duration-500"
                      />
                    ) : (
                      <Wrench className="w-10 h-10 text-amber-400/60" />
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-black/40 pointer-events-none" />

                    {/* Availability Badge */}
                    <span
                      className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded text-[10px] font-mono font-bold border backdrop-blur-md z-10 ${
                        machine.availability === "Available"
                          ? "bg-emerald-500/90 text-white border-emerald-400/50"
                          : "bg-amber-500/90 text-slate-950 border-amber-400/50"
                      }`}
                    >
                      {machine.availability}
                    </span>

                    {/* Rent / Sale Tag */}
                    <span
                      className={`absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded text-[10px] font-mono font-black uppercase shadow-md z-10 ${
                        isSale
                          ? "bg-blue-600 text-white"
                          : isBoth
                          ? "bg-gradient-to-r from-amber-500 to-blue-600 text-white"
                          : "bg-amber-500 text-slate-950"
                      }`}
                    >
                      {isSale ? "FOR SALE" : isBoth ? "RENT / SALE" : "FOR RENT"}
                    </span>

                    {/* Hover Hint */}
                    <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/70 border border-white/15 text-[10px] font-mono text-slate-200 opacity-0 group-hover:opacity-100 transition">
                      Specs &amp; Book →
                    </span>
                  </div>

                  {/* Details */}
                  <div className="mt-3.5">
                    <span className="text-[10px] font-mono text-slate-500 uppercase font-bold tracking-wider">
                      {machine.category} • {machine.badge}
                    </span>
                    <h4 className="font-bold text-white text-base mt-0.5 group-hover:text-amber-400 transition leading-snug">
                      {machine.name}
                    </h4>
                  </div>

                  {/* Compact Hairline Specs */}
                  {(machine.specs.weightOrCap ||
                    machine.specs.engine ||
                    showOperator ||
                    machine.specs.modelYear) && (
                    <div className="mt-3 divide-y divide-white/10 text-[11px] text-slate-400 bg-[#070b14]/80 px-3 py-1.5 rounded-xl border border-white/10">
                      {machine.specs.weightOrCap && (
                        <div className="flex justify-between py-1.5 gap-2">
                          <span className="text-slate-500">Capacity:</span>
                          <span className="text-slate-200 font-semibold text-right">
                            {machine.specs.weightOrCap}
                          </span>
                        </div>
                      )}
                      {machine.specs.engine && (
                        <div className="flex justify-between py-1.5 gap-2">
                          <span className="text-slate-500">Power:</span>
                          <span className="text-slate-200 font-semibold text-right">
                            {machine.specs.engine}
                          </span>
                        </div>
                      )}
                      {showOperator ? (
                        <div className="flex justify-between py-1.5 gap-2">
                          <span className="text-slate-500">Operator:</span>
                          <span
                            className={`font-semibold text-right ${
                              operatorNotIncluded ? "text-amber-400" : "text-emerald-400"
                            }`}
                          >
                            {operatorNotIncluded ? "Operator Not Included" : "Operator Included"}
                          </span>
                        </div>
                      ) : machine.specs.modelYear ? (
                        <div className="flex justify-between py-1.5 gap-2">
                          <span className="text-slate-500">Model Year:</span>
                          <span className="text-slate-200 font-semibold text-right">
                            {machine.specs.modelYear}
                          </span>
                        </div>
                      ) : null}
                    </div>
                  )}
                </div>

                {/* Bottom Actions */}
                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs gap-2">
                  <div>
                    <span className="text-[10px] font-mono text-slate-500 uppercase">Terms</span>
                    <p className="font-bold text-amber-400 text-xs">{machine.rateOrPrice}</p>
                  </div>

                  <a
                    href={buildWhatsAppLink(machine)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className={`px-3 py-2 rounded-lg font-bold text-xs transition flex items-center gap-1.5 shadow ${
                      isSale
                        ? "bg-blue-600 hover:bg-blue-500 text-white"
                        : "bg-emerald-600 hover:bg-emerald-500 text-white"
                    }`}
                  >
                    <WhatsAppIcon className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{isSale ? "Inquire" : "Dispatch"}</span>
                  </a>
                </div>
              </div>
            );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-1">
                {pages.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCurrentPage(idx)}
                    aria-label={`Go to machinery page ${idx + 1}`}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      idx === safePage
                        ? "w-7 bg-amber-500"
                        : "w-2 bg-slate-700 hover:bg-amber-400/70"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Fleet Yard Banner */}
        <div className="rounded-2xl bg-[#0b1120]/90 border border-white/10 hover:border-amber-500/30 transition p-5 sm:p-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
          <a
            href="https://share.google/Nwpark9FKdm2dR684"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-4 group"
          >
            <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-400 group-hover:bg-amber-500/20 group-hover:border-amber-500/50 flex items-center justify-center shrink-0 transition">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <div className="text-white group-hover:text-amber-400 font-bold text-sm transition flex flex-wrap items-center gap-2">
                <span>Machinery Yard &amp; Operations Depot</span>
                <span className="text-[11px] font-semibold text-amber-400 group-hover:underline">
                  View on Map →
                </span>
              </div>
              <p className="text-slate-400 mt-0.5">
                Address:{" "}
                <strong className="text-slate-200 group-hover:text-amber-300 transition">
                  {data.contacts.machineryYard.address}
                </strong>
              </p>
              <p className="text-slate-500 text-[11px] mt-0.5">
                Available for live equipment inspection, trial runs, and low-bed transport mobilization.
              </p>
            </div>
          </a>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href="https://share.google/Nwpark9FKdm2dR684"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-amber-500/40 text-amber-400 font-bold transition whitespace-nowrap inline-flex items-center gap-2"
            >
              <MapPin className="w-4 h-4" />
              <span>View on Map</span>
            </a>
            <a
              href={`tel:${data.contacts.hotlines[1].replace(/\s+/g, "")}`}
              className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black transition whitespace-nowrap inline-flex items-center gap-2"
            >
              <Phone className="w-4 h-4" />
              <span>Call Dispatch: {data.contacts.hotlines[1]}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Interactive Machinery Spec & Booking Modal */}
      {selectedMachine &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            onClick={() => setSelectedMachine(null)}
            className="fixed inset-0 z-[90] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl rounded-3xl bg-[#0b1120] border border-white/15 shadow-2xl overflow-hidden"
            >
              {/* Top Image Header */}
              <div className="relative h-56 sm:h-64 bg-slate-900">
                {selectedMachine.image ? (
                  <img
                    src={selectedMachine.image}
                    alt={selectedMachine.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Wrench className="w-14 h-14 text-amber-400/50" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b1120] via-[#0b1120]/30 to-transparent" />

                <button
                  type="button"
                  onClick={() => setSelectedMachine(null)}
                  aria-label="Close modal"
                  className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/60 hover:bg-amber-500 text-white hover:text-slate-950 border border-white/20 flex items-center justify-center transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="absolute bottom-4 left-6 right-6 flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <span className="px-2.5 py-0.5 rounded bg-amber-500 text-slate-950 text-[10px] font-mono font-black uppercase">
                      {selectedMachine.category} • {selectedMachine.badge}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black text-white mt-1.5">
                      {selectedMachine.name}
                    </h3>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[11px] font-mono font-bold">
                    {selectedMachine.availability}
                  </span>
                </div>
              </div>

              {/* Body Specs & Booking Options */}
              <div className="p-6 space-y-6">
                {/* Spec Matrix */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  {selectedMachine.specs.weightOrCap && (
                    <div className="rounded-xl bg-[#070b14] border border-white/10 p-3">
                      <div className="text-[10px] font-mono text-slate-500 uppercase">Capacity</div>
                      <div className="text-xs font-bold text-white mt-1">
                        {selectedMachine.specs.weightOrCap}
                      </div>
                    </div>
                  )}
                  {selectedMachine.specs.engine && (
                    <div className="rounded-xl bg-[#070b14] border border-white/10 p-3">
                      <div className="text-[10px] font-mono text-slate-500 uppercase">Engine</div>
                      <div className="text-xs font-bold text-white mt-1">
                        {selectedMachine.specs.engine}
                      </div>
                    </div>
                  )}
                  {selectedMachine.type === "rent" ? (
                    <div className="rounded-xl bg-[#070b14] border border-white/10 p-3">
                      <div className="text-[10px] font-mono text-slate-500 uppercase">Operator</div>
                      <div
                        className={`text-xs font-bold mt-1 ${
                          /not\s+included|without\s+operator/i.test(
                            selectedMachine.specs.operator || ""
                          )
                            ? "text-amber-400"
                            : "text-emerald-400"
                        }`}
                      >
                        {/not\s+included|without\s+operator/i.test(
                          selectedMachine.specs.operator || ""
                        )
                          ? "Operator Not Included"
                          : "Operator Included"}
                      </div>
                    </div>
                  ) : selectedMachine.specs.modelYear ? (
                    <div className="rounded-xl bg-[#070b14] border border-white/10 p-3">
                      <div className="text-[10px] font-mono text-slate-500 uppercase">
                        Model Year
                      </div>
                      <div className="text-xs font-bold text-white mt-1">
                        {selectedMachine.specs.modelYear}
                      </div>
                    </div>
                  ) : null}
                  <div className="rounded-xl bg-[#070b14] border border-white/10 p-3">
                    <div className="text-[10px] font-mono text-slate-500 uppercase">
                      Rate Terms
                    </div>
                    <div className="text-xs font-bold text-amber-400 mt-1">
                      {selectedMachine.rateOrPrice}
                    </div>
                  </div>
                </div>

                {/* Hire Configuration (for Rent / Both units) */}
                {selectedMachine.type !== "sale" && (
                  <div className="rounded-2xl border border-white/10 bg-[#070b14]/90 p-4 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                          <Fuel className="w-3.5 h-3.5 text-amber-400" />
                          <span>Fuel &amp; Rate Preference</span>
                        </div>
                        <div className="flex gap-1.5">
                          {(["wet", "dry"] as const).map((mode) => (
                            <button
                              key={mode}
                              type="button"
                              onClick={() => setHireRateMode(mode)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                                hireRateMode === mode
                                  ? "bg-amber-500 text-slate-950 border-amber-500"
                                  : "bg-white/5 text-slate-300 border-white/10 hover:border-white/25"
                              }`}
                            >
                              {mode === "wet" ? "Wet Rate (With Diesel)" : "Dry Rate (No Diesel)"}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-amber-400" />
                          <span>Hire Basis</span>
                        </div>
                        <div className="flex gap-1.5">
                          {(["Daily", "Weekly", "Monthly"] as const).map((dur) => (
                            <button
                              key={dur}
                              type="button"
                              onClick={() => setHireDuration(dur)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                                hireDuration === dur
                                  ? "bg-amber-500 text-slate-950 border-amber-500"
                                  : "bg-white/5 text-slate-300 border-white/10 hover:border-white/25"
                              }`}
                            >
                              {dur}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-white/10 text-[11px] text-slate-400">
                      {selectedMachine.type === "rent" && (
                        <span className="inline-flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          {/not\s+included|without\s+operator/i.test(
                            selectedMachine.specs.operator || ""
                          )
                            ? "Operator Not Included"
                            : "Operator Included"}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1.5">
                        <Gauge className="w-3.5 h-3.5 text-amber-400" />
                        Low-Bed Transport Arranged from Badalkumbura
                      </span>
                    </div>
                  </div>
                )}

                {/* Modal CTA Buttons */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
                  <a
                    href={`tel:${data.contacts.hotlines[1].replace(/\s+/g, "")}`}
                    className="px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white text-xs font-bold text-center transition inline-flex items-center justify-center gap-2"
                  >
                    <Phone className="w-4 h-4 text-amber-400" />
                    <span>Call Yard: {data.contacts.hotlines[1]}</span>
                  </a>

                  <a
                    href={buildWhatsAppLink(
                      selectedMachine,
                      selectedMachine.type === "sale"
                        ? `Hello Methum Construction, I would like to arrange an inspection & quotation to purchase the ${selectedMachine.name}.`
                        : `Hello Methum Construction, I would like to book the ${selectedMachine.name} (${hireDuration} basis, ${
                            hireRateMode === "wet"
                              ? "Wet Rate with Diesel"
                              : "Dry Rate without Diesel"
                          }). Please share availability & mobilization charges.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black uppercase tracking-wider text-center transition inline-flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20"
                  >
                    <WhatsAppIcon className="w-4 h-4" />
                    <span>
                      {selectedMachine.type === "sale"
                        ? "Request Sale Inspection on WhatsApp"
                        : "Dispatch / Quote via WhatsApp"}
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
