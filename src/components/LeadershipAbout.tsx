import React from "react";
import { siteConfig } from "@/data/siteData";
import type { SiteData } from "@/lib/cmsStore";

export default function LeadershipAbout({ data = siteConfig as SiteData }: { data?: SiteData }) {
  return (
    <section id="about" className="scroll-mt-28 relative max-w-7xl mx-auto px-4 md:px-8 py-16 space-y-12 overflow-hidden">
      {/* Subtle Ambient Radial Glow (Static) */}
      <div className="absolute top-1/2 left-0 -translate-y-1/2 w-96 h-96 bg-amber-500/10 dark:bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        {/* Left Column: Corporate Legacy */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-bold uppercase tracking-wider">
            Our Experience & Vision
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
            Over a Decade of Solid Civil & Infrastructure Experience
          </h2>

          <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
            Registered officially as Methum Construction, our operations represent more than 10 years of active field experience in civil road contracting, municipal drainage systems, and government building construction across Monaragala and the Uva province.
          </p>

          <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed">
            From executing provincial road metalling and second-coat bitumen tarring to upgrading District Secretariat facilities and maintaining an active heavy plant machinery fleet, we deliver high-reliability civil infrastructure conforming to national standards.
          </p>

          {/* Core Values Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="bg-white dark:bg-slate-900/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none space-y-1">
              <div className="text-amber-600 dark:text-amber-400 font-bold text-sm">Workmanship</div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">Strict adherence to RDA & CIDA civil specs.</p>
            </div>
            <div className="bg-white dark:bg-slate-900/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none space-y-1">
              <div className="text-amber-600 dark:text-amber-400 font-bold text-sm">Reliability</div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">Proven track record of 100% on-time delivery.</p>
            </div>
            <div className="bg-white dark:bg-slate-900/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none space-y-1">
              <div className="text-amber-600 dark:text-amber-400 font-bold text-sm">Equipment</div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">In-house plant fleet ready for deployment.</p>
            </div>
          </div>
        </div>

        {/* Right Column: Founder's Message */}
        <div className="lg:col-span-6">
          <div className="bg-white dark:bg-gradient-to-br dark:from-[#0f172a] dark:via-[#0a0f1d] dark:to-[#070b14] border border-amber-500/30 rounded-3xl p-8 md:p-10 shadow-xl dark:shadow-2xl relative">
            <div className="text-6xl text-amber-500/20 font-serif leading-none absolute top-6 right-8">
              “
            </div>

            <div className="space-y-4 relative z-10">
              <div className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                Message from the Founder
              </div>

              <blockquote className="text-slate-700 dark:text-slate-200 text-sm md:text-base leading-relaxed italic">
                &ldquo;{data.leadership.message}&rdquo;
              </blockquote>

              <div className="pt-6 border-t border-slate-200 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-[10px] font-bold uppercase tracking-wider mb-1">
                    <span>★</span>
                    <span>Executive Leadership</span>
                  </div>
                  <h4 className="font-extrabold text-slate-900 dark:text-white text-lg sm:text-xl tracking-tight">
                    {data.leadership.directorName}
                  </h4>
                  <p className="text-xs sm:text-sm text-amber-600 dark:text-amber-400 font-bold">
                    {data.leadership.title}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {data.company.name} • Badalkumbura, Monaragala
                  </p>
                  <p className="text-[11px] text-slate-500 font-medium flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                    <span className="whitespace-nowrap">{data.company.cidaGrading}</span>
                    <span className="whitespace-nowrap">• Reg No: {data.company.cidaRegNo}</span>
                    <span className="whitespace-nowrap">• {data.company.businessRegistration}</span>
                  </p>
                </div>

                {/* Owner Executive Portrait - Enlarged with Face Focus */}
                <div className="relative shrink-0 self-start sm:self-center">
                  <div className="w-28 h-28 sm:w-32 sm:h-32 md:w-36 md:h-36 rounded-2xl overflow-hidden border-2 border-amber-500/70 shadow-2xl shadow-amber-500/25 bg-slate-100 dark:bg-slate-900 ring-4 ring-amber-500/15 group">
                    <img
                      src={data.leadership.image}
                      alt={`${data.leadership.directorName} - Founder & Proprietor`}
                      className="w-full h-full object-cover group-hover:scale-[1.45] transition duration-500"
                      style={{ transform: "scale(1.36)", transformOrigin: "50% 20%" }}
                    />
                  </div>
                  <div className="absolute -bottom-2 -right-2 px-2.5 py-1 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-black text-[10px] uppercase tracking-wider shadow-lg border border-white dark:border-slate-900 flex items-center gap-1">
                    <span>✓</span>
                    <span>FOUNDER</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Single-Line Huge Kinetic Typo Word Panel (Empty Space Accent) */}
      <div className="-mx-4 md:-mx-8 pt-8 sm:pt-12 relative overflow-hidden select-none group">
        {/* Left & Right Smooth Edge Fade Masks */}
        <div className="absolute inset-y-0 left-0 w-20 sm:w-36 bg-gradient-to-r from-slate-50 via-slate-50/90 dark:from-[#070b14] dark:via-[#070b14]/90 to-transparent z-10 pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-20 sm:w-36 bg-gradient-to-l from-slate-50 via-slate-50/90 dark:from-[#070b14] dark:via-[#070b14]/90 to-transparent z-10 pointer-events-none" />

        {/* Marquee Track Container */}
        <div className="border-y border-amber-500/25 dark:border-amber-500/20 py-4 sm:py-5 bg-white/80 dark:bg-slate-950/50 backdrop-blur-sm">
          <div className="flex w-max whitespace-nowrap animate-kinetic-left group-hover:[animation-play-state:paused] text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black font-mono tracking-widest">
            <span className="flex items-center gap-6 sm:gap-8 shrink-0 pr-6 sm:pr-8">
              <span className="text-stroke-amber-bold">METHUM CONSTRUCTION</span>
              <span className="text-amber-500 dark:text-amber-400 text-xl sm:text-2xl font-normal">✦</span>
              <span className="text-slate-900 dark:text-white font-extrabold tracking-tight">CIVIL ENGINEERING</span>
              <span className="text-amber-500 dark:text-amber-400 text-xl sm:text-2xl font-normal">✦</span>
              <span className="text-stroke-amber-bold">CIDA GRADE C6</span>
              <span className="text-amber-500 dark:text-amber-400 text-xl sm:text-2xl font-normal">✦</span>
              <span className="text-amber-600 dark:text-amber-400 font-extrabold tracking-tight">HEAVY PLANT FLEET</span>
              <span className="text-amber-500 dark:text-amber-400 text-xl sm:text-2xl font-normal">✦</span>
              <span className="text-stroke-amber-bold">BADALKUMBURA</span>
              <span className="text-amber-500 dark:text-amber-400 text-xl sm:text-2xl font-normal">✦</span>
            </span>
            <span className="flex items-center gap-6 sm:gap-8 shrink-0 pr-6 sm:pr-8">
              <span className="text-stroke-amber-bold">METHUM CONSTRUCTION</span>
              <span className="text-amber-500 dark:text-amber-400 text-xl sm:text-2xl font-normal">✦</span>
              <span className="text-slate-900 dark:text-white font-extrabold tracking-tight">CIVIL ENGINEERING</span>
              <span className="text-amber-500 dark:text-amber-400 text-xl sm:text-2xl font-normal">✦</span>
              <span className="text-stroke-amber-bold">CIDA GRADE C6</span>
              <span className="text-amber-500 dark:text-amber-400 text-xl sm:text-2xl font-normal">✦</span>
              <span className="text-amber-600 dark:text-amber-400 font-extrabold tracking-tight">HEAVY PLANT FLEET</span>
              <span className="text-amber-500 dark:text-amber-400 text-xl sm:text-2xl font-normal">✦</span>
              <span className="text-stroke-amber-bold">BADALKUMBURA</span>
              <span className="text-amber-500 dark:text-amber-400 text-xl sm:text-2xl font-normal">✦</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
