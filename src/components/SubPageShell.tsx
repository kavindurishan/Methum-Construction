import React from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CidaTrustBar from "@/components/CidaTrustBar";
import ComingSoonScreen from "@/components/ComingSoonScreen";
import LaunchPreviewBar from "@/components/LaunchPreviewBar";
import LaunchStatusWatcher from "@/components/LaunchStatusWatcher";
import { getCmsData, getCmsVersion, type SiteData } from "@/lib/cmsStore";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { isComingSoonActive } from "@/lib/launchMode";
import { getSiteUrl } from "@/lib/siteUrl";

interface SubPageShellProps {
  title: string;
  highlight: string;
  subtitle: string;
  breadcrumbLabel: string;
  path: string;
  searchParams?: { preview?: string; coming_soon?: string };
  children: (data: SiteData) => React.ReactNode;
}

export default async function SubPageShell({
  title,
  highlight,
  subtitle,
  breadcrumbLabel,
  path,
  searchParams,
  children,
}: SubPageShellProps) {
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

  const siteUrl = getSiteUrl();
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: `${siteUrl}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: breadcrumbLabel,
        item: `${siteUrl}${path}`,
      },
    ],
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#070b14] text-slate-100">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <LaunchStatusWatcher
        locked={comingSoonLocked}
        initialVersion={cmsVersion}
      />
      {comingSoonLocked && <LaunchPreviewBar />}
      <Header data={data} />

      <main className="flex-grow">
        <section className="bg-gradient-to-b from-[#0b1220] to-[#070b14] border-b border-slate-800 pt-28 pb-12 sm:pt-36 sm:pb-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto space-y-4 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2 text-xs text-slate-400">
              <Link href="/" className="hover:text-amber-400 transition">
                Home
              </Link>
              <span>/</span>
              <span className="text-amber-400 font-semibold">
                {breadcrumbLabel}
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
              {title}{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-yellow-200">
                {highlight}
              </span>
            </h1>

            <p className="text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
              {subtitle}
            </p>
          </div>
        </section>

        {children(data)}
        <CidaTrustBar />
      </main>

      <Footer data={data} />
    </div>
  );
}
