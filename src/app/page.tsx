import Header from "@/components/Header";
import Hero from "@/components/Hero";
import CidaTrustBar from "@/components/CidaTrustBar";
import Sectors from "@/components/Sectors";
import ExecutionPipeline from "@/components/ExecutionPipeline";
import LandmarkProjects from "@/components/LandmarkProjects";
import MachineryFleet from "@/components/MachineryFleet";
import QualityHSE from "@/components/QualityHSE";
import LeadershipAbout from "@/components/LeadershipAbout";
import QuickEstimator from "@/components/QuickEstimator";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import ComingSoonScreen from "@/components/ComingSoonScreen";
import LaunchStatusWatcher from "@/components/LaunchStatusWatcher";
import { getCmsData } from "@/lib/cmsStore";
import { cookies } from "next/headers";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { isComingSoonActive } from "@/lib/launchMode";

export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams?: { preview?: string; coming_soon?: string };
}) {
  const data = await getCmsData();
  const forceEnv = process.env.COMING_SOON === "true";
  const comingSoonLocked = isComingSoonActive(data.launch, forceEnv);

  if (searchParams?.coming_soon === "1") {
    return <ComingSoonScreen data={data} isPreview />;
  }

  // While locked, the full site is shown only to a logged-in admin who clicked "View Site"
  const canBypass =
    isAdminAuthenticated() &&
    cookies().get("methum_admin_preview")?.value === "1";

  if (comingSoonLocked && !canBypass) {
    return (
      <>
        <LaunchStatusWatcher locked={true} />
        <ComingSoonScreen data={data} />
      </>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      {!comingSoonLocked && <LaunchStatusWatcher locked={false} />}
      <Header data={data} />
      <main className="flex-grow">
        <Hero data={data} />
        <LeadershipAbout data={data} />
        <Sectors data={data} />
        <ExecutionPipeline data={data} />
        <LandmarkProjects data={data} />
        <MachineryFleet data={data} />
        <QualityHSE data={data} />
        <QuickEstimator data={data} />
        <ContactSection data={data} />
        <CidaTrustBar />
      </main>
      <Footer data={data} />
    </div>
  );
}
