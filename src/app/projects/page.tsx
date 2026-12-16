import type { Metadata } from "next";
import SubPageShell from "@/components/SubPageShell";
import LandmarkProjects from "@/components/LandmarkProjects";
import { siteConfig } from "@/data/siteData";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

export const metadata: Metadata = {
  title: `Landmark Projects | ${siteConfig.company.name}`,
  description:
    "Explore completed and ongoing road paving, highway, retaining wall, and public building construction projects delivered by Methum Construction.",
  alternates: {
    canonical: "/projects",
  },
};

export default function ProjectsPage({
  searchParams,
}: {
  searchParams?: { preview?: string; coming_soon?: string };
}) {
  return (
    <SubPageShell
      title="Landmark"
      highlight="Infrastructure Projects"
      subtitle="Completed and ongoing road networks, concrete paving, retaining structures, and institutional buildings delivered on time across Uva Province and Sri Lanka."
      breadcrumbLabel="Projects"
      path="/projects"
      searchParams={searchParams}
    >
      {(data) => <LandmarkProjects data={data} />}
    </SubPageShell>
  );
}
