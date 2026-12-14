import type { Metadata } from "next";
import "@/app/globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ContactForm from "./ContactForm";
import { siteConfig } from "@/data/siteData";
import { getCmsData, getCmsVersion } from "@/lib/cmsStore";
import { cookies } from "next/headers";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { isComingSoonActive } from "@/lib/launchMode";
import ComingSoonScreen from "@/components/ComingSoonScreen";
import LaunchPreviewBar from "@/components/LaunchPreviewBar";
import LaunchStatusWatcher from "@/components/LaunchStatusWatcher";
import Link from "next/link";
import { MapPin } from "lucide-react";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

export const metadata: Metadata = {
  title: `Contact Us | ${siteConfig.company.name} - Tender Desk & Heavy Fleet`,
  description: `Contact Methum Construction head office, central plant yard, tender desk, and 24/7 machinery dispatch hotlines across Sri Lanka.`,
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams?: { preview?: string; coming_soon?: string };
}) {
  const data = await getCmsData();
  const cmsVersion = getCmsVersion(data);
  const forceEnv = process.env.COMING_SOON === "true";
  const comingSoonLocked = isComingSoonActive(data.launch, forceEnv);

  if (searchParams?.coming_soon === "1") {
    return <ComingSoonScreen data={data} isPreview />;
  }

  const canBypass =
    searchParams?.preview === "1" ||
    (isAdminAuthenticated() &&
      cookies().get("methum_admin_preview")?.value === "1");

  if (comingSoonLocked && !canBypass) {
    return (
      <>
        <LaunchStatusWatcher locked={true} initialVersion={cmsVersion} />
        <ComingSoonScreen data={data} />
      </>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-[#070b14] text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <LaunchStatusWatcher locked={comingSoonLocked} initialVersion={cmsVersion} />
      {comingSoonLocked && <LaunchPreviewBar />}
      <Header data={data} />

      <main className="flex-grow">
        
        {/* Contact Hero Banner */}
        <section className="bg-gradient-to-b from-amber-50/70 to-slate-50 dark:from-[#0b1220] dark:to-[#070b14] border-b border-slate-200 dark:border-slate-800 pt-28 pb-14 sm:pt-36 sm:pb-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto space-y-4 text-center sm:text-left">
            
            {/* Breadcrumb */}
            <div className="flex items-center justify-center sm:justify-start gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Link href="/" className="hover:text-amber-600 dark:hover:text-amber-400 transition">
                Home
              </Link>
              <span>/</span>
              <span className="text-amber-600 dark:text-amber-400 font-semibold">Contact Us</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
              Get in Touch with <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-amber-500 dark:from-amber-400 dark:to-yellow-200">
                Methum Construction
              </span>
            </h1>

            <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
              Whether you are preparing a government tender, require heavy civil road & building contracting, or need immediate machinery mobilization, our engineering directors are at your service.
            </p>
          </div>
        </section>

        {/* 4 Primary Contact Channel Cards */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Card 1: Head Office & Plant Yard */}
            <div className="bg-white dark:bg-[#0c1322] border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-lg dark:shadow-xl space-y-2.5 hover:border-amber-500/50 dark:hover:border-amber-500/40 transition">
              <div className="w-9 h-9 rounded-full bg-white p-[1px] shadow-md flex items-center justify-center ring-1 ring-slate-200 dark:ring-0">
                <div className="w-full h-full rounded-full bg-black text-white flex items-center justify-center">
                  <MapPin className="w-4 h-4" />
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
              <div className="w-9 h-9 rounded-full bg-white p-[1px] shadow-md flex items-center justify-center ring-1 ring-slate-200 dark:ring-0">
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
              <div className="w-9 h-9 rounded-full bg-white p-[1px] shadow-md flex items-center justify-center ring-1 ring-slate-200 dark:ring-0">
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
              <div className="w-9 h-9 rounded-full bg-white p-[1px] shadow-md flex items-center justify-center ring-1 ring-slate-200 dark:ring-0">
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
        </section>

        {/* Interactive Contact Form & Location Details */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <ContactForm />
        </section>

      </main>

      <Footer data={data} />
    </div>
  );
}
