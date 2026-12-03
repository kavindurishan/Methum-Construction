import { siteConfig, MachineryItem, ProjectItem } from "@/data/siteData";
import { client } from "./client";
import { urlFor } from "./image";

export interface ShowcasePhoto {
  title: string;
  category: string;
  location: string;
  image: string;
}

export type SiteData = typeof siteConfig & {
  showcasePhotos?: {
    col1: ShowcasePhoto[];
    col2: ShowcasePhoto[];
  };
};

const QUERY = `{
  "settings": *[_type == "siteSettings" && _id == "siteSettings"][0],
  "projects": *[_type == "project"] | order(coalesce(order, 999) asc, year desc, _createdAt desc),
  "machinery": *[_type == "machinery"] | order(coalesce(order, 999) asc, _createdAt desc),
  "divisions": *[_type == "division"] | order(coalesce(order, 999) asc, _createdAt asc),
  "showcase": *[_type == "showcasePhoto"] | order(coalesce(order, 999) asc, _createdAt desc)
}`;

export async function getSiteData(): Promise<SiteData> {
  if (!client) {
    return siteConfig;
  }

  try {
    const data = await client.fetch(
      QUERY,
      {},
      { next: { revalidate: 60, tags: ["sanity-content"] } }
    );

    if (!data) return siteConfig;

    const s = data.settings;

    const projects: ProjectItem[] =
      Array.isArray(data.projects) && data.projects.length > 0
        ? data.projects.map((p: any) => ({
            id: p.slug?.current || p._id,
            title: p.title || "",
            category: p.category || "Roads & Highways",
            client: p.client || "",
            location: p.location || "",
            year: p.year || "",
            status: p.status || "Completed",
            scope: p.scope || "",
            highlights: Array.isArray(p.highlights) ? p.highlights : [],
            image: urlFor(p.image),
          }))
        : siteConfig.projects;

    const machinery: MachineryItem[] =
      Array.isArray(data.machinery) && data.machinery.length > 0
        ? data.machinery.map((m: any) => ({
            id: m.slug?.current || m._id,
            name: m.name || "",
            category: m.category || "Excavator",
            type: m.type || "rent",
            specs: {
              weightOrCap: m.specs?.weightOrCap || "",
              engine: m.specs?.engine || "",
              modelYear: m.specs?.modelYear || undefined,
              hoursUsed: m.specs?.hoursUsed || undefined,
              operator: m.specs?.operator || "Experienced Operator Included",
            },
            rateOrPrice: m.rateOrPrice || "",
            availability: m.availability || "Available",
            badge: m.badge || "Fleet Ready",
            icon: m.icon || "🚜",
            image: urlFor(m.image) || undefined,
          }))
        : siteConfig.machinery;

    const divisions =
      Array.isArray(data.divisions) && data.divisions.length > 0
        ? data.divisions.map((d: any) => ({
            id: d._id,
            title: d.title || "",
            icon: d.icon || "🛣️",
            description: d.description || "",
            capabilities: Array.isArray(d.capabilities) ? d.capabilities : [],
          }))
        : siteConfig.divisions;

    let showcasePhotos: SiteData["showcasePhotos"] | undefined = undefined;
    if (Array.isArray(data.showcase) && data.showcase.length > 0) {
      const mapped = data.showcase
        .map((item: any) => ({
          title: item.title || "",
          category: item.category || "",
          location: item.location || "",
          image: urlFor(item.image) || "",
          column: item.column === 2 ? 2 : 1,
        }))
        .filter((item: any) => Boolean(item.image));

      if (mapped.length > 0) {
        showcasePhotos = {
          col1: mapped.filter((i: any) => i.column === 1),
          col2: mapped.filter((i: any) => i.column === 2),
        };
      }
    }

    return {
      company: {
        name: s?.companyName || siteConfig.company.name,
        legalName: s?.companyName || siteConfig.company.legalName,
        tagline: s?.tagline || siteConfig.company.tagline,
        establishedYear: s?.establishedYear || siteConfig.company.establishedYear,
        experienceYears: s?.experienceYears || siteConfig.company.experienceYears,
        cidaGrading: s?.cidaGrading || siteConfig.company.cidaGrading,
        cidaRegNo: s?.cidaRegNo || siteConfig.company.cidaRegNo,
        brNo: s?.brNo || siteConfig.company.brNo,
        businessRegistration: s?.brNo
          ? `BR No: ${s.brNo}`
          : siteConfig.company.businessRegistration,
        certifications:
          Array.isArray(s?.certifications) && s.certifications.length > 0
            ? s.certifications
            : siteConfig.company.certifications,
      },
      contacts: {
        headOffice: {
          title: "Head Office",
          address: s?.headOfficeAddress || siteConfig.contacts.headOffice.address,
        },
        machineryYard: {
          title: "Plant & Machinery Yard",
          address:
            s?.machineryYardAddress || siteConfig.contacts.machineryYard.address,
        },
        hotlines:
          Array.isArray(s?.hotlines) && s.hotlines.length > 0
            ? s.hotlines
            : siteConfig.contacts.hotlines,
        whatsapp: s?.whatsapp || siteConfig.contacts.whatsapp,
        whatsappDisplay:
          s?.whatsappDisplay || siteConfig.contacts.whatsappDisplay,
        email: s?.email || siteConfig.contacts.email,
        tendersEmail: s?.tendersEmail || siteConfig.contacts.tendersEmail,
        workingHours: s?.workingHours || siteConfig.contacts.workingHours,
      },
      stats:
        Array.isArray(s?.stats) && s.stats.length > 0
          ? s.stats
          : siteConfig.stats,
      leadership: {
        directorName: s?.directorName || siteConfig.leadership.directorName,
        title: s?.directorTitle || siteConfig.leadership.title,
        image:
          urlFor(s?.directorImage) || siteConfig.leadership.image,
        message: s?.directorMessage || siteConfig.leadership.message,
      },
      divisions,
      machinery,
      projects,
      partners:
        Array.isArray(s?.partners) && s.partners.length > 0
          ? s.partners
          : siteConfig.partners,
      faqs:
        Array.isArray(s?.faqs) && s.faqs.length > 0 ? s.faqs : siteConfig.faqs,
      showcasePhotos,
    };
  } catch (error) {
    console.error("Sanity fetch error, falling back to siteConfig:", error);
    return siteConfig;
  }
}
