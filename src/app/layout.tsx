import type { Metadata } from "next";
import "./globals.css";
import { siteConfig } from "@/data/siteData";
import SiteIntroLoader from "@/components/SiteIntroLoader";
import LaunchRevealOverlay from "@/components/LaunchRevealOverlay";
import { LanguageProvider } from "@/components/LanguageContext";
import { getSiteUrl } from "@/lib/siteUrl";

const siteUrl = getSiteUrl();
const defaultTitle = `${siteConfig.company.name} | Civil Engineering, Infrastructure & Heavy Equipment`;
const defaultDescription = `${siteConfig.company.tagline}. CIDA Grade C7 registered civil engineering contractor delivering highways, commercial buildings, and heavy machinery fleet rental & sales across Sri Lanka.`;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": ["GeneralContractor", "LocalBusiness"],
  "@id": `${siteUrl}/#organization`,
  name: siteConfig.company.name,
  url: siteUrl,
  logo: `${siteUrl}/logo-intro.png`,
  image: `${siteUrl}/og-image.jpg`,
  description: defaultDescription,
  email: siteConfig.contacts.email,
  telephone: siteConfig.contacts.hotlines[0],
  address: {
    "@type": "PostalAddress",
    streetAddress: "222/1, Temple Road",
    addressLocality: "Badalkumbura",
    addressCountry: "LK",
  },
  areaServed: { "@type": "Country", name: "Sri Lanka" },
  openingHours: "Mo-Su 00:00-23:59",
  contactPoint: [
    {
      "@type": "ContactPoint",
      telephone: siteConfig.contacts.hotlines[0],
      contactType: "customer service",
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
    icon: "/logo-intro.png",
    shortcut: "/logo-intro.png",
    apple: "/logo-intro.png",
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
        <link rel="icon" href="/logo-intro.png" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="bg-[#070b14] text-slate-100 min-h-screen antialiased selection:bg-amber-500 selection:text-slate-950 relative">
        <div className="bg-concrete-grain fixed inset-0 pointer-events-none z-[1]" aria-hidden="true" />
        <LanguageProvider>
          <LaunchRevealOverlay />
          <SiteIntroLoader />
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
