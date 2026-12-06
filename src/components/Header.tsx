"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/data/siteData";
import type { SiteData } from "@/lib/cmsStore";
import {
  Home,
  Info,
  Briefcase,
  FolderKanban,
  Truck,
  ShieldCheck,
  Phone,
} from "lucide-react";

export default function Header({ data = siteConfig as SiteData }: { data?: SiteData }) {
  const pathname = usePathname();
  const [activeTab, setActiveTab] = useState("Home");
  const [isScrolled, setIsScrolled] = useState(false);
  const isClickingRef = useRef(false);
  const clickTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Ensure original dark mode class is active (clears any previous theme toggle state)
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.classList.add("dark");
      try {
        localStorage.removeItem("methum-theme");
      } catch {}
    }
  }, []);

  // Logical, sequential order matching the actual flow of the website
  const navItems = [
    { name: "Home", shortName: "Home", href: "/", id: "", Icon: Home },
    { name: "About", shortName: "About", href: "/#about", id: "about", Icon: Info },
    { name: "Services", shortName: "Services", href: "/#sectors", id: "sectors", Icon: Briefcase },
    { name: "Projects", shortName: "Projects", href: "/#projects", id: "projects", Icon: FolderKanban },
    { name: "Machinery", shortName: "Fleet", href: "/#machinery", id: "machinery", Icon: Truck },
    { name: "Quality & Safety", shortName: "Safety", href: "/#quality", id: "quality", Icon: ShieldCheck },
    { name: "Contact", shortName: "Contact", href: "/#contact", id: "contact", Icon: Phone },
  ];

  // Robust Route & Scroll-Spy Active Tab Detection (BoundingClientRect + Hash + Click Lock)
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

    // Check hash on initial load
    updateActiveFromHash();

    // Section list from bottom to top for accurate threshold detection
    const sectionOrder = [
      { id: "about", name: "About" },
      { id: "sectors", name: "Services" },
      { id: "projects", name: "Projects" },
      { id: "machinery", name: "Machinery" },
      { id: "quality", name: "Quality & Safety" },
      { id: "contact", name: "Contact" },
    ];

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);

      // If user recently clicked a nav tab, let the click handler control activeTab during scroll animation
      if (isClickingRef.current) return;

      // 1. Top of page
      if (window.scrollY < 200) {
        setActiveTab("Home");
        return;
      }

      // 2. Bottom of page (User scrolled to footer or bottom contact)
      const isAtBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 80;
      if (isAtBottom) {
        setActiveTab("Contact");
        return;
      }

      // 3. Section in viewport check (top-down from bottom of page)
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

    // Initial check in case user refreshed mid-page
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("hashchange", updateActiveFromHash);
      if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
    };
  }, [pathname]);

  // Handle Navigation Click with Instant Tab Activation
  const handleNavClick = (itemName: string) => {
    setActiveTab(itemName);

    // Lock scroll-spy for 1000ms while browser executes smooth scroll to section
    isClickingRef.current = true;
    if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
    clickTimerRef.current = setTimeout(() => {
      isClickingRef.current = false;
    }, 1000);
  };

  return (
    <>
      <header className="fixed top-2.5 sm:top-4 inset-x-0 z-50 px-3 sm:px-6 lg:px-8 max-w-7xl mx-auto flex justify-center transition-all duration-300 pointer-events-none">
        {/* Sleek Centered Floating White Island Capsule */}
        <div
          className={`pointer-events-auto w-full lg:w-fit transition-all duration-300 rounded-2xl sm:rounded-full border px-5 sm:px-7 h-16 sm:h-[68px] flex items-center justify-center lg:justify-between gap-6 xl:gap-10 ${
            isScrolled
              ? "bg-white/95 backdrop-blur-xl border-slate-200/90 shadow-2xl shadow-slate-950/20"
              : "bg-white/90 backdrop-blur-lg border-slate-200/80 shadow-lg shadow-slate-950/10"
          }`}
        >
          {/* UNCLIPPED BRAND LOGO */}
          <Link
            href="/"
            onClick={() => handleNavClick("Home")}
            className="inline-flex items-center shrink-0 group px-1 py-1 relative"
          >
            <img
              src="/logo.png"
              alt="Methum Construction"
              className="h-10 sm:h-11 w-auto object-contain transition duration-200 group-hover:scale-[1.03]"
            />
          </Link>

          {/* SUBTLE VERTICAL DIVIDER ON DESKTOP */}
          <div className="hidden lg:block h-7 w-[1px] bg-slate-200 shrink-0" />

          {/* STREAMLINED NAVIGATION */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5">
            {navItems.map((item) => {
              const isActive = activeTab === item.name;

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => handleNavClick(item.name)}
                  className={`text-[13px] xl:text-[14px] whitespace-nowrap transition-all duration-200 px-3.5 py-1.5 rounded-full ${
                    isActive
                      ? "font-bold text-slate-950 bg-gradient-to-r from-amber-500 to-amber-400 shadow-md shadow-amber-500/25"
                      : "font-semibold text-slate-600 hover:text-slate-950 hover:bg-slate-100/90"
                  }`}
                >
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-3 inset-x-3 z-50 bg-white/95 backdrop-blur-xl border border-slate-200/90 rounded-2xl px-1.5 py-1.5 shadow-2xl shadow-slate-950/20"
      >
        <div className="grid grid-cols-6 gap-1">
          {navItems
            .filter((item) => item.name !== "Quality & Safety")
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
