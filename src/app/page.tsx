import Header from "@/components/Header";
import Hero from "@/components/Hero";
import CidaTrustBar from "@/components/CidaTrustBar";
import Sectors from "@/components/Sectors";
import LandmarkProjects from "@/components/LandmarkProjects";
import LiveExecutionShowcase from "@/components/LiveExecutionShowcase";
import MachineryFleet from "@/components/MachineryFleet";
import QualityHSE from "@/components/QualityHSE";
import LeadershipAbout from "@/components/LeadershipAbout";
import QuickEstimator from "@/components/QuickEstimator";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import { getSiteData } from "@/sanity/lib/getSiteData";

export const revalidate = 60;

export default async function Home() {
  const data = await getSiteData();

  return (
    <div className="flex flex-col min-h-screen">
      <Header data={data} />
      <main className="flex-grow">
        <Hero data={data} />
        <LeadershipAbout data={data} />
        <Sectors data={data} />
        <LandmarkProjects data={data} />
        <LiveExecutionShowcase />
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
