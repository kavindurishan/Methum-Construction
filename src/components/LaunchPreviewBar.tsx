"use client";

import React from "react";
import Link from "next/link";
import { Lock, Rocket, Eye } from "lucide-react";

export default function LaunchPreviewBar() {
  return (
    <div className="fixed bottom-4 left-4 z-50 max-w-md bg-[#0b1222]/95 border border-amber-500/50 text-slate-100 rounded-2xl px-4 py-3 shadow-2xl backdrop-blur-md flex flex-wrap items-center gap-2.5 text-xs">
      <div className="flex items-center gap-2 font-bold text-amber-400">
        <Lock className="w-3.5 h-3.5 shrink-0" />
        <span>&quot;Launching Soon&quot; Lock is Active for Public</span>
      </div>
      <div className="flex items-center gap-2">
        <Link
          href="/?coming_soon=1"
          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold inline-flex items-center gap-1 transition"
        >
          <Eye className="w-3 h-3" />
          <span>View Lock Screen</span>
        </Link>
        <Link
          href="/admin"
          className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold inline-flex items-center gap-1 transition"
        >
          <Rocket className="w-3 h-3" />
          <span>Admin Launch</span>
        </Link>
      </div>
    </div>
  );
}
