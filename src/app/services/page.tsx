import type { Metadata } from "next";
import SubPageShell from "@/components/SubPageShell";
import Sectors from "@/components/Sectors";
import ExecutionPipeline from "@/components/ExecutionPipeline";
import { siteConfig } from "@/data/siteData";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

export const metadata: Metadata = {
  title: `Civil Engineering Services | ${siteConfig.company.name}`,
  description:
    "CIDA Grade C7 road construction, asphalt & concrete paving, commercial buildings, and turnkey civil engineering solutions across Sri Lanka.",
  alternates: {
    canonical: "/services",
  },
};

export default function ServicesPage({
  searchParams,
}: {
  searchParams?: { preview?: string; coming_soon?: string };
}) {
  return (
    <SubPageShell
      title="Civil Engineering"
      highlight="Services & Divisions"
      subtitle="CIDA Grade C7 certified road networks, asphalt & concrete paving, drainage, retaining structures, and commercial building construction across Sri Lanka."
      breadcrumbLabel="Services"
      path="/services"
      searchParams={searchParams}
    >
      {(data) => (
        <>
          <Sectors data={data} />
          <ExecutionPipeline data={data} />
        </>
      )}
    </SubPageShell>
  );
}
