"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { SiteData } from "@/lib/cmsStore";
import { parseSriLankaLaunchDate } from "@/lib/launchMode";
import { LAUNCH_REVEAL_EVENT } from "@/components/LaunchRevealOverlay";
import { ShieldCheck, Phone, Mail, MapPin, Calendar } from "lucide-react";
import WhatsAppIcon from "@/components/WhatsAppIcon";

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

function getCountdownParts(target: Date): CountdownParts {
  const diff = target.getTime() - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, expired: false };
}

export default function ComingSoonScreen({
  data,
  isPreview = false,
}: {
  data: SiteData;
  isPreview?: boolean;
}) {
  const router = useRouter();
  const launch = data.launch;
  const targetDate = parseSriLankaLaunchDate(launch?.launchDate);

  const [countdown, setCountdown] = useState<CountdownParts | null>(null);
  const [formattedTarget, setFormattedTarget] = useState<string>("");
  const [isUnlocking, setIsUnlocking] = useState(false);
  const unlockingRef = useRef(false);

  useEffect(() => {
    if (!targetDate) {
      setCountdown(null);
      setFormattedTarget("");
      return;
    }

    try {
      setFormattedTarget(
        new Intl.DateTimeFormat("en-US", {
          timeZone: "Asia/Colombo",
          dateStyle: "long",
          timeStyle: "short",
        }).format(targetDate)
      );
    } catch {
      setFormattedTarget(targetDate.toLocaleString());
    }

    let cancelled = false;
    let timer: ReturnType<typeof setInterval> | null = null;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;

    const verifyAndUnlock = async (attempt = 0) => {
      if (cancelled) return;
      try {
        const res = await fetch(`/api/launch-status?t=${Date.now()}`, {
          cache: "no-store",
        });
        if (res.ok) {
          const json = await res.json();
          if (!cancelled && json.locked === false) {
            router.refresh();
            return;
          }
        }
      } catch {
        /* ignore transient network error */
      }

      if (!cancelled && attempt < 15) {
        retryTimer = setTimeout(() => verifyAndUnlock(attempt + 1), 400);
      } else if (!cancelled) {
        // Fallback if server is still force-locked (e.g. COMING_SOON=true)
        unlockingRef.current = false;
        setIsUnlocking(false);
      }
    };

    const update = () => {
      const parts = getCountdownParts(targetDate);
      setCountdown(parts);
      if (parts.expired && launch?.autoUnlock && !isPreview) {
        if (timer) {
          clearInterval(timer);
          timer = null;
        }
        if (!unlockingRef.current) {
          unlockingRef.current = true;
          setIsUnlocking(true);
          window.dispatchEvent(new CustomEvent(LAUNCH_REVEAL_EVENT));
          verifyAndUnlock(0);
        }
      }
    };

    update();
    if (!unlockingRef.current) {
      timer = setInterval(update, 1000);
    }

    return () => {
      cancelled = true;
      if (timer) clearInterval(timer);
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, [launch?.launchDate, launch?.autoUnlock, isPreview, router]);

  if (isUnlocking) {
    return <div className="fixed inset-0 bg-[#070b14]" aria-hidden="true" />;
  }

  const headline =
    launch?.headline?.trim() || "Official Digital Portal Launching Soon";
  const message =
    launch?.message?.trim() ||
    "Our new corporate civil engineering, infrastructure & heavy machinery fleet portal is preparing for official launch. For government tenders, civil contracting, or immediate plant dispatch, contact our 24/7 operations desk below.";

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div className="relative min-h-screen w-full bg-[#060a14] text-slate-100 flex flex-col justify-between overflow-hidden font-sans">
      {/* Background Hero Visual + CAD Blueprint Grid */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <img
          src="/showcase.jpg"
          alt="Methum Construction Infrastructure"
          className="w-full h-full object-cover opacity-20 filter contrast-125 saturate-110"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#060a14]/90 via-[#060a14]/85 to-[#060a14]" />
        <div className="absolute inset-0 opacity-[0.06] bg-[radial-gradient(#f59e0b_1px,transparent_1px)] [background-size:26px_26px]" />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] bg-amber-500/15 rounded-full blur-[130px]" />
      </div>

      {/* Optional Admin Preview Notice */}
      {isPreview && (
        <div className="relative z-30 bg-amber-500 text-slate-950 text-xs font-extrabold px-4 py-2.5 flex flex-wrap items-center justify-center gap-3 shadow-lg">
          <span>👁️ Previewing &quot;Launching Soon&quot; Screen</span>
          <Link
            href="/?preview=1"
            className="px-3 py-1 rounded-lg bg-slate-950 text-amber-400 hover:bg-slate-900 transition"
          >
            View Full Website →
          </Link>
          <Link
            href="/admin"
            className="px-3 py-1 rounded-lg bg-slate-950/15 border border-slate-950/30 hover:bg-slate-950/25 transition"
          >
            Back to Admin
          </Link>
        </div>
      )}

      {/* Top Accent Bar */}
      <div className="relative z-10 h-1.5 w-full bg-gradient-to-r from-amber-600 via-amber-400 to-amber-600" />

      {/* Center Content */}
      <main className="relative z-10 flex-grow flex items-center justify-center px-4 sm:px-6 py-12">
        <div className="max-w-3xl w-full text-center space-y-7">
          {/* Brand Logo */}
          <div className="flex flex-col items-center space-y-3">
            <img
              src="/logo-footer.png"
              alt={data.company.name}
              className="h-16 sm:h-20 md:h-24 w-auto object-contain drop-shadow-[0_0_28px_rgba(245,158,11,0.35)]"
            />

            {/* CIDA Accreditation Pill */}
            <div className="inline-flex flex-wrap items-center justify-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 text-[11px] font-bold tracking-wider uppercase backdrop-blur-md">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>{data.company.cidaGrading}</span>
              <span className="text-amber-500/60">•</span>
              <span>CIDA Reg No: {data.company.cidaRegNo}</span>
              <span className="text-amber-500/60 hidden sm:inline">•</span>
              <span className="hidden sm:inline">
                {data.company.businessRegistration}
              </span>
            </div>
          </div>

          {/* Launching Status Pill */}
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-900/90 border border-slate-700/80 text-[11px] font-mono font-bold tracking-widest uppercase text-amber-400">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-400" />
              </span>
              <span>Scheduled Official Launch</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
              {headline}
            </h1>

            <p className="text-slate-300 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
              {message}
            </p>
          </div>

          {/* Live Countdown Timer (if a future Launch Date is configured) */}
          {countdown && !countdown.expired && (() => {
            const isFinalIgnition =
              countdown.days === 0 &&
              countdown.hours === 0 &&
              countdown.minutes === 0 &&
              countdown.seconds > 0 &&
              countdown.seconds <= 3;

            return (
            <div className="space-y-3 pt-1">
              <div className="grid grid-cols-4 gap-2.5 sm:gap-4 max-w-lg mx-auto">
                {[
                  { label: "Days", val: pad(countdown.days), pulse: false },
                  { label: "Hours", val: pad(countdown.hours), pulse: false },
                  { label: "Minutes", val: pad(countdown.minutes), pulse: false },
                  { label: "Seconds", val: pad(countdown.seconds), pulse: isFinalIgnition },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className={`relative bg-[#0b1222]/90 border rounded-2xl py-3.5 px-2 sm:p-4 shadow-xl shadow-black/40 backdrop-blur-md transition-transform duration-300 ${
                      unit.pulse
                        ? "border-amber-400 scale-105 shadow-amber-500/25"
                        : "border-amber-500/30"
                    }`}
                  >
                    {unit.pulse && (
                      <span
                        className="absolute inset-0 rounded-2xl border-2 border-amber-400 animate-ignition-ring pointer-events-none"
                        aria-hidden="true"
                      />
                    )}
                    <div className="text-2xl sm:text-4xl font-black font-mono text-amber-400 tracking-tight">
                      {unit.val}
                    </div>
                    <div className="text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-slate-400 mt-1">
                      {unit.label}
                    </div>
                  </div>
                ))}
              </div>

              {formattedTarget && (
                <div className="inline-flex items-center gap-1.5 text-xs text-amber-300/90 font-semibold">
                  <Calendar className="w-3.5 h-3.5 text-amber-400" />
                  <span>Going Live: {formattedTarget} (Sri Lanka Time)</span>
                </div>
              )}
            </div>
            );
          })()}

          {/* Direct 24/7 Operations & Tender Contact Actions */}
          <div className="pt-4 space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
              24/7 Direct Operations, Machinery Hire &amp; Tender Desk
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <a
                href={`tel:${data.contacts.hotlines[0].replace(/\s+/g, "")}`}
                className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-amber-500/20 transition"
              >
                <Phone className="w-4 h-4" />
                <span>Call {data.contacts.hotlines[0]}</span>
              </a>

              <a
                href={`https://wa.me/${data.contacts.whatsapp.replace(/\D/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-emerald-600/20 transition"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>WhatsApp Dispatch ({data.contacts.whatsappDisplay || data.contacts.hotlines[1]})</span>
              </a>

              <a
                href={`mailto:${data.contacts.email}`}
                className="px-5 py-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold text-xs sm:text-sm flex items-center gap-2 transition"
              >
                <Mail className="w-4 h-4 text-amber-400" />
                <span>{data.contacts.email}</span>
              </a>
            </div>

            <div className="pt-1 flex items-center justify-center gap-1.5 text-xs text-slate-400">
              <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>{data.contacts.headOffice.address}</span>
            </div>
          </div>
        </div>
      </main>

      {/* Footer Credits */}
      <footer className="relative z-10 border-t border-slate-800/80 py-5 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <div>© 2026 {data.company.name}. All Rights Reserved.</div>
          <a
            href="https://krm-group.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-2.5 text-center hover:text-white transition-colors"
          >
            <img
              src="/krm-logo.png"
              alt="KRM Technologies"
              className="h-6 sm:h-6 w-auto object-contain shrink-0"
            />
            <span className="text-center">
              Engineered by{" "}
              <strong className="font-semibold text-sky-400">
                KRM Technologies
              </strong>{" "}
              <span className="opacity-60">·</span> A{" "}
              <strong className="font-semibold text-slate-200">
                KRM Group
              </strong>{" "}
              Company
            </span>
          </a>
        </div>
      </footer>
    </div>
  );
}
