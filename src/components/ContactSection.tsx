"use client";

import React from "react";
import { MapPin } from "lucide-react";
import ContactForm from "@/app/contact/ContactForm";
import { siteConfig } from "@/data/siteData";
import type { SiteData } from "@/lib/cmsStore";

export default function ContactSection({ data = siteConfig as SiteData }: { data?: SiteData }) {
  return (
    <section id="contact" className="scroll-mt-28 relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-10 overflow-hidden">
      {/* Ambient Construction Sparks & Glowing Embers */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <div className="civil-spark animate-spark-1" style={{ bottom: "6%", left: "10%", width: 5, height: 5 }} />
        <div className="civil-spark animate-spark-2" style={{ bottom: "16%", left: "28%", width: 6, height: 6 }} />
        <div className="civil-spark animate-spark-3" style={{ bottom: "8%", left: "48%", width: 4, height: 4 }} />
        <div className="civil-spark animate-spark-4" style={{ bottom: "24%", left: "68%", width: 5, height: 5 }} />
        <div className="civil-spark animate-spark-5" style={{ bottom: "12%", left: "85%", width: 7, height: 7 }} />
        <div className="civil-spark animate-spark-2" style={{ bottom: "20%", left: "94%", width: 4, height: 4 }} />
        <div className="civil-spark animate-spark-3" style={{ bottom: "4%", left: "38%", width: 6, height: 6 }} />
      </div>

      <div className="relative z-10 space-y-10">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-slate-200 dark:border-slate-800/80 pb-8">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-amber-500 dark:bg-amber-400 animate-ping"></span>
              Tender Desk & Operations Depot
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-[1.12]">
              Get in Touch with <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-amber-500 dark:from-amber-400 dark:to-yellow-200">
                Methum Construction
              </span>
            </h2>
          </div>

          <div className="max-w-md">
            <p className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm leading-relaxed">
              Whether you are preparing a government tender, require heavy civil road &
              building contracting, or need immediate machinery mobilization, our engineering
              directors are at your service.
            </p>
          </div>
        </div>

        {/* 4 Primary Contact Channel Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Head Office & Plant Yard */}
          <div className="bg-white dark:bg-[#0c1322] border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-lg dark:shadow-xl space-y-2.5 hover:border-amber-500/50 dark:hover:border-amber-500/40 transition">
            <div className="w-11 h-11 rounded-full bg-white p-[1.5px] shadow-md flex items-center justify-center ring-1 ring-slate-200 dark:ring-0">
              <div className="w-full h-full rounded-full bg-black text-white flex items-center justify-center">
                <MapPin className="w-5 h-5" />
              </div>
            </div>
            <h4 className="font-bold text-slate-900 dark:text-white text-sm">Head Office & Plant Yard</h4>
            <a
              href="https://maps.google.com/?q=222/1,+Temple+Road,+Badalkumbura,+Sri+Lanka"
              target="_blank"
              rel="noreferrer"
              className="text-xs text-slate-600 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 hover:underline leading-relaxed block transition"
            >
              {data.contacts.headOffice.address}
            </a>
            <div className="pt-1 text-[11px] text-amber-600 dark:text-amber-400 font-semibold">
              Monday - Saturday: 8:00 AM - 6:00 PM
            </div>
          </div>

          {/* Card 2: Hotlines & Dispatch */}
          <div className="bg-white dark:bg-[#0c1322] border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-lg dark:shadow-xl space-y-2.5 hover:border-amber-500/50 dark:hover:border-amber-500/40 transition">
            <div className="w-11 h-11 rounded-full bg-white p-[1.5px] shadow-md flex items-center justify-center ring-1 ring-slate-200 dark:ring-0">
              <img
                src="/icons/phone.png"
                alt="Phone"
                className="w-full h-full object-contain rounded-full"
              />
            </div>
            <h4 className="font-bold text-slate-900 dark:text-white text-sm">Direct Phone Hotlines</h4>
            <div className="text-xs space-y-1">
              <div>
                <span className="text-slate-500 dark:text-slate-400">Head Desk: </span>
                <a
                  href={`tel:${data.contacts.hotlines[0].replace(/\s+/g, "")}`}
                  className="text-amber-600 dark:text-amber-400 font-semibold hover:underline"
                >
                  {data.contacts.hotlines[0]}
                </a>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Yard Mobile: </span>
                <a
                  href={`tel:${data.contacts.hotlines[1].replace(/\s+/g, "")}`}
                  className="text-amber-600 dark:text-amber-400 font-semibold hover:underline"
                >
                  {data.contacts.hotlines[1]}
                </a>
              </div>
            </div>
            <div className="pt-1 text-[11px] text-slate-500">
              24/7 Breakdown & Mobilization
            </div>
          </div>

          {/* Card 3: WhatsApp Dispatch Desk */}
          <div className="bg-white dark:bg-[#0c1322] border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-lg dark:shadow-xl space-y-2.5 hover:border-emerald-500/50 dark:hover:border-emerald-500/40 transition">
            <div className="w-11 h-11 rounded-full bg-white p-[1.5px] shadow-md flex items-center justify-center ring-1 ring-slate-200 dark:ring-0">
              <img
                src="/icons/whatsapp.png"
                alt="WhatsApp"
                className="w-full h-full object-contain rounded-full"
              />
            </div>
            <h4 className="font-bold text-slate-900 dark:text-white text-sm">WhatsApp Dispatch Desk</h4>
            <div className="text-xs space-y-1">
              <div>
                <span className="text-slate-500 dark:text-slate-400">WhatsApp: </span>
                <a
                  href={`https://wa.me/${data.contacts.whatsapp.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-emerald-600 dark:text-emerald-400 font-semibold hover:underline"
                >
                  {data.contacts.whatsappDisplay || data.contacts.whatsapp}
                </a>
              </div>
            </div>
            <div className="pt-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
              Instant Quotes & Fleet Mobilization
            </div>
          </div>

          {/* Card 4: Tender & Official Email */}
          <div className="bg-white dark:bg-[#0c1322] border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-lg dark:shadow-xl space-y-2.5 hover:border-amber-500/50 dark:hover:border-amber-500/40 transition">
            <div className="w-11 h-11 rounded-full bg-white p-[1.5px] shadow-md flex items-center justify-center ring-1 ring-slate-200 dark:ring-0">
              <img
                src="/icons/email.png"
                alt="Email"
                className="w-full h-full object-contain rounded-full"
              />
            </div>
            <h4 className="font-bold text-slate-900 dark:text-white text-sm">Tender Desk & Email</h4>
            <div className="text-xs space-y-1">
              <div>
                <span className="text-slate-500 dark:text-slate-400">General: </span>
                <a
                  href={`mailto:${data.contacts.email}`}
                  className="text-amber-600 dark:text-amber-400 font-semibold hover:underline break-all"
                >
                  {data.contacts.email}
                </a>
              </div>
            </div>
            <div className="pt-1 text-[11px] text-slate-500">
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
