"use client";

import React from "react";
import Link from "next/link";
import { Lock, EyeOff } from "lucide-react";

/** Floating indicator shown only when an admin/client previews the full site while Launch Lock is active. */
export default function LaunchPreviewBar() {
  const handleExitPreview = async () => {
    try {
      await fetch("/api/admin/preview?off=1", { cache: "no-store" });
    } catch {
      // ignore
    }
    window.location.href = "/";
  };

  return (
    <div className="fixed bottom-16 lg:bottom-4 left-3 sm:left-4 z-50 inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#0b1222]/95 border border-amber-500/60 text-xs font-bold text-amber-300 shadow-2xl shadow-black/60 backdrop-blur-md">
      <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
      <span className="hidden sm:inline">
        Preview Mode — Public sees &quot;Launching Soon&quot;
      </span>
      <span className="sm:hidden">Preview Mode (Locked)</span>
      <button
        type="button"
        onClick={handleExitPreview}
        className="ml-1 px-2.5 py-1 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-extrabold inline-flex items-center gap-1 transition cursor-pointer"
        title="Exit preview and see what public visitors see"
      >
        <EyeOff className="w-3 h-3" />
        <span>Show Lock Screen</span>
      </button>
      <Link
        href="/admin"
        className="px-2 py-1 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 text-[11px] transition"
      >
        Admin
      </Link>
    </div>
  );
}
