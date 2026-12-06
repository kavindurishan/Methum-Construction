"use client";

import React from "react";
import { siteConfig } from "@/data/siteData";
import type { SiteData } from "@/lib/cmsStore";

export default function QuickEstimator({ data = siteConfig as SiteData }: { data?: SiteData }) {
  if (!data.faqs || data.faqs.length === 0) return null;

  return (
    <section id="faqs" className="relative max-w-7xl mx-auto px-4 md:px-8 py-16 overflow-hidden">
      {/* Ambient Construction Sparks (Section Background Field) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <div className="civil-spark animate-spark-1" style={{ bottom: "5%", left: "8%", width: 6, height: 6 }} />
        <div className="civil-spark animate-spark-2" style={{ bottom: "18%", left: "25%", width: 5, height: 5 }} />
        <div className="civil-spark animate-spark-3" style={{ bottom: "12%", left: "55%", width: 7, height: 7 }} />
        <div className="civil-spark animate-spark-4" style={{ bottom: "8%", left: "78%", width: 4, height: 4 }} />
        <div className="civil-spark animate-spark-5" style={{ bottom: "25%", left: "92%", width: 6, height: 6 }} />
      </div>

      {/* FAQs Section */}
      <div className="relative z-10 space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-500">
            Client Information
          </span>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
            Frequently Asked Questions
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Everything you need to know about partnering with Methum Construction.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.faqs.map((faq, fIdx) => (
            <div
              key={fIdx}
              className="bg-white dark:bg-[#0a0f1d] border border-slate-200 dark:border-slate-800 p-5 rounded-2xl space-y-2 shadow-sm dark:shadow-none"
            >
              <h5 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
                <span className="text-amber-600 dark:text-amber-400">Q:</span> {faq.q}
              </h5>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pt-1">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
