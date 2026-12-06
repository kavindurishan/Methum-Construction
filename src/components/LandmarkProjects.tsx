"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { siteConfig } from "@/data/siteData";
import type { SiteData } from "@/lib/cmsStore";

const PROJECTS_PER_PAGE = 6;

export default function LandmarkProjects({ data = siteConfig as SiteData }: { data?: SiteData }) {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [activeYear, setActiveYear] = useState<string>("All");
  const [currentPage, setCurrentPage] = useState<number>(0);

  const categories = ["All", "Roads & Highways", "Commercial Buildings", "Infrastructure"];
  const uniqueYears = Array.from(new Set(data.projects.map((p) => p.year).filter(Boolean))).sort(
    (a, b) => b.localeCompare(a)
  );
  const years = ["All", ...uniqueYears];

  const filteredProjects = data.projects.filter((p) => {
    const matchCategory = activeCategory === "All" || p.category === activeCategory;
    const matchYear = activeYear === "All" || p.year === activeYear;
    return matchCategory && matchYear;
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
    <section id="projects" className="scroll-mt-28 max-w-7xl mx-auto px-4 md:px-8 py-16 space-y-12">
      
      {/* Featured Civil Engineering Showcase Banner */}
      <div className="relative rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl dark:shadow-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-2">
          {/* Image Container */}
          <div className="relative min-h-[360px] lg:min-h-[480px]">
            <img
              src="/showcase.jpg"
              alt="Methum Construction Civil Infrastructure"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-transparent via-white/30 to-white dark:via-[#0f172a]/60 dark:to-[#0f172a]"></div>
          </div>

          {/* Content Box */}
          <div className="p-8 md:p-12 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-bold uppercase tracking-wider">
                Proven Track Record
              </div>
              
              <h3 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
                High-Durability Highways, Public Infrastructure & Commercial Facilities
              </h3>
              
              <p className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm leading-relaxed">
                From high-specification road metalling, asphalt second-coat tarring, and concrete pavements to institutional complexes, structural cladding, and deep drainage works, Methum Construction delivers civil engineering excellence across the Uva and national corridors.
              </p>

              {/* Technical Specifications Matrix */}
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800 text-xs">
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Road Engineering</div>
                  <div className="font-bold text-slate-900 dark:text-white mt-0.5">Metalling, Tarring & Concrete</div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Quality Standard</div>
                  <div className="font-bold text-slate-900 dark:text-white mt-0.5">RDA / CIDA Compliant</div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Institutional Projects</div>
                  <div className="font-bold text-slate-900 dark:text-white mt-0.5">District Secretariats & Sacred Cities</div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Project Delivery</div>
                  <div className="font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">100% On-Time Completion</div>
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
                className="px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-white font-bold text-xs dark:border-slate-700 transition"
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
                      {pageProjects.map((project) => (
                        <div
                          key={project.id}
                          className="bg-white dark:bg-[#0a0f1d] border border-slate-200 dark:border-slate-800 hover:border-amber-500/50 rounded-2xl p-6 flex flex-col justify-between space-y-4 transition group shadow-lg dark:shadow-xl md:h-[450px]"
                        >
                          <div className="space-y-3">
                            <div className="flex items-center justify-between gap-2">
                              <span className="px-2.5 py-1 rounded text-[10px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 uppercase tracking-wide">
                                {project.category}
                              </span>
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                  project.status === "Completed"
                                    ? "bg-emerald-500/15 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                                    : "bg-blue-500/15 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-500/30"
                                }`}
                              >
                                {project.status} ({project.year})
                              </span>
                            </div>

                            <div>
                              <h4 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition leading-snug line-clamp-2">
                                {project.title}
                              </h4>
                            </div>

                            <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1 bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl border border-slate-200 dark:border-slate-800/60">
                              <div className="truncate">
                                <strong className="text-slate-800 dark:text-slate-300">Client:</strong> {project.client}
                              </div>
                              <div className="truncate">
                                <strong className="text-slate-800 dark:text-slate-300">Location:</strong> {project.location}
                              </div>
                            </div>

                            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
                              {project.scope}
                            </p>

                            {/* Highlights */}
                            <div className="bg-slate-50 dark:bg-slate-900/80 p-3 rounded-xl border border-slate-200 dark:border-slate-800/80 space-y-1 text-[11px] text-slate-700 dark:text-slate-300">
                              {project.highlights.map((hl, hIdx) => (
                                <div key={hIdx} className="flex items-center gap-2">
                                  <span className="text-amber-500 dark:text-amber-400 font-bold">✓</span>
                                  <span>{hl}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="pt-3 border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-between text-xs">
                            <span className="text-slate-500 text-[11px]">
                              Verified Civil Contract
                            </span>
                            <Link
                              href="/#contact"
                              className="text-amber-600 hover:text-amber-500 dark:text-amber-400 dark:hover:text-amber-300 font-bold flex items-center gap-1"
                            >
                              Inquire Scope →
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
