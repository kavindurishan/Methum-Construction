"use client";

import React from "react";
import Link from "next/link";
import { Lock } from "lucide-react";

/** Small, unobtrusive icon (admin/preview only) linking to the lock screen. */
export default function LaunchPreviewBar() {
  return (
    <Link
      href="/?coming_soon=1"
      title="View Launching Soon screen"
      aria-label="View Launching Soon screen"
      className="fixed bottom-4 left-4 z-50 w-9 h-9 rounded-full bg-[#0b1222]/90 border border-amber-500/50 text-amber-400 hover:bg-amber-500 hover:text-slate-950 shadow-lg backdrop-blur-md flex items-center justify-center transition"
    >
      <Lock className="w-4 h-4" />
    </Link>
  );
}
