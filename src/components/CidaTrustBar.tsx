import React from "react";

export default function CidaTrustBar() {
  const highlights = [
    "10+ Year Industry Experience",
    "Government and Institutional Projects",
    "Private Road and Infrastructure Works",
  ];

  return (
    <section className="bg-gradient-to-r from-amber-50 via-white to-amber-50 dark:from-[#0a0f1d] dark:via-[#111c35] dark:to-[#0a0f1d] border-y border-amber-500/30 py-6 px-4 sm:px-8 relative shadow-md dark:shadow-2xl">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-center gap-4 sm:gap-6">
        {highlights.map((item, idx) => (
          <div
            key={idx}
            className="flex items-center gap-2.5 bg-white dark:bg-slate-900/80 px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-amber-500/40 transition text-xs sm:text-sm text-slate-800 dark:text-slate-200 font-semibold w-full md:w-auto justify-center shadow-sm dark:shadow-none"
          >
            <span className="text-amber-500 dark:text-amber-400 font-bold text-base">✓</span>
            <span>{item}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
