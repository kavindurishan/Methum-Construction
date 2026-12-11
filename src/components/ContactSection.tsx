"use client";

import React from "react";
import { MapPin, Phone, Mail } from "lucide-react";
import ContactForm from "@/app/contact/ContactForm";
import { siteConfig } from "@/data/siteData";
import type { SiteData } from "@/lib/cmsStore";
import { useLanguage } from "@/components/LanguageContext";
import WhatsAppIcon from "@/components/WhatsAppIcon";

export default function ContactSection({ data = siteConfig as SiteData }: { data?: SiteData }) {
  const { lang } = useLanguage();

  return (
    <section
      id="contact"
      className="scroll-mt-28 relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-10 overflow-hidden"
    >
      <div className="relative z-10 space-y-10">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-white/10 pb-8">
          <div className="max-w-2xl space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[11px] font-mono font-bold uppercase tracking-widest">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              <span>
                08 // {lang === "si" ? "සම්බන්ධ වන්න" : "Tender Desk & Operations Depot"}
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-[1.12]">
              {lang === "si" ? "මෙතුම් කන්ස්ට්‍රක්ෂන් හා " : "Get in Touch with "}
              <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-yellow-200">
                {lang === "si" ? "සම්බන්ධ වන්න" : "Methum Construction"}
              </span>
            </h2>
          </div>

          <div className="max-w-md">
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              Whether you are preparing a government tender, require heavy civil road &amp;
              building contracting, or need immediate machinery mobilization, our engineering
              directors are at your service.
            </p>
          </div>
        </div>

        {/* Architectural Hairline 4-Channel Bar */}
        <div className="rounded-2xl border border-white/10 bg-[#0b1120]/85 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/10 overflow-hidden">
          {/* Channel 1: Head Office & Plant Yard */}
          <div className="p-5 sm:p-6 space-y-2.5 hover:bg-white/[0.02] transition">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-slate-500 uppercase">01 // DEPOT</span>
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-400 flex items-center justify-center">
                <MapPin className="w-4 h-4" />
              </div>
            </div>
            <h4 className="font-bold text-white text-sm">Head Office &amp; Plant Yard</h4>
            <a
              href="https://maps.google.com/?q=222/1,+Temple+Road,+Badalkumbura,+Sri+Lanka"
              target="_blank"
              rel="noreferrer"
              className="text-xs text-slate-400 hover:text-amber-400 hover:underline leading-relaxed block transition"
            >
              {data.contacts.headOffice.address}
            </a>
            <div className="pt-1 text-[11px] font-mono text-amber-400/90 font-semibold">
              Mon – Sat: 8:00 AM – 6:00 PM
            </div>
          </div>

          {/* Channel 2: Hotlines & Dispatch */}
          <div className="p-5 sm:p-6 space-y-2.5 hover:bg-white/[0.02] transition">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-slate-500 uppercase">02 // HOTLINE</span>
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-400 flex items-center justify-center">
                <Phone className="w-4 h-4" />
              </div>
            </div>
            <h4 className="font-bold text-white text-sm">Direct Phone Hotlines</h4>
            <div className="text-xs space-y-1">
              <div>
                <span className="text-slate-400">Head Desk: </span>
                <a
                  href={`tel:${data.contacts.hotlines[0].replace(/\s+/g, "")}`}
                  className="text-amber-400 font-semibold hover:underline"
                >
                  {data.contacts.hotlines[0]}
                </a>
              </div>
              <div>
                <span className="text-slate-400">Yard Mobile: </span>
                <a
                  href={`tel:${data.contacts.hotlines[1].replace(/\s+/g, "")}`}
                  className="text-amber-400 font-semibold hover:underline"
                >
                  {data.contacts.hotlines[1]}
                </a>
              </div>
            </div>
            <div className="pt-1 text-[11px] font-mono text-slate-500">
              24/7 Breakdown &amp; Mobilization
            </div>
          </div>

          {/* Channel 3: WhatsApp Dispatch Desk */}
          <div className="p-5 sm:p-6 space-y-2.5 hover:bg-white/[0.02] transition">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-slate-500 uppercase">03 // DISPATCH</span>
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 flex items-center justify-center">
                <WhatsAppIcon className="w-4 h-4" />
              </div>
            </div>
            <h4 className="font-bold text-white text-sm">WhatsApp Dispatch Desk</h4>
            <div className="text-xs space-y-1">
              <div>
                <span className="text-slate-400">WhatsApp: </span>
                <a
                  href={`https://wa.me/${data.contacts.whatsapp.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-emerald-400 font-semibold hover:underline"
                >
                  {data.contacts.whatsappDisplay || data.contacts.whatsapp}
                </a>
              </div>
            </div>
            <div className="pt-1 text-[11px] font-mono text-emerald-400 font-semibold">
              Instant Quotes &amp; Mobilization
            </div>
          </div>

          {/* Channel 4: Tender & Official Email */}
          <div className="p-5 sm:p-6 space-y-2.5 hover:bg-white/[0.02] transition">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-slate-500 uppercase">04 // TENDERS</span>
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-400 flex items-center justify-center">
                <Mail className="w-4 h-4" />
              </div>
            </div>
            <h4 className="font-bold text-white text-sm">Tender Desk &amp; Email</h4>
            <div className="text-xs space-y-1">
              <div>
                <span className="text-slate-400">General: </span>
                <a
                  href={`mailto:${data.contacts.email}`}
                  className="text-amber-400 font-semibold hover:underline break-all"
                >
                  {data.contacts.email}
                </a>
              </div>
            </div>
            <div className="pt-1 text-[11px] font-mono text-slate-500">
              Response within 24 business hours
            </div>
          </div>
        </div>

        {/* Interactive Contact & Quotation Form */}
        <div>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
