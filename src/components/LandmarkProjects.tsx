"use client";

import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Camera,
  X,
  MapPin,
  ArrowUpRight,
  Route,
  Building2,
  Layers,
  MessageCircle,
  FolderKanban,
  Activity,
  CheckCircle2,
} from "lucide-react";
import { siteConfig } from "@/data/siteData";
import type { ProjectItem } from "@/data/siteData";
import type { SiteData } from "@/lib/cmsStore";

const PROJECTS_PER_PAGE = 6;

const getPhotos = (p: ProjectItem): string[] =>
  p.images?.length ? p.images : p.image ? [p.image] : [];

/** Lazy-loaded image that fades in from a blur once loaded. */
function FadeImg({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  const [loaded, setLoaded] = useState(false);
  const ref = useRef<HTMLImageElement | null>(null);
  useEffect(() => {
    setLoaded(false);
    if (ref.current?.complete && ref.current.naturalWidth > 0) setLoaded(true);
  }, [src]);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      key={src}
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onLoad={() => setLoaded(true)}
      className={`${className} transition-all duration-700 ${loaded ? "opacity-100 blur-0" : "opacity-0 blur-md"}`}
    />
  );
}

/** Fades + slides its children in both when scrolling down and back up. */
function Reveal({ children, index = 0 }: { children: React.ReactNode; index?: number }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(false);
  const [fromTop, setFromTop] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShown(true);
          } else {
            setFromTop(entry.boundingClientRect.top < 0);
            setShown(false);
          }
        }
      },
      { threshold: 0.06, rootMargin: "-16px 0px -16px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      style={{ transitionDelay: shown ? `${(index % 3) * 80}ms` : "0ms" }}
      className={`h-full transition-all duration-700 ease-out ${
        shown
          ? "opacity-100 translate-y-0"
          : fromTop
          ? "opacity-0 -translate-y-5"
          : "opacity-0 translate-y-6"
      }`}
    >
      {children}
    </div>
  );
}

function ProgressBar({ value }: { value: number }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wide">
        <span className="text-blue-500 dark:text-blue-400">Work in progress</span>
        <span className="text-slate-700 dark:text-slate-200">{value}%</span>
      </div>
      <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all duration-1000"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

function AnimatedCounter({ target }: { target: number }) {
  const [display, setDisplay] = useState(target);
  const ref = useRef<HTMLSpanElement | null>(null);
  const animatedOnceRef = useRef(false);

  useEffect(() => {
    setDisplay(target);
  }, [target]);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !animatedOnceRef.current) {
          animatedOnceRef.current = true;
          const start = performance.now();
          const duration = 850;
          const step = (now: number) => {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplay(Math.round(eased * target));
            if (progress < 1) {
              requestAnimationFrame(step);
            } else {
              setDisplay(target);
            }
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [target]);

  return <span ref={ref}>{display}</span>;
}

export default function LandmarkProjects({ data = siteConfig as SiteData }: { data?: SiteData }) {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [activeYear, setActiveYear] = useState<string>("All");
  const [activeStatus, setActiveStatus] = useState<"All" | "Ongoing" | "Completed">("All");
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [selected, setSelected] = useState<ProjectItem | null>(null);
  const [photoIdx, setPhotoIdx] = useState<number>(0);

  const openProject = (p: ProjectItem) => {
    setSelected(p);
    setPhotoIdx(0);
  };

  useEffect(() => {
    if (!selected) return;
    const count = getPhotos(selected).length;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setSelected(null); }
      if (count > 1 && e.key === "ArrowRight") setPhotoIdx((i) => (i + 1) % count);
      if (count > 1 && e.key === "ArrowLeft") setPhotoIdx((i) => (i - 1 + count) % count);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  const categories = ["All", "Roads & Highways", "Commercial Buildings", "Infrastructure"];
  const uniqueYears = Array.from(new Set(data.projects.map((p) => p.year).filter(Boolean))).sort(
    (a, b) => b.localeCompare(a)
  );
  const years = ["All", ...uniqueYears];

  const totalCount = data.projects.length;
  const ongoingCount = data.projects.filter((p) => p.status === "Ongoing").length;
  const completedCount = data.projects.filter((p) => p.status === "Completed").length;
  const completionPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 100;
  const ongoingPct = totalCount > 0 ? Math.round((ongoingCount / totalCount) * 100) : 0;

  const filteredProjects = data.projects.filter((p) => {
    const matchCategory = activeCategory === "All" || p.category === activeCategory;
    const matchYear = activeYear === "All" || p.year === activeYear;
    const matchStatus = activeStatus === "All" || p.status === activeStatus;
    return matchCategory && matchYear && matchStatus;
  }).sort((a, b) => {
    // Ongoing first, then by year (newest first); same year keeps the order they were added.
    const rank = (s: string) => (s === "Ongoing" ? 0 : 1);
    if (rank(a.status) !== rank(b.status)) return rank(a.status) - rank(b.status);
    return (b.year || "").localeCompare(a.year || "");
  });

  const totalPages = Math.max(1, Math.ceil(filteredProjects.length / PROJECTS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages - 1);

  const pages = Array.from({ length: totalPages }, (_, pageIdx) =>
    filteredProjects.slice(
      pageIdx * PROJECTS_PER_PAGE,
      (pageIdx + 1) * PROJECTS_PER_PAGE
    )
  );

  const handleCategoryChange = (cat: string) => {
    setActiveCategory(cat);
    setCurrentPage(0);
  };

  const handleYearChange = (yr: string) => {
    setActiveYear(yr);
    setCurrentPage(0);
  };

  const handlePrev = () => {
    setCurrentPage((prev) => (prev > 0 ? prev - 1 : totalPages - 1));
  };

  const handleNext = () => {
    setCurrentPage((prev) => (prev < totalPages - 1 ? prev + 1 : 0));
  };

  return (
    <section id="projects" className="scroll-mt-28 max-w-7xl mx-auto px-4 md:px-8 py-16 sm:py-20 space-y-12">
      
      {/* Featured Civil Engineering Showcase Banner */}
      <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-[#0b1120] shadow-2xl">
        <span className="absolute top-3 left-3 z-20 text-[10px] font-mono text-amber-500/50 select-none">+</span>
        <span className="absolute top-3 right-3 z-20 text-[10px] font-mono text-amber-500/50 select-none">+</span>
        <div className="grid grid-cols-1 lg:grid-cols-2">
          {/* Image Container */}
          <div className="relative min-h-[340px] lg:min-h-[460px]">
            <img
              src="/showcase.jpg"
              alt="Methum Construction Civil Infrastructure"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-transparent via-[#0b1120]/50 to-[#0b1120]"></div>
          </div>

          {/* Content Box */}
          <div className="p-8 md:p-12 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[11px] font-mono font-bold uppercase tracking-widest">
                04 // Proven Track Record
              </div>
              
              <h3 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight leading-tight">
                High-Durability Highways, Public Infrastructure &amp; Commercial Facilities
              </h3>
              
              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                From high-specification road metalling, asphalt second-coat tarring, and concrete pavements to institutional complexes, structural cladding, and deep drainage works, Methum Construction delivers civil engineering excellence across the Uva and national corridors.
              </p>

              {/* Technical Specifications Matrix */}
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10 text-xs">
                <div>
                  <div className="text-slate-400 font-mono text-[10px] uppercase">Road Engineering</div>
                  <div className="font-bold text-white mt-0.5">Metalling, Tarring &amp; Concrete</div>
                </div>
                <div>
                  <div className="text-slate-400 font-mono text-[10px] uppercase">Quality Standard</div>
                  <div className="font-bold text-white mt-0.5">CIDA / PRDA Compliant</div>
                </div>
                <div>
                  <div className="text-slate-400 font-mono text-[10px] uppercase">Institutional Projects</div>
                  <div className="font-bold text-white mt-0.5">District Secretariats &amp; Sacred Cities</div>
                </div>
                <div>
                  <div className="text-slate-400 font-mono text-[10px] uppercase">Project Delivery</div>
                  <div className="font-bold text-emerald-400 mt-0.5">100% On-Time Completion</div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/#contact"
                className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition uppercase tracking-wider"
              >
                Request Project Quotation
              </Link>
              <a
                href={`tel:${data.contacts.hotlines[0].replace(/\s+/g, "")}`}
                className="px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-bold text-xs border border-white/10 transition"
              >
                Call Project Engineering Desk
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Projects Gallery Section */}
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-500">
              Contract Portfolio
            </div>
            <div className="flex flex-wrap items-center gap-3 mt-1">
              <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">
                Featured Landmark Projects
              </h2>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-700 dark:text-amber-300 text-xs font-bold">
                <span>{filteredProjects.length}</span>
                <span>
                  {filteredProjects.length === 1 ? "Project" : "Projects"}
                  {activeYear === "All" ? " (2025 & 2026)" : ` in ${activeYear}`}
                </span>
              </span>
            </div>
            <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
              Explore our completed government tenders, provincial road contracts, and institutional building developments.
            </p>
          </div>

          {/* Filter Tabs: Year & Category */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            {/* Year Filter Tabs */}
            <div className="flex items-center gap-1.5 p-1.5 bg-slate-100 dark:bg-[#0b1120] rounded-xl border border-amber-500/30 text-xs font-semibold">
              <span className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 px-2 font-bold">
                Year:
              </span>
              {years.map((yr) => (
                <button
                  key={yr}
                  onClick={() => handleYearChange(yr)}
                  className={`px-3 py-1.5 rounded-lg transition font-bold cursor-pointer ${
                    activeYear === yr
                      ? "bg-amber-500 text-slate-950"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-slate-800"
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>

            {/* Category Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 dark:bg-[#0b1120] rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => handleCategoryChange(cat)}
                  className={`px-3 py-1.5 rounded-lg transition font-bold cursor-pointer ${
                    activeCategory === cat
                      ? "bg-amber-500 text-slate-950"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-slate-800"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Modern Architectural Project KPI Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Card 1: Total Projects */}
          <button
            type="button"
            onClick={() => {
              setActiveStatus("All");
              setCurrentPage(0);
            }}
            className={`group relative overflow-hidden rounded-2xl border p-5 sm:p-6 text-left transition-all duration-300 cursor-pointer bg-gradient-to-br from-[#111a30] via-[#0b1120] to-[#070b14] ${
              activeStatus === "All"
                ? "border-amber-500/60 shadow-[0_0_30px_-8px_rgba(245,158,11,0.3)]"
                : "border-white/10 hover:border-amber-500/40 shadow-xl"
            }`}
          >
            <div className="absolute top-0 inset-x-6 h-[2px] bg-gradient-to-r from-transparent via-amber-400 to-transparent opacity-90" />
            <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-amber-500/15 blur-2xl pointer-events-none group-hover:bg-amber-500/25 transition" />

            <div className="relative z-10 flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-widest text-amber-400/90">
                  <span>01 // PORTFOLIO</span>
                </span>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-3xl sm:text-4xl font-black font-mono tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-amber-200 via-amber-400 to-amber-500">
                    <AnimatedCounter target={totalCount} />
                  </span>
                  <span className="text-[11px] font-mono font-semibold text-amber-400/80">
                    CONTRACTS
                  </span>
                </div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-white mt-1">
                  Total Projects
                </div>
              </div>

              <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-500/35 text-amber-400 flex items-center justify-center shrink-0 shadow-inner group-hover:scale-105 transition-transform">
                <FolderKanban className="w-5 h-5" />
              </div>
            </div>

            <div className="relative z-10 mt-4 pt-3 border-t border-white/10 space-y-1.5">
              <div className="h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
                <div className="h-full w-full rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-300" />
              </div>
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                <span>Roads, Buildings &amp; Civil</span>
                <span className="text-amber-300 font-bold">
                  {activeStatus === "All" ? "Showing All" : "View All →"}
                </span>
              </div>
            </div>
          </button>

          {/* Card 2: Ongoing Projects */}
          <button
            type="button"
            onClick={() => {
              setActiveStatus((prev) => (prev === "Ongoing" ? "All" : "Ongoing"));
              setCurrentPage(0);
            }}
            className={`group relative overflow-hidden rounded-2xl border p-5 sm:p-6 text-left transition-all duration-300 cursor-pointer bg-gradient-to-br from-[#0e1b33] via-[#0b1120] to-[#070b14] ${
              activeStatus === "Ongoing"
                ? "border-sky-400/70 shadow-[0_0_30px_-8px_rgba(56,189,248,0.35)]"
                : "border-white/10 hover:border-sky-400/45 shadow-xl"
            }`}
          >
            <div className="absolute top-0 inset-x-6 h-[2px] bg-gradient-to-r from-transparent via-sky-400 to-transparent opacity-90" />
            <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-sky-500/15 blur-2xl pointer-events-none group-hover:bg-sky-500/25 transition" />

            <div className="relative z-10 flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-widest text-sky-400">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-sky-400" />
                  </span>
                  <span>02 // ACTIVE SITES</span>
                </span>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-3xl sm:text-4xl font-black font-mono tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-sky-200 via-sky-400 to-blue-500">
                    <AnimatedCounter target={ongoingCount} />
                  </span>
                  <span className="text-[11px] font-mono font-semibold text-sky-400/80">
                    IN PROGRESS
                  </span>
                </div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-white mt-1">
                  Ongoing
                </div>
              </div>

              <div className="w-11 h-11 rounded-xl bg-sky-500/15 border border-sky-400/35 text-sky-400 flex items-center justify-center shrink-0 shadow-inner group-hover:scale-105 transition-transform">
                <Activity className="w-5 h-5" />
              </div>
            </div>

            <div className="relative z-10 mt-4 pt-3 border-t border-white/10 space-y-1.5">
              <div className="h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 to-sky-300 transition-all duration-700"
                  style={{ width: `${Math.max(ongoingCount > 0 ? 14 : 0, ongoingPct)}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                <span>Live Ground Execution</span>
                <span className="text-sky-300 font-bold">
                  {activeStatus === "Ongoing" ? "Filtered ✓" : `${ongoingPct}% Active`}
                </span>
              </div>
            </div>
          </button>

          {/* Card 3: Completed Projects */}
          <button
            type="button"
            onClick={() => {
              setActiveStatus((prev) => (prev === "Completed" ? "All" : "Completed"));
              setCurrentPage(0);
            }}
            className={`group relative overflow-hidden rounded-2xl border p-5 sm:p-6 text-left transition-all duration-300 cursor-pointer bg-gradient-to-br from-[#0c2122] via-[#0b1120] to-[#070b14] ${
              activeStatus === "Completed"
                ? "border-emerald-400/70 shadow-[0_0_30px_-8px_rgba(52,211,153,0.35)]"
                : "border-white/10 hover:border-emerald-400/45 shadow-xl"
            }`}
          >
            <div className="absolute top-0 inset-x-6 h-[2px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent opacity-90" />
            <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-emerald-500/15 blur-2xl pointer-events-none group-hover:bg-emerald-500/25 transition" />

            <div className="relative z-10 flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-400">
                  <span>03 // DELIVERED</span>
                </span>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-3xl sm:text-4xl font-black font-mono tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-emerald-200 via-emerald-400 to-emerald-500">
                    <AnimatedCounter target={completedCount} />
                  </span>
                  <span className="text-[11px] font-mono font-semibold text-emerald-400/80">
                    HANDED OVER
                  </span>
                </div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-white mt-1">
                  Completed
                </div>
              </div>

              <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-400 flex items-center justify-center shrink-0 shadow-inner group-hover:scale-105 transition-transform">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>

            <div className="relative z-10 mt-4 pt-3 border-t border-white/10 space-y-1.5">
              <div className="h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-300 transition-all duration-700"
                  style={{ width: `${completionPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                <span>100% On-Time Handover</span>
                <span className="text-emerald-300 font-bold">
                  {activeStatus === "Completed" ? "Filtered ✓" : `${completionPct}% Delivered`}
                </span>
              </div>
            </div>
          </button>
        </div>

        {/* Projects Sideways Carousel (6 per slide) */}
        {filteredProjects.length === 0 ? (
          <div className="bg-white dark:bg-[#0a0f1d] border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center space-y-3">
            <p className="text-slate-600 dark:text-slate-300 text-sm font-semibold">
              No projects match the selected year and category filter.
            </p>
            <button
              onClick={() => {
                setActiveCategory("All");
                setActiveYear("All");
                setActiveStatus("All");
                setCurrentPage(0);
              }}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition cursor-pointer"
            >
              Show All Projects
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Sideways Sliding Viewport + Floating Side Arrows */}
            <div className="relative group/carousel">
              {totalPages > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Slide left"
                    className="flex absolute -left-3 sm:-left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/95 dark:bg-[#0a0f1d]/95 hover:bg-amber-500 dark:hover:bg-amber-500 text-amber-600 dark:text-amber-400 hover:text-slate-950 dark:hover:text-slate-950 border border-amber-500/40 shadow-xl dark:shadow-2xl dark:shadow-black/60 backdrop-blur items-center justify-center transition-all duration-200 hover:scale-110 cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Slide right"
                    className="flex absolute -right-3 sm:-right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/95 dark:bg-[#0a0f1d]/95 hover:bg-amber-500 dark:hover:bg-amber-500 text-amber-600 dark:text-amber-400 hover:text-slate-950 dark:hover:text-slate-950 border border-amber-500/40 shadow-xl dark:shadow-2xl dark:shadow-black/60 backdrop-blur items-center justify-center transition-all duration-200 hover:scale-110 cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}

              <div className="overflow-hidden rounded-2xl">
                <div
                  className="flex items-start transition-transform duration-500 ease-out"
                  style={{ transform: `translateX(-${safePage * 100}%)` }}
                >
                  {pages.map((pageProjects, pageIdx) => (
                    <div
                      key={pageIdx}
                      className="w-full shrink-0 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start"
                    >
                      {pageProjects.map((project, pIdx) => {
                        const photos = getPhotos(project);
                        const PlaceholderIcon = project.category === "Roads & Highways" ? Route : project.category === "Commercial Buildings" ? Building2 : Layers;
                        return (
                        <Reveal key={project.id} index={pIdx}>
                        <article
                          onClick={() => openProject(project)}
                          className="group bg-white dark:bg-[#0a0f1d] border border-slate-200 dark:border-slate-800 hover:border-amber-500/50 rounded-2xl overflow-hidden flex flex-col cursor-pointer transition shadow-md hover:shadow-2xl dark:shadow-xl h-full"
                        >
                          {/* Top media */}
                          <div className="relative h-56 w-full overflow-hidden bg-slate-950">
                            {photos.length > 0 ? (
                              <FadeImg
                                src={photos[0]}
                                alt={project.title}
                                className="w-full h-full object-cover group-hover:scale-105"
                              />
                            ) : (
                              <div className="w-full h-full bg-gradient-to-br from-slate-900 via-[#0f1a33] to-amber-900/40 flex items-center justify-center">
                                <PlaceholderIcon className="w-16 h-16 text-amber-500/60 group-hover:scale-110 transition-transform duration-500" />
                              </div>
                            )}
                            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide bg-black/45 text-white backdrop-blur-md border border-white/20">
                              {project.category}
                            </span>
                            <span
                              className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-bold backdrop-blur-md border ${
                                project.status === "Completed"
                                  ? "bg-emerald-500/30 text-emerald-100 border-emerald-300/40"
                                  : "bg-blue-500/30 text-blue-100 border-blue-300/40"
                              }`}
                            >
                              {project.status} ({project.year})
                            </span>
                            {photos.length > 1 && (
                              <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold bg-black/55 text-white backdrop-blur-md">
                                <Camera className="w-3 h-3" /> {photos.length}
                              </span>
                            )}
                          </div>

                          {/* Body */}
                          <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                            <div className="space-y-2">
                              <h4 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition leading-snug line-clamp-2">
                                {project.title}
                              </h4>
                              <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                                <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                                <span className="truncate">{project.location}</span>
                              </p>
                              {project.status === "Ongoing" && typeof project.progress === "number" && (
                                <div className="pt-2"><ProgressBar value={project.progress} /></div>
                              )}
                            </div>

                            <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-3">
                              <div className="flex flex-wrap gap-1.5">
                                {project.highlights.slice(0, 3).map((hl, hIdx) => (
                                  <span
                                    key={hIdx}
                                    className="px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 text-[10px] font-mono"
                                  >
                                    {hl}
                                  </span>
                                ))}
                              </div>
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-semibold text-slate-700 dark:text-slate-300">Inspect Project Details</span>
                                <span className="inline-flex items-center gap-1 font-bold text-amber-600 dark:text-amber-400 group-hover:translate-x-0.5 transition-transform">
                                  View Project <ArrowUpRight className="w-4 h-4" />
                                </span>
                              </div>
                            </div>
                          </div>
                        </article>
                        </Reveal>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Project detail modal */}
      {selected && typeof document !== "undefined" && createPortal((() => {
        const photos = getPhotos(selected);
        return (
        <div
          className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-[#0a0f1d] border border-slate-200 dark:border-slate-800 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header image / gallery */}
            <div className="relative h-56 sm:h-72 w-full bg-slate-950">
              {photos.length > 0 ? (
                <FadeImg src={photos[photoIdx]} alt={selected.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-slate-900 via-[#0f1a33] to-amber-900/40 flex items-center justify-center">
                  <Layers className="w-16 h-16 text-amber-500/60" />
                </div>
              )}
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide bg-black/45 text-white backdrop-blur-md border border-white/20">
                {selected.category}
              </span>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close"
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/60 hover:bg-amber-500 text-white hover:text-slate-950 flex items-center justify-center cursor-pointer transition"
              >
                <X className="w-5 h-5" />
              </button>
              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() => setPhotoIdx((i) => (i > 0 ? i - 1 : photos.length - 1))}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-amber-500 text-white hover:text-slate-950 flex items-center justify-center cursor-pointer transition"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() => setPhotoIdx((i) => (i < photos.length - 1 ? i + 1 : 0))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-amber-500 text-white hover:text-slate-950 flex items-center justify-center cursor-pointer transition"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <span className="absolute bottom-3 right-3 px-2 py-1 rounded-full text-[10px] font-bold bg-black/60 text-white">
                    {photoIdx + 1} / {photos.length}
                  </span>
                </>
              )}
            </div>

            <div className="p-6 sm:p-8 space-y-5">
              {photos.length > 1 && (
                <div className="flex gap-2 overflow-x-auto">
                  {photos.map((src, i) => (
                    <button
                      key={src.slice(-24) + i}
                      type="button"
                      onClick={() => setPhotoIdx(i)}
                      className={`w-16 h-12 shrink-0 rounded-lg overflow-hidden border-2 cursor-pointer transition ${
                        i === photoIdx ? "border-amber-500" : "border-transparent opacity-60 hover:opacity-100"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                  <span
                    className={`px-2.5 py-1 rounded-full border ${
                      selected.status === "Completed"
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                        : "bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30"
                    }`}
                  >
                    {selected.status} ({selected.year})
                  </span>
                  <span className="text-slate-500">Verified Civil Contract</span>
                </div>
                <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white leading-tight">{selected.title}</h3>
              </div>

              <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1 bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl border border-slate-200 dark:border-slate-800/60">
                <div><strong className="text-slate-800 dark:text-slate-300">Client:</strong> {selected.client}</div>
                <div><strong className="text-slate-800 dark:text-slate-300">Location:</strong> {selected.location}</div>
              </div>

              {selected.status === "Ongoing" && typeof selected.progress === "number" && (
                <ProgressBar value={selected.progress} />
              )}

              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{selected.scope}</p>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-900/80 p-4 space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">Key Highlights</div>
                {selected.highlights.map((hl, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                    <span className="text-amber-500 font-bold">✓</span>
                    <span>{hl}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <a
                  href={`https://wa.me/${(data.contacts.whatsapp || "").replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                    `Hello Methum Construction, I would like a quotation for a project similar to: ${selected.title} (${selected.location}).`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-black text-xs uppercase tracking-wider transition"
                >
                  <MessageCircle className="w-4 h-4" /> WhatsApp Quote
                </a>
                <Link
                  href="/#contact"
                  onClick={() => setSelected(null)}
                  className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider transition"
                >
                  Inquire About This Scope →
                </Link>
              </div>
            </div>
          </div>
        </div>
        );
      })(), document.body)}
    </section>
  );
}
