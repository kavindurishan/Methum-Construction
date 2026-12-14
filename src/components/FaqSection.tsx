"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { siteConfig } from "@/data/siteData";
import type { SiteData } from "@/lib/cmsStore";

export default function FaqSection({
  data = siteConfig as SiteData,
}: {
  data?: SiteData;
}) {
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  if (!data.faqs || data.faqs.length === 0) return null;

  return (
    <section
      id="faqs"
      className="scroll-mt-28 max-w-7xl mx-auto px-4 md:px-8 py-14 sm:py-16 space-y-6"
    >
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
    </section>
  );
}
