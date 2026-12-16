import type { Metadata } from "next";
import SubPageShell from "@/components/SubPageShell";
import LeadershipAbout from "@/components/LeadershipAbout";
import QualityHSE from "@/components/QualityHSE";
import { siteConfig } from "@/data/siteData";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

export const metadata: Metadata = {
  title: `About Us & CIDA Credentials | ${siteConfig.company.name}`,
  description:
    "Learn about Methum Construction, Founder R.M.P. Rathnayaka, our CIDA Grade C7 registration (C23850), and ISO-aligned Quality & HSE standards.",
  alternates: {
    canonical: "/about",
  },
};

export default function AboutPage({
  searchParams,
}: {
  searchParams?: { preview?: string; coming_soon?: string };
}) {
  return (
    <SubPageShell
      title="About"
      highlight="Methum Construction"
      subtitle="CIDA Grade C7 registered civil engineering contractor (Reg No: C23850) backed by 10+ years of field experience in highways, buildings, and heavy plant."
      breadcrumbLabel="About Us"
      path="/about"
      searchParams={searchParams}
    >
      {(data) => (
        <>
          <LeadershipAbout data={data} />
          <QualityHSE data={data} />
        </>
      )}
    </SubPageShell>
  );
}
