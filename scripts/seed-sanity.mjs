/**
 * Seed Script: Imports initial data from src/data/siteData.ts into Sanity CMS.
 *
 * Usage:
 *   1. Add NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET, and SANITY_API_TOKEN to .env.local
 *   2. Run: node --env-file=.env.local scripts/seed-sanity.mjs
 */

import fs from "node:fs";
import path from "node:path";
import { createClient } from "next-sanity";

// Load .env.local if variables are not already in process.env
const envPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) process.env[key] = val;
  }
}

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const token = process.env.SANITY_API_TOKEN;

if (!projectId || !token) {
  console.error(
    "Missing NEXT_PUBLIC_SANITY_PROJECT_ID or SANITY_API_TOKEN in .env.local"
  );
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  apiVersion: "2024-05-01",
  token,
  useCdn: false,
});

// Read siteData.ts and extract siteConfig object
const siteDataFile = fs.readFileSync(
  path.resolve(process.cwd(), "src/data/siteData.ts"),
  "utf8"
);
const configMatch = siteDataFile.match(/export const siteConfig = (\{[\s\S]*\});\s*$/);
if (!configMatch) {
  console.error("Could not parse siteConfig from src/data/siteData.ts");
  process.exit(1);
}

// eslint-disable-next-line no-new-func
const siteConfig = new Function(`return ${configMatch[1]}`)();

async function seed() {
  console.log(`Seeding Sanity project "${projectId}" (dataset: ${dataset})...`);

  // 1. Site Settings Singleton
  await client.createOrReplace({
    _id: "siteSettings",
    _type: "siteSettings",
    companyName: siteConfig.company.name,
    tagline: siteConfig.company.tagline,
    establishedYear: siteConfig.company.establishedYear,
    experienceYears: siteConfig.company.experienceYears,
    cidaGrading: siteConfig.company.cidaGrading,
    cidaRegNo: siteConfig.company.cidaRegNo,
    brNo: siteConfig.company.brNo,
    certifications: siteConfig.company.certifications,
    headOfficeAddress: siteConfig.contacts.headOffice.address,
    machineryYardAddress: siteConfig.contacts.machineryYard.address,
    hotlines: siteConfig.contacts.hotlines,
    whatsapp: siteConfig.contacts.whatsapp,
    whatsappDisplay: siteConfig.contacts.whatsappDisplay,
    email: siteConfig.contacts.email,
    tendersEmail: siteConfig.contacts.tendersEmail,
    workingHours: siteConfig.contacts.workingHours,
    directorName: siteConfig.leadership.directorName,
    directorTitle: siteConfig.leadership.title,
    directorMessage: siteConfig.leadership.message,
    stats: siteConfig.stats.map((s, idx) => ({ _key: `stat-${idx}`, ...s })),
    partners: siteConfig.partners,
    faqs: siteConfig.faqs.map((f, idx) => ({ _key: `faq-${idx}`, ...f })),
  });
  console.log("✔ Seeded Site Settings & Company Info");

  // 2. Divisions
  for (let i = 0; i < siteConfig.divisions.length; i++) {
    const d = siteConfig.divisions[i];
    await client.createOrReplace({
      _id: `division-${d.id}`,
      _type: "division",
      title: d.title,
      icon: d.icon,
      description: d.description,
      capabilities: d.capabilities,
      order: i + 1,
    });
  }
  console.log(`✔ Seeded ${siteConfig.divisions.length} Service Divisions`);

  // 3. Machinery
  for (let i = 0; i < siteConfig.machinery.length; i++) {
    const m = siteConfig.machinery[i];
    await client.createOrReplace({
      _id: `machinery-${m.id}`,
      _type: "machinery",
      name: m.name,
      slug: { _type: "slug", current: m.id },
      category: m.category,
      type: m.type,
      availability: m.availability,
      rateOrPrice: m.rateOrPrice,
      badge: m.badge,
      icon: m.icon,
      specs: m.specs,
      order: i + 1,
    });
  }
  console.log(`✔ Seeded ${siteConfig.machinery.length} Machinery items`);

  // 4. Projects
  for (let i = 0; i < siteConfig.projects.length; i++) {
    const p = siteConfig.projects[i];
    await client.createOrReplace({
      _id: `project-${p.id}`,
      _type: "project",
      title: p.title,
      slug: { _type: "slug", current: p.id },
      category: p.category,
      client: p.client,
      location: p.location,
      year: p.year,
      status: p.status,
      scope: p.scope,
      highlights: p.highlights,
      order: i + 1,
    });
  }
  console.log(`✔ Seeded ${siteConfig.projects.length} Projects`);
  console.log("🎉 Done! Open /studio to view and edit all content.");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
