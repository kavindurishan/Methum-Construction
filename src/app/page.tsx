import Header from "@/components/Header";
import Hero from "@/components/Hero";
import CidaTrustBar from "@/components/CidaTrustBar";
import Sectors from "@/components/Sectors";
import ExecutionPipeline from "@/components/ExecutionPipeline";
import LandmarkProjects from "@/components/LandmarkProjects";
import MachineryFleet from "@/components/MachineryFleet";
import QualityHSE from "@/components/QualityHSE";
import LeadershipAbout from "@/components/LeadershipAbout";
import FaqSection from "@/components/FaqSection";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import ScrollReveal from "@/components/ScrollReveal";
import ComingSoonScreen from "@/components/ComingSoonScreen";
import LaunchPreviewBar from "@/components/LaunchPreviewBar";
import LaunchStatusWatcher from "@/components/LaunchStatusWatcher";
import HomeScrollReset from "@/components/HomeScrollReset";
import { getCmsData, getCmsVersion } from "@/lib/cmsStore";
import { cookies } from "next/headers";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { isComingSoonActive } from "@/lib/launchMode";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

export default async function Home({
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

  // While locked, full site is shown only via explicit secret preview link (?preview=1)
  // or when a logged-in admin explicitly clicked "View Site" (/api/admin/preview)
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
    <div className="flex flex-col min-h-screen">
      <HomeScrollReset />
      <LaunchStatusWatcher locked={comingSoonLocked} initialVersion={cmsVersion} />
      {comingSoonLocked && <LaunchPreviewBar />}
      <Header data={data} />
      <main className="flex-grow">
        <Hero data={data} />
        <ScrollReveal>
          <LeadershipAbout data={data} />
        </ScrollReveal>
        <ScrollReveal>
          <Sectors data={data} />
        </ScrollReveal>
        <ScrollReveal>
          <ExecutionPipeline data={data} />
        </ScrollReveal>
        <ScrollReveal>
          <LandmarkProjects data={data} />
        </ScrollReveal>
        <ScrollReveal>
          <MachineryFleet data={data} />
        </ScrollReveal>
        <ScrollReveal>
          <QualityHSE data={data} />
        </ScrollReveal>
        <ScrollReveal>
          <FaqSection data={data} />
        </ScrollReveal>
        <ScrollReveal>
          <ContactSection data={data} />
        </ScrollReveal>
        <ScrollReveal>
          <CidaTrustBar />
        </ScrollReveal>
      </main>
      <ScrollReveal>
        <Footer data={data} />
      </ScrollReveal>
    </div>
  );
}
