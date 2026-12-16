import type { Metadata } from "next";
import SubPageShell from "@/components/SubPageShell";
import MachineryFleet from "@/components/MachineryFleet";
import { siteConfig } from "@/data/siteData";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

export const metadata: Metadata = {
  title: `Heavy Machinery Fleet (Rent & Sale) | ${siteConfig.company.name}`,
  description:
    "Rent or buy excavators, road rollers, motor graders, JCB backhoes, and concrete pumps with certified operators and low-bed mobilization from Badalkumbura.",
  alternates: {
    canonical: "/machinery",
  },
};

export default function MachineryPage({
  searchParams,
}: {
  searchParams?: { preview?: string; coming_soon?: string };
}) {
  return (
    <SubPageShell
      title="Heavy Machinery"
      highlight="Fleet & Plant Hire"
      subtitle="Excavators, vibratory rollers, motor graders, and backhoes ready for immediate dispatch across Sri Lanka with certified operators."
      breadcrumbLabel="Machinery Fleet"
      path="/machinery"
      searchParams={searchParams}
    >
      {(data) => <MachineryFleet data={data} />}
    </SubPageShell>
  );
}
