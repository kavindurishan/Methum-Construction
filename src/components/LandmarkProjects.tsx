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
  Wrench,
  Compass,
} from "lucide-react";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { siteConfig } from "@/data/siteData";
import type { ProjectItem } from "@/data/siteData";
import type { SiteData } from "@/lib/cmsStore";

const PROJECTS_PER_PAGE = 6;

const getPhotos = (p: ProjectItem): string[] =>
  p.images?.length ? p.images : p.image ? [p.image] : [];

const getCategoryIcon = (category: string) => {
  switch (category) {
    case "Roads & Highways":
      return Route;
    case "Building Construction":
      return Building2;
    case "Sports & Recreational Infrastructure":
      return Compass;
    case "Building Renovation & Maintenance":
      return Wrench;
    default:
      return Layers;
  }
};

/** Branded CAD / engineering blueprint cover for projects without site photos yet. */
function ProjectBlueprintCover({
  project,
  variant = "card",
}: {
  project: ProjectItem;
  variant?: "card" | "modal";
}) {
  const Icon = getCategoryIcon(project.category);
  const isOngoing = project.status === "Ongoing";
  const isModal = variant === "modal";

  return (
    <div className="relative w-full h-full overflow-hidden bg-gradient-to-br from-[#070d1c] via-[#0c1730] to-[#0a1224] select-none">
      {/* Fine CAD blueprint grid */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(148,163,184,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.07) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
      {/* Major structural grid lines */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(245,158,11,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(245,158,11,0.07) 1px, transparent 1px)",
          backgroundSize: "96px 96px",
        }}
      />
      {/* Ambient radial glow */}
      <div
        aria-hidden="true"
        className={`absolute -bottom-16 -right-16 w-56 h-56 rounded-full blur-3xl pointer-events-none ${
          isOngoing ? "bg-sky-500/15" : "bg-emerald-500/15"
        }`}
      />
      <div
        aria-hidden="true"
        className="absolute -top-16 -left-16 w-48 h-48 rounded-full bg-amber-500/10 blur-3xl pointer-events-none"
      />

      {/* Subtle architectural corner brackets */}
      <span className="absolute bottom-3 left-3 w-3 h-3 border-b border-l border-amber-500/35 pointer-events-none" />
      <span className="absolute bottom-3 right-3 w-3 h-3 border-b border-r border-amber-500/35 pointer-events-none" />

      {/* Center engineering emblem & dossier metadata */}
      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center px-6 pt-8 pb-5 text-center">
        <div
          className={`rounded-2xl bg-slate-900/75 border border-amber-500/30 shadow-[0_0_24px_-6px_rgba(245,158,11,0.25)] flex items-center justify-center transition-transform duration-500 group-hover:scale-105 ${
            isModal ? "w-16 h-16 mb-4" : "w-12 h-12 mb-3"
          }`}
        >
          <Icon className={`${isModal ? "w-8 h-8" : "w-6 h-6"} text-amber-400`} />
        </div>

        <div className="text-[10px] font-mono uppercase tracking-[0.22em] text-amber-400/80 font-bold">
          Methum Engineering // Dossier
        </div>

        {isModal && (
          <div className="mt-1.5 text-sm font-bold text-white/90 max-w-md line-clamp-2">
            {project.title}
          </div>
        )}

        <div className="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/10 text-[10px] font-mono text-slate-300">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isOngoing ? "bg-sky-400 animate-pulse" : "bg-emerald-400"
            }`}
          />
          <span>
            {isOngoing ? "Site Documentation In Progress" : "Verified Contract Record"}
          </span>
        </div>
      </div>

      {/* Bottom fade into card body */}
      {!isModal && (
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#0a0f1d] to-transparent pointer-events-none"
        />
      )}
    </div>
  );
}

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

  const categories = [
    "All",
    "Roads & Highways",
    "Building Construction",
    "Infrastructure",
    "Sports & Recreational Infrastructure",
    "Building Renovation & Maintenance",
  ];
  const uniqueYears = Array.from(new Set(data.projects.map((p) => p.year).filter(Boolean))).sort(
    (a, b) => b.localeCompare(a)
  );
  const years = ["All", ...uniqueYears];

  const totalCount = data.projects.length;
  const ongoingCount = data.projects.filter((p) => p.status === "Ongoing").length;
  const completedCount = data.projects.filter((p) => p.status === "Completed").length;

  const filteredProjects = data.projects.filter((p) => {
    const matchCategory = activeCategory === "All" || p.category === activeCategory;
    const matchYear = activeYear === "All" || p.year === activeYear;
    const matchStatus = activeStatus === "All" || p.status === activeStatus;
    return matchCategory && matchYear && matchStatus;
  }).sort((a, b) => {
    // 1. Ongoing projects always come first regardless of whether they have photos.
    const rank = (s: string) => (s === "Ongoing" ? 0 : 1);
    if (rank(a.status) !== rank(b.status)) return rank(a.status) - rank(b.status);

    // 2. Newest year first (e.g. 2026 before 2025).
    const yearDiff = (b.year || "").localeCompare(a.year || "");
    if (yearDiff !== 0) return yearDiff;

    // 3. For completed projects in the same year, order by completion time (most recently completed first).
    if (a.status === "Completed" && b.status === "Completed") {
      const timeA = a.completedAt ? Date.parse(a.completedAt) || 0 : 0;
      const timeB = b.completedAt ? Date.parse(b.completedAt) || 0 : 0;
      if (timeA !== timeB) return timeB - timeA;
    }

    return 0;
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
    setCurrentPage((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    setCurrentPage((prev) => Math.min(totalPages - 1, prev + 1));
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

        {/* Compact Minimal Modern Project Count Cards */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3 max-w-2xl mx-auto w-full">
          {/* Total Projects */}
          <button
            type="button"
            onClick={() => {
              setActiveStatus("All");
              setCurrentPage(0);
            }}
            className={`group relative overflow-hidden rounded-xl border px-2.5 py-2.5 sm:px-4 sm:py-3 text-center transition-all duration-300 cursor-pointer bg-gradient-to-b from-[#111a2e] to-[#080d19] ${
              activeStatus === "All"
                ? "border-amber-500/45 shadow-[0_0_18px_-6px_rgba(245,158,11,0.28)]"
                : "border-white/10 hover:border-amber-500/35"
            }`}
          >
            <div className="absolute top-0 inset-x-6 h-[1.5px] bg-gradient-to-r from-transparent via-amber-400/80 to-transparent" />
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 w-20 h-14 rounded-full bg-amber-500/15 blur-xl pointer-events-none" />
            <div className="relative z-10 text-xl sm:text-2xl font-black font-mono leading-tight tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-amber-200 via-amber-400 to-amber-500">
              <AnimatedCounter target={totalCount} />
            </div>
            <div className="relative z-10 mt-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-300">
              Total Projects
            </div>
          </button>

          {/* Ongoing */}
          <button
            type="button"
            onClick={() => {
              setActiveStatus((prev) => (prev === "Ongoing" ? "All" : "Ongoing"));
              setCurrentPage(0);
            }}
            className={`group relative overflow-hidden rounded-xl border px-2.5 py-2.5 sm:px-4 sm:py-3 text-center transition-all duration-300 cursor-pointer bg-gradient-to-b from-[#0e1b31] to-[#080d19] ${
              activeStatus === "Ongoing"
                ? "border-sky-400/55 shadow-[0_0_18px_-6px_rgba(56,189,248,0.3)]"
                : "border-white/10 hover:border-sky-400/35"
            }`}
          >
            <div className="absolute top-0 inset-x-6 h-[1.5px] bg-gradient-to-r from-transparent via-sky-400/80 to-transparent" />
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 w-20 h-14 rounded-full bg-sky-500/15 blur-xl pointer-events-none" />
            <div className="relative z-10 text-xl sm:text-2xl font-black font-mono leading-tight tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-sky-200 via-sky-400 to-blue-500">
              <AnimatedCounter target={ongoingCount} />
            </div>
            <div className="relative z-10 mt-0.5 inline-flex items-center justify-center gap-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-300">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
              <span>Ongoing</span>
            </div>
          </button>

          {/* Completed */}
          <button
            type="button"
            onClick={() => {
              setActiveStatus((prev) => (prev === "Completed" ? "All" : "Completed"));
              setCurrentPage(0);
            }}
            className={`group relative overflow-hidden rounded-xl border px-2.5 py-2.5 sm:px-4 sm:py-3 text-center transition-all duration-300 cursor-pointer bg-gradient-to-b from-[#0c2022] to-[#080d19] ${
              activeStatus === "Completed"
                ? "border-emerald-400/55 shadow-[0_0_18px_-6px_rgba(52,211,153,0.3)]"
                : "border-white/10 hover:border-emerald-400/35"
            }`}
          >
            <div className="absolute top-0 inset-x-6 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-400/80 to-transparent" />
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 w-20 h-14 rounded-full bg-emerald-500/15 blur-xl pointer-events-none" />
            <div className="relative z-10 text-xl sm:text-2xl font-black font-mono leading-tight tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-emerald-200 via-emerald-400 to-emerald-500">
              <AnimatedCounter target={completedCount} />
            </div>
            <div className="relative z-10 mt-0.5 inline-flex items-center justify-center gap-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>Completed</span>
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
              {totalPages > 1 && safePage > 0 && (
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Slide left"
                  className="flex absolute -left-3 sm:-left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/95 dark:bg-[#0a0f1d]/95 hover:bg-amber-500 dark:hover:bg-amber-500 text-amber-600 dark:text-amber-400 hover:text-slate-950 dark:hover:text-slate-950 border border-amber-500/40 shadow-xl dark:shadow-2xl dark:shadow-black/60 backdrop-blur items-center justify-center transition-all duration-200 hover:scale-110 cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}
              {totalPages > 1 && safePage < totalPages - 1 && (
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Slide right"
                  className="flex absolute -right-3 sm:-right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/95 dark:bg-[#0a0f1d]/95 hover:bg-amber-500 dark:hover:bg-amber-500 text-amber-600 dark:text-amber-400 hover:text-slate-950 dark:hover:text-slate-950 border border-amber-500/40 shadow-xl dark:shadow-2xl dark:shadow-black/60 backdrop-blur items-center justify-center transition-all duration-200 hover:scale-110 cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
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
                        return (
                        <Reveal key={project.id} index={pIdx}>
                        <article
                          onClick={() => openProject(project)}
                          className="group bg-white dark:bg-[#0a0f1d] border border-slate-200 dark:border-slate-800 hover:border-amber-500/50 rounded-2xl overflow-hidden flex flex-col cursor-pointer transition shadow-md hover:shadow-2xl dark:shadow-xl h-full"
                        >
                          {/* Top media */}
                          <div className="relative h-56 w-full overflow-hidden bg-slate-950">
                            {photos.length > 0 ? (
                              <>
                                <FadeImg
                                  src={photos[0]}
                                  alt={project.title}
                                  className="w-full h-full object-cover contrast-[1.04] saturate-[0.94] group-hover:saturate-100 group-hover:scale-105"
                                />
                                {/* Top & bottom cinematic vignette so raw site photos blend cleanly with dark cards & badges */}
                                <div
                                  aria-hidden="true"
                                  className="absolute inset-0 bg-gradient-to-b from-slate-950/60 via-transparent to-[#0a0f1d]/90 pointer-events-none"
                                />
                              </>
                            ) : (
                              <ProjectBlueprintCover project={project} variant="card" />
                            )}
                            <span className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide bg-slate-950/70 text-white backdrop-blur-md border border-white/15">
                              {project.category}
                            </span>
                            <span
                              className={`absolute top-3 right-3 z-10 px-2.5 py-1 rounded-full text-[10px] font-bold backdrop-blur-md border ${
                                project.status === "Completed"
                                  ? "bg-emerald-950/70 text-emerald-200 border-emerald-400/35"
                                  : "bg-sky-950/70 text-sky-200 border-sky-400/35"
                              }`}
                            >
                              {project.status} ({project.year})
                            </span>
                            {photos.length > 1 && (
                              <span className="absolute bottom-3 right-3 z-10 inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold bg-slate-950/75 text-white backdrop-blur-md border border-white/15">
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

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-1">
                {pages.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCurrentPage(idx)}
                    aria-label={`Go to projects page ${idx + 1}`}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      idx === safePage
                        ? "w-7 bg-amber-500"
                        : "w-2 bg-slate-300 dark:bg-slate-700 hover:bg-amber-400/70"
                    }`}
                  />
                ))}
              </div>
            )}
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
            <div className="relative h-72 sm:h-[440px] w-full bg-slate-950 overflow-hidden flex items-center justify-center">
              {photos.length > 0 ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photos[photoIdx]}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-30 pointer-events-none select-none"
                  />
                  <FadeImg
                    src={photos[photoIdx]}
                    alt={selected.title}
                    className="relative z-10 w-full h-full object-contain"
                  />
                </>
              ) : (
                <ProjectBlueprintCover project={selected} variant="modal" />
              )}
              <span className="absolute top-3 left-3 z-20 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide bg-black/45 text-white backdrop-blur-md border border-white/20">
                {selected.category}
              </span>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close"
                className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-black/60 hover:bg-amber-500 text-white hover:text-slate-950 flex items-center justify-center cursor-pointer transition"
              >
                <X className="w-5 h-5" />
              </button>
              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() => setPhotoIdx((i) => (i > 0 ? i - 1 : photos.length - 1))}
                    className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/60 hover:bg-amber-500 text-white hover:text-slate-950 flex items-center justify-center cursor-pointer transition"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() => setPhotoIdx((i) => (i < photos.length - 1 ? i + 1 : 0))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/60 hover:bg-amber-500 text-white hover:text-slate-950 flex items-center justify-center cursor-pointer transition"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <span className="absolute bottom-3 right-3 z-20 px-2 py-1 rounded-full text-[10px] font-bold bg-black/60 text-white">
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
                  <WhatsAppIcon className="w-4 h-4" /> WhatsApp Quote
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
