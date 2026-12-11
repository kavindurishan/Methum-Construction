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
      <header className="fixed top-3 sm:top-4 inset-x-0 z-50 px-3 sm:px-6 lg:px-8 max-w-7xl mx-auto flex justify-center transition-all duration-300 pointer-events-none">
        {/* Dark Architectural Glassmorphic Navigation Bar */}
        <div
          className={`pointer-events-auto w-full transition-all duration-300 rounded-2xl border px-4 sm:px-6 h-16 flex items-center justify-between gap-4 relative overflow-hidden ${
            isScrolled
              ? "bg-[#070b14]/90 backdrop-blur-2xl border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.75)]"
              : "bg-[#070b14]/65 backdrop-blur-xl border-white/10 shadow-[0_12px_36px_rgba(0,0,0,0.45)]"
          }`}
        >
          {/* Subtle top amber precision hairline */}
          <div className="absolute top-0 inset-x-10 h-[1px] bg-gradient-to-r from-transparent via-amber-500/45 to-transparent pointer-events-none" />

          {/* Brand Logo */}
          <Link
            href="/"
            onClick={() => handleNavClick("Home")}
            className="inline-flex items-center gap-3 shrink-0 group py-1 relative"
          >
            <img
              src="/logo-white.png"
              alt={data.company.name}
              className="h-9 sm:h-10 w-auto object-contain transition duration-200 group-hover:scale-[1.03]"
            />
          </Link>

          {/* Desktop Center Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = activeTab === item.name;

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => handleNavClick(item.name)}
                  className={`text-[13px] whitespace-nowrap transition-all duration-200 px-3 py-1.5 rounded-lg relative ${
                    isActive
                      ? "font-bold text-amber-400 bg-amber-500/12 border border-amber-500/30"
                      : "font-medium text-slate-300 hover:text-white hover:bg-white/5 border border-transparent"
                  }`}
                >
                  {lang === "si" ? item.siName : item.name}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls: Language Toggle & Quote CTA */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleLang}
              aria-label="Toggle language between English and Sinhala"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-mono font-semibold text-slate-200 transition cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-amber-400" />
              <span className={lang === "en" ? "text-amber-400 font-bold" : "text-slate-400"}>
                EN
              </span>
              <span className="text-slate-600">/</span>
              <span className={lang === "si" ? "text-amber-400 font-bold" : "text-slate-400"}>
                සිං
              </span>
            </button>

            <Link
              href="/#estimator"
              onClick={() => handleNavClick("Estimator")}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs tracking-wide transition shadow-lg shadow-amber-500/20"
            >
              <span>{lang === "si" ? "මිල ඇස්තමේන්තුව" : "Quick Quote"}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-3 inset-x-3 z-50 bg-[#070b14]/92 backdrop-blur-2xl border border-white/15 rounded-2xl px-1.5 py-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.8)]"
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
                      ? "bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/25"
                      : "text-slate-400 hover:text-white hover:bg-white/5 font-medium"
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
