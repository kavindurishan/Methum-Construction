import type { Metadata } from "next";
import "./globals.css";
import { siteConfig } from "@/data/siteData";
import SiteIntroLoader from "@/components/SiteIntroLoader";
import { getSiteUrl } from "@/lib/siteUrl";

const siteUrl = getSiteUrl();
const defaultTitle = `${siteConfig.company.name} | Civil Engineering, Infrastructure & Heavy Equipment`;
const defaultDescription = `${siteConfig.company.tagline}. CIDA Grade C6 registered civil engineering contractor delivering highways, commercial buildings, and heavy machinery fleet rental & sales across Sri Lanka.`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: defaultTitle,
  description: defaultDescription,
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
      </head>
      <body className="bg-[#070b14] text-slate-100 min-h-screen antialiased selection:bg-amber-500 selection:text-slate-950">
        <SiteIntroLoader />
        {children}
      </body>
    </html>
  );
}
