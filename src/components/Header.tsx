"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/data/siteData";
import type { SiteData } from "@/lib/cmsStore";
import { useLanguage } from "@/components/LanguageContext";
import {
  Home,
  Info,
  Briefcase,
  FolderKanban,
  Truck,
  Calculator,
  Phone,
  ArrowUpRight,
  Globe,
} from "lucide-react";

export default function Header({ data = siteConfig as SiteData }: { data?: SiteData }) {
  const pathname = usePathname();
  const { lang, toggleLang } = useLanguage();
  const [activeTab, setActiveTab] = useState("Home");
  const [isScrolled, setIsScrolled] = useState(false);
  const isClickingRef = useRef(false);
  const clickTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.classList.add("dark");
      try {
        localStorage.removeItem("methum-theme");
      } catch {}
    }
  }, []);

  const navItems = [
    {
      name: "Home",
      siName: "මුල් පිටුව",
      shortName: "Home",
      href: "/",
      id: "",
      Icon: Home,
    },
    {
      name: "About",
      siName: "අප ගැන",
      shortName: "About",
      href: "/#about",
      id: "about",
      Icon: Info,
    },
    {
      name: "Services",
      siName: "සේවා",
      shortName: "Services",
      href: "/#sectors",
      id: "sectors",
      Icon: Briefcase,
    },
    {
      name: "Projects",
      siName: "ව්‍යාපෘති",
      shortName: "Projects",
      href: "/#projects",
      id: "projects",
      Icon: FolderKanban,
    },
    {
      name: "Machinery",
      siName: "යන්ත්‍ර",
      shortName: "Fleet",
      href: "/#machinery",
      id: "machinery",
      Icon: Truck,
    },
    {
      name: "Estimator",
      siName: "ඇස්තමේන්තු",
      shortName: "Estimate",
      href: "/#estimator",
      id: "estimator",
      Icon: Calculator,
    },
    {
      name: "Contact",
      siName: "සම්බන්ධ",
      shortName: "Contact",
      href: "/#contact",
      id: "contact",
      Icon: Phone,
    },
  ];

  useEffect(() => {
    if (pathname === "/contact") {
      setActiveTab("Contact");
      return;
    }

    const updateActiveFromHash = () => {
      if (typeof window === "undefined") return false;
      const hash = window.location.hash.replace("#", "");
      if (hash) {
        const matched = navItems.find((item) => item.id === hash);
        if (matched) {
          setActiveTab(matched.name);
          return true;
        }
      }
      return false;
    };

    updateActiveFromHash();

    const sectionOrder = [
      { id: "about", name: "About" },
      { id: "sectors", name: "Services" },
      { id: "projects", name: "Projects" },
      { id: "machinery", name: "Machinery" },
      { id: "estimator", name: "Estimator" },
      { id: "contact", name: "Contact" },
    ];

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
      if (isClickingRef.current) return;

      if (window.scrollY < 200) {
        setActiveTab("Home");
        return;
      }

      const isAtBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 80;
      if (isAtBottom) {
        setActiveTab("Contact");
        return;
      }

      const headerThreshold = 180;
      let detectedSection = "";

      for (let i = sectionOrder.length - 1; i >= 0; i--) {
        const section = sectionOrder[i];
        const el = document.getElementById(section.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= headerThreshold) {
            detectedSection = section.name;
            break;
          }
        }
      }

      if (detectedSection) {
        setActiveTab(detectedSection);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("hashchange", updateActiveFromHash);
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("hashchange", updateActiveFromHash);
      if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
    };
  }, [pathname]);

  const handleNavClick = (itemName: string) => {
    setActiveTab(itemName);
    isClickingRef.current = true;
    if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
    clickTimerRef.current = setTimeout(() => {
      isClickingRef.current = false;
    }, 1000);
  };

  return (
    <>
      <header className="fixed top-2.5 sm:top-4 inset-x-0 z-50 px-3 sm:px-6 lg:px-8 max-w-7xl mx-auto flex justify-center transition-all duration-300 pointer-events-none">
        {/* Crisp White Floating Island Capsule (Matches Original Blue Logo) */}
        <div
          className={`pointer-events-auto w-full transition-all duration-300 rounded-2xl sm:rounded-full border px-4 sm:px-6 h-16 sm:h-[68px] flex items-center justify-between gap-4 relative ${
            isScrolled
              ? "bg-white/95 backdrop-blur-xl border-slate-200/90 shadow-2xl shadow-slate-950/20"
              : "bg-white/90 backdrop-blur-lg border-slate-200/80 shadow-lg shadow-slate-950/10"
          }`}
        >
          {/* Original Blue Brand Logo */}
          <Link
            href="/"
            onClick={() => handleNavClick("Home")}
            className="inline-flex items-center shrink-0 group px-1 py-1 relative"
          >
            <img
              src="/logo.png"
              alt={data.company.name}
              className="h-10 sm:h-11 w-auto object-contain transition duration-200 group-hover:scale-[1.03]"
            />
          </Link>

          {/* Subtle Vertical Divider on Desktop */}
          <div className="hidden lg:block h-7 w-[1px] bg-slate-200 shrink-0" />

          {/* Desktop Center Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = activeTab === item.name;

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => handleNavClick(item.name)}
                  className={`text-[13px] xl:text-[14px] whitespace-nowrap transition-all duration-200 px-3 py-1.5 rounded-full ${
                    isActive
                      ? "font-bold text-slate-950 bg-gradient-to-r from-amber-500 to-amber-400 shadow-md shadow-amber-500/25"
                      : "font-semibold text-slate-600 hover:text-slate-950 hover:bg-slate-100/90"
                  }`}
                >
                  {lang === "si" ? item.siName : item.name}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls: Language Toggle & Quote CTA */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleLang}
              aria-label="Toggle language between English and Sinhala"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200/80 border border-slate-200 text-[11px] font-mono font-semibold text-slate-700 transition cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-amber-600" />
              <span className={lang === "en" ? "text-slate-950 font-bold" : "text-slate-400"}>
                EN
              </span>
              <span className="text-slate-300">/</span>
              <span className={lang === "si" ? "text-slate-950 font-bold" : "text-slate-400"}>
                සිං
              </span>
            </button>

            <Link
              href="/#estimator"
              onClick={() => handleNavClick("Estimator")}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs tracking-wide transition shadow-md"
            >
              <span>{lang === "si" ? "මිල ඇස්තමේන්තුව" : "Quick Quote"}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-amber-400" />
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-3 inset-x-3 z-50 bg-white/95 backdrop-blur-xl border border-slate-200/90 rounded-2xl px-1.5 py-1.5 shadow-2xl shadow-slate-950/20"
      >
        <div className="grid grid-cols-6 gap-1">
          {navItems
            .filter((item) => item.name !== "About")
            .map((item) => {
              const isActive = activeTab === item.name;
              const Icon = item.Icon;

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => handleNavClick(item.name)}
                  className={`flex flex-col items-center justify-center gap-0.5 px-1 py-1.5 rounded-xl transition-all duration-200 ${
                    isActive
                      ? "bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 font-bold shadow-md shadow-amber-500/25"
                      : "text-slate-600 hover:text-slate-950 hover:bg-slate-100/80 font-medium"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="text-[10px] leading-none truncate max-w-full">
                    {item.shortName}
                  </span>
                </Link>
              );
            })}
        </div>
      </nav>
    </>
  );
}
