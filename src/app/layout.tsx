import type { Metadata } from "next";
import "./globals.css";
import { siteConfig } from "@/data/siteData";
import SiteIntroLoader from "@/components/SiteIntroLoader";
import LaunchRevealOverlay from "@/components/LaunchRevealOverlay";
import { getSiteUrl } from "@/lib/siteUrl";

const siteUrl = getSiteUrl();
const defaultTitle = `${siteConfig.company.name} | Civil Engineering, Infrastructure & Heavy Equipment`;
const defaultDescription = `${siteConfig.company.tagline}. CIDA Grade C7 registered civil engineering contractor delivering highways, commercial buildings, and heavy machinery fleet rental & sales across Sri Lanka.`;
const googleMapsUrl = "https://share.google/Nwpark9FKdm2dR684";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: siteConfig.company.name,
      alternateName: ["Methum Constructions", "Methum Construction Sri Lanka"],
      description: defaultDescription,
      inLanguage: "en",
      publisher: { "@id": `${siteUrl}/#organization` },
    },
    {
      "@type": ["GeneralContractor", "LocalBusiness"],
      "@id": `${siteUrl}/#organization`,
      name: siteConfig.company.name,
      alternateName: "Methum Constructions",
      url: siteUrl,
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/google-favicon.png`,
        width: 192,
        height: 192,
      },
      image: [
        `${siteUrl}/og-image.jpg`,
        `${siteUrl}/hero-banner.jpg`,
        `${siteUrl}/showcase.jpg`,
      ],
      description: defaultDescription,
      email: siteConfig.contacts.email,
      telephone: "+94777265015",
      hasMap: googleMapsUrl,
      sameAs: [
        "https://web.facebook.com/profile.php?id=61589389744996",
        googleMapsUrl,
      ],
      address: {
        "@type": "PostalAddress",
        streetAddress: "222/1, Temple Road",
        addressLocality: "Badalkumbura",
        addressRegion: "Uva Province",
        postalCode: "91070",
        addressCountry: "LK",
      },
      areaServed: { "@type": "Country", name: "Sri Lanka" },
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
          ],
          opens: "07:30",
          closes: "18:30",
        },
      ],
      knowsAbout: [
        "Civil Engineering",
        "Road & Highway Construction",
        "Asphalt & Concrete Paving",
        "Commercial & Institutional Buildings",
        "Heavy Machinery Fleet Rental & Sales",
      ],
      contactPoint: [
        {
          "@type": "ContactPoint",
          telephone: "+94552250610",
          contactType: "customer service",
          areaServed: "LK",
          availableLanguage: ["en", "si"],
        },
        {
          "@type": "ContactPoint",
          telephone: "+94777265015",
          contactType: "technical support",
          areaServed: "LK",
          availableLanguage: ["en", "si"],
        },
        {
          "@type": "ContactPoint",
          telephone: siteConfig.contacts.whatsapp,
          contactType: "sales",
          areaServed: "LK",
          availableLanguage: ["en", "si"],
        },
      ],
    },
    {
      "@type": "ItemList",
      "@id": `${siteUrl}/#sitenav`,
      name: "Primary Navigation",
      itemListElement: [
        {
          "@type": "SiteNavigationElement",
          position: 1,
          name: "Civil Engineering Services",
          description:
            "CIDA Grade C7 road construction, asphalt paving, and commercial building solutions.",
          url: `${siteUrl}/services`,
        },
        {
          "@type": "SiteNavigationElement",
          position: 2,
          name: "Heavy Machinery Fleet",
          description:
            "Excavators, road rollers, motor graders, and backhoes for rent and sale.",
          url: `${siteUrl}/machinery`,
        },
        {
          "@type": "SiteNavigationElement",
          position: 3,
          name: "Landmark Projects",
          description:
            "Completed and ongoing highways, retaining walls, and public infrastructure across Sri Lanka.",
          url: `${siteUrl}/projects`,
        },
        {
          "@type": "SiteNavigationElement",
          position: 4,
          name: "About Methum Construction",
          description:
            "Leadership, CIDA Grade C7 registration, and ISO-aligned quality & HSE standards.",
          url: `${siteUrl}/about`,
        },
        {
          "@type": "SiteNavigationElement",
          position: 5,
          name: "Contact & Tender Desk",
          description:
            "24/7 dispatch hotlines, Badalkumbura head office, and tender inquiries.",
          url: `${siteUrl}/contact`,
        },
      ],
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: defaultTitle,
  description: defaultDescription,
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large" },
  },
  keywords: [
    "Methum Construction",
    "Construction Company Sri Lanka",
    "CIDA Registered Contractor Sri Lanka",
    "Road Construction Sri Lanka",
    "Asphalt Paving Monaragala",
    "Building Contractors Uva Province",
    "Heavy Machinery Rental Sri Lanka",
    "Excavator Rent Sri Lanka",
    "JCB Hire",
    "Road Roller Rental",
  ],
  authors: [{ name: siteConfig.company.name }],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: siteConfig.company.name,
    title: defaultTitle,
    description: defaultDescription,
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: `${siteConfig.company.name} — ${siteConfig.company.tagline}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description: defaultDescription,
    images: ["/og-image.jpg"],
  },
  icons: {
    icon: [
      { url: "/google-favicon.png", sizes: "192x192", type: "image/png" },
      { url: "/logo-intro.png", type: "image/png" },
    ],
    shortcut: "/google-favicon.png",
    apple: "/google-favicon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <head>
        <link rel="icon" type="image/png" sizes="192x192" href="/google-favicon.png" />
        <link rel="preload" as="image" href="/logo-intro.png" />
        <link rel="preload" as="image" href="/hero-banner.jpg" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="bg-[#070b14] text-slate-100 min-h-screen antialiased selection:bg-amber-500 selection:text-slate-950 relative">
        <div className="bg-concrete-grain fixed inset-0 pointer-events-none z-[1]" aria-hidden="true" />
        <LaunchRevealOverlay />
        <SiteIntroLoader />
        {children}
      </body>
    </html>
  );
}
