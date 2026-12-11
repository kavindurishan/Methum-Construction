import React from "react";
import { CheckCircle2 } from "lucide-react";

export default function CidaTrustBar() {
  const highlights = [
    "10+ Year Civil Engineering Experience",
    "Government & Institutional Capital Projects",
    "Provincial Road & Private Infrastructure Works",
  ];

  return (
    <section className="bg-[#0b1120] border-y border-white/10 py-6 px-4 sm:px-8 relative">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-center gap-3 sm:gap-5">
        {highlights.map((item, idx) => (
          <div
            key={idx}
            className="flex items-center gap-2.5 bg-[#070b14] px-5 py-3 rounded-xl border border-white/10 hover:border-amber-500/35 transition text-xs sm:text-sm text-slate-200 font-semibold w-full md:w-auto justify-center"
          >
            <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{item}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
