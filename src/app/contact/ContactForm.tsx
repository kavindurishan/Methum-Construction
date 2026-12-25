"use client";

import React, { useState } from "react";
import { siteConfig } from "@/data/siteData";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import {
  formatPhone10,
  isValidPhone10,
  PHONE_10_MAX_LENGTH,
  PHONE_10_PATTERN,
  PHONE_10_TITLE,
} from "@/lib/phoneFormat";

export default function ContactForm() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    company: "",
    division: "Heavy Machinery Rental (Daily / Monthly)",
    message: "",
  });

  const [errors, setErrors] = useState<{
    name?: string;
    phone?: string;
    division?: string;
    message?: string;
  }>({});

  const handlePhoneChange = (rawValue: string) => {
    const formatted = formatPhone10(rawValue);
    setFormData((prev) => ({ ...prev, phone: formatted }));
    if (errors.phone && isValidPhone10(formatted)) {
      setErrors((prev) => ({ ...prev, phone: undefined }));
    }
  };

  const handleWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedName = formData.name.trim();
    const trimmedPhone = formData.phone.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedCompany = formData.company.trim();
    const trimmedDivision = formData.division.trim();
    const trimmedMessage = formData.message.trim();

    const nextErrors: {
      name?: string;
      phone?: string;
      division?: string;
      message?: string;
    } = {};

    if (!trimmedName) {
      nextErrors.name = "Please enter your full name.";
    }
    if (!trimmedPhone || !isValidPhone10(trimmedPhone)) {
      nextErrors.phone = PHONE_10_TITLE;
    }
    if (!trimmedDivision) {
      nextErrors.division = "Please select a primary division or requirement.";
    }
    if (!trimmedMessage) {
      nextErrors.message = "Please enter your project scope or message.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});

    const lines = [
      "*New Contact Request - Methum Construction*",
      "---------------------------------------",
      `*Name:* ${trimmedName}`,
      `*Phone:* ${trimmedPhone}`,
      ...(trimmedEmail ? [`*Email:* ${trimmedEmail}`] : []),
      ...(trimmedCompany ? [`*Company:* ${trimmedCompany}`] : []),
      `*Division:* ${trimmedDivision}`,
      `*Message:* ${trimmedMessage}`,
      "---------------------------------------",
    ];

    const url = `https://wa.me/${siteConfig.contacts.whatsapp.replace(
      /\D/g,
      ""
    )}?text=${encodeURIComponent(lines.join("\n"))}`;

    window.open(url, "_blank");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
      
      {/* Left Form Container */}
      <div className="lg:col-span-7 bg-white dark:bg-[#0c1322] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-10 shadow-xl dark:shadow-2xl">
        <div className="mb-6">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-500">
            Send an Inquiry
          </span>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            Submit Your Project or Machinery Request
          </h3>
          <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm mt-1">
            Fill in the details below. Our chief civil engineers and dispatch desk will respond promptly.
          </p>
        </div>

        <form onSubmit={handleWhatsApp} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                Full Name *
              </label>
              <input
                type="text"
                placeholder="e.g. Kasun Bandara"
                value={formData.name}
                onChange={(e) => {
                  const value = e.target.value;
                  setFormData((prev) => ({ ...prev, name: value }));
                  if (errors.name && value.trim()) {
                    setErrors((prev) => ({ ...prev, name: undefined }));
                  }
                }}
                aria-invalid={Boolean(errors.name)}
                className={`w-full bg-slate-50 dark:bg-[#070b14] border rounded-xl p-3 text-slate-900 dark:text-slate-200 focus:outline-none transition ${
                  errors.name
                    ? "border-red-500 focus:border-red-500"
                    : "border-slate-300 dark:border-slate-700 focus:border-amber-500 dark:focus:border-amber-400"
                }`}
                required
              />
              {errors.name && (
                <p className="mt-1 text-[11px] font-medium text-red-500 dark:text-red-400">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                Contact Phone / WhatsApp *
              </label>
              <input
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                maxLength={PHONE_10_MAX_LENGTH}
                pattern={PHONE_10_PATTERN}
                title={PHONE_10_TITLE}
                placeholder="e.g. 077 123 4567"
                value={formData.phone}
                onChange={(e) => handlePhoneChange(e.target.value)}
                onBlur={() => {
                  if (formData.phone && !isValidPhone10(formData.phone)) {
                    setErrors((prev) => ({ ...prev, phone: PHONE_10_TITLE }));
                  }
                }}
                aria-invalid={Boolean(errors.phone)}
                className={`w-full bg-slate-50 dark:bg-[#070b14] border rounded-xl p-3 text-slate-900 dark:text-slate-200 focus:outline-none transition ${
                  errors.phone
                    ? "border-red-500 focus:border-red-500"
                    : "border-slate-300 dark:border-slate-700 focus:border-amber-500 dark:focus:border-amber-400"
                }`}
                required
              />
              {errors.phone && (
                <p className="mt-1 text-[11px] font-medium text-red-500 dark:text-red-400">
                  {errors.phone}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                Email Address
              </label>
              <input
                type="email"
                placeholder="e.g. client@company.com"
                value={formData.email}
                onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                className="w-full bg-slate-50 dark:bg-[#070b14] border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-slate-200 focus:outline-none focus:border-amber-500 dark:focus:border-amber-400 transition"
              />
            </div>

            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                Company / Organization
              </label>
              <input
                type="text"
                placeholder="e.g. Private / Corporate / Authority"
                value={formData.company}
                onChange={(e) => setFormData((prev) => ({ ...prev, company: e.target.value }))}
                className="w-full bg-slate-50 dark:bg-[#070b14] border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-slate-200 focus:outline-none focus:border-amber-500 dark:focus:border-amber-400 transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
              Primary Division / Requirement *
            </label>
            <select
              value={formData.division}
              onChange={(e) => {
                const value = e.target.value;
                setFormData((prev) => ({ ...prev, division: value }));
                if (errors.division && value.trim()) {
                  setErrors((prev) => ({ ...prev, division: undefined }));
                }
              }}
              aria-invalid={Boolean(errors.division)}
              className={`w-full bg-slate-50 dark:bg-[#070b14] border rounded-xl p-3 text-slate-900 dark:text-slate-200 focus:outline-none transition ${
                errors.division
                  ? "border-red-500 focus:border-red-500"
                  : "border-slate-300 dark:border-slate-700 focus:border-amber-500 dark:focus:border-amber-400"
              }`}
              required
            >
              <option>Heavy Machinery Rental (Daily / Monthly)</option>
              <option>Machinery Purchase & Inspection</option>
              <option>Road Construction (Asphalt Paving / Concrete / Metalling)</option>
              <option>Building Construction (Commercial / Residential)</option>
              <option>Retaining Walls, Drainage & Bridges</option>
              <option>Tender BOQ & Subcontracting Inquiries</option>
            </select>
            {errors.division && (
              <p className="mt-1 text-[11px] font-medium text-red-500 dark:text-red-400">
                {errors.division}
              </p>
            )}
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
              Project Scope / Message *
            </label>
            <textarea
              rows={4}
              placeholder="Describe your location, project timeline, required machine specs or tender requirements..."
              value={formData.message}
              onChange={(e) => {
                const value = e.target.value;
                setFormData((prev) => ({ ...prev, message: value }));
                if (errors.message && value.trim()) {
                  setErrors((prev) => ({ ...prev, message: undefined }));
                }
              }}
              aria-invalid={Boolean(errors.message)}
              className={`w-full bg-slate-50 dark:bg-[#070b14] border rounded-xl p-3 text-slate-900 dark:text-slate-200 focus:outline-none transition ${
                errors.message
                  ? "border-red-500 focus:border-red-500"
                  : "border-slate-300 dark:border-slate-700 focus:border-amber-500 dark:focus:border-amber-400"
              }`}
              required
            ></textarea>
            {errors.message && (
              <p className="mt-1 text-[11px] font-medium text-red-500 dark:text-red-400">
                {errors.message}
              </p>
            )}
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-3.5 bg-[#25D366] hover:bg-[#20ba59] text-white font-bold rounded-xl flex items-center justify-center gap-2.5 transition shadow-lg shadow-emerald-950/20 dark:shadow-emerald-950/40 group cursor-pointer"
            >
              <WhatsAppIcon className="w-5 h-5 text-white flex-shrink-0 transition-transform group-hover:scale-110" />
              <span>Direct WhatsApp Message</span>
            </button>
          </div>
        </form>
      </div>

      {/* Right Column: Operational Facilities & Trust Info */}
      <div className="lg:col-span-5 space-y-6">
        
        {/* Office & Plant Locations Box */}
        <div className="bg-white dark:bg-[#0c1322] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-5 shadow-lg dark:shadow-none">
          <h4 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>📍</span> Operational Yards & Logistics
          </h4>

          <div className="space-y-4 text-xs">
            <a
              href="https://share.google/Nwpark9FKdm2dR684"
              target="_blank"
              rel="noreferrer"
              className="block bg-slate-50 dark:bg-[#070b14] p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-amber-500/50 transition group"
            >
              <div className="text-amber-600 dark:text-amber-400 font-bold text-sm flex items-center justify-between">
                <span>Head Office (Badalkumbura)</span>
                <span className="text-[11px] font-semibold group-hover:underline">View on Map →</span>
              </div>
              <p className="text-slate-700 dark:text-slate-300 group-hover:text-amber-600 dark:group-hover:text-amber-300 transition mt-1">
                {siteConfig.contacts.headOffice.address}
              </p>
              <span className="text-[10px] text-slate-500 mt-1 block">
                Executive & Corporate Tender Management
              </span>
            </a>

            <a
              href="https://share.google/Nwpark9FKdm2dR684"
              target="_blank"
              rel="noreferrer"
              className="block bg-slate-50 dark:bg-[#070b14] p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-amber-500/50 transition group"
            >
              <div className="text-amber-600 dark:text-amber-400 font-bold text-sm flex items-center justify-between">
                <span>Plant & Heavy Machinery Yard</span>
                <span className="text-[11px] font-semibold group-hover:underline">View on Map →</span>
              </div>
              <p className="text-slate-700 dark:text-slate-300 group-hover:text-amber-600 dark:group-hover:text-amber-300 transition mt-1">
                {siteConfig.contacts.machineryYard.address}
              </p>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-1 block font-semibold">
                Available for Live Machinery Inspections & Dispatch
              </span>
            </a>
          </div>
        </div>

        {/* 24/7 Breakdown & Mobilization Box */}
        <div className="bg-gradient-to-br from-amber-50 via-white to-amber-50/40 dark:from-amber-500/10 dark:via-[#0c1322] dark:to-[#070b14] border border-amber-500/30 rounded-3xl p-6 sm:p-8 space-y-3 shadow-lg dark:shadow-none">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 dark:bg-amber-500/20 border border-amber-500/40 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-xl">
            ⚡
          </div>
          <h4 className="text-base font-bold text-slate-900 dark:text-white">
            Need Immediate Heavy Equipment on Site?
          </h4>
          <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
            Our heavy low-bed transporters can mobilize excavators, rollers, and graders to your project site across all 9 provinces within hours.
          </p>
          <div className="pt-2">
            <a
              href={`tel:${siteConfig.contacts.hotlines[1].replace(/\s+/g, "")}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl transition uppercase tracking-wider"
            >
              <span>Call Dispatch: {siteConfig.contacts.hotlines[1]}</span>
            </a>
          </div>
        </div>

      </div>

    </div>
  );
}
