import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { MongoClient } from "mongodb";
import {
  siteConfig,
  MachineryItem,
  ProjectItem,
  LaunchSettings,
} from "@/data/siteData";

export type SiteData = Omit<
  typeof siteConfig,
  "machinery" | "projects" | "launch"
> & {
  machinery: MachineryItem[];
  projects: ProjectItem[];
  launch: LaunchSettings;
};

export type StorageMode = "mongodb" | "kv" | "local";

export const NO_STORE_HEADERS: Record<string, string> = {
  "Cache-Control":
    "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
  Pragma: "no-cache",
  Expires: "0",
  "CDN-Cache-Control": "no-store",
  "Vercel-CDN-Cache-Control": "no-store",
  "Surrogate-Control": "no-store",
};

const KV_KEY = "methum_site_data_v1";
const MONGO_COLLECTION = "site_cms";
const LOCAL_FILE = path.join(process.cwd(), "data", "cms-data.json");

declare global {
  // eslint-disable-next-line no-var
  var _methumMongoClientPromise: Promise<MongoClient> | undefined;
  // eslint-disable-next-line no-var
  var _methumMongoCachedUri: string | undefined;
}

export function resolveMongoUri(): string | null {
  const uri =
    process.env.MONGODB_URI ||
    process.env.MONGO_URI ||
    (process.env.DATABASE_URL?.startsWith("mongodb")
      ? process.env.DATABASE_URL
      : "");
  return uri && uri.trim() ? uri.trim() : null;
}

export function resolveMongoDbName(uri: string): string {
  if (process.env.MONGODB_DB?.trim()) {
    return process.env.MONGODB_DB.trim();
  }
  try {
    const match = uri.match(/^mongodb(?:\+srv)?:\/\/[^/]+\/([^?]+)/i);
    const dbInUri = match?.[1]?.trim();
    if (dbInUri && dbInUri !== "test" && dbInUri !== "admin") {
      return decodeURIComponent(dbInUri);
    }
  } catch {
    // use default below
  }
  return "methum_constructions";
}

export function getMongoClient(
  uri: string,
  forceReset = false
): Promise<MongoClient> {
  if (
    forceReset ||
    !global._methumMongoClientPromise ||
    global._methumMongoCachedUri !== uri
  ) {
    const client = new MongoClient(uri, {
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 8000,
    });
    global._methumMongoCachedUri = uri;
    global._methumMongoClientPromise = client.connect().catch((err) => {
      global._methumMongoClientPromise = undefined;
      throw err;
    });
  }
  return global._methumMongoClientPromise;
}

function resolveKvCredentials(): { url: string; token: string } | null {
  const directUrl =
    process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const directToken =
    process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

  if (directUrl && directToken) {
    return { url: directUrl.replace(/\/+$/, ""), token: directToken };
  }

  for (const key of Object.keys(process.env)) {
    if (key.endsWith("_REST_API_URL") || key.endsWith("_REDIS_REST_URL")) {
      const prefix = key
        .replace(/_REST_API_URL$/, "")
        .replace(/_REDIS_REST_URL$/, "");
      const url = process.env[key];
      const token =
        process.env[`${prefix}_REST_API_TOKEN`] ||
        process.env[`${prefix}_REDIS_REST_TOKEN`];
      if (url && token) {
        return { url: url.replace(/\/+$/, ""), token };
      }
    }
  }

  return null;
}

export function getStorageMode(): StorageMode {
  if (resolveMongoUri()) return "mongodb";
  if (resolveKvCredentials()) return "kv";
  return "local";
}

export function isKvConfigured() {
  return getStorageMode() !== "local";
}

export function isVercelWithoutCloudDb(): boolean {
  return Boolean(process.env.VERCEL) && getStorageMode() === "local";
}

export function getCmsVersion(data: SiteData): string {
  return crypto
    .createHash("sha1")
    .update(JSON.stringify(data))
    .digest("hex")
    .slice(0, 16);
}

function stripStandaloneRda(text: string): string {
  if (!text) return text;
  let cleaned = text;
  if (!/provincial\s+road\s+development\s+authority/i.test(cleaned)) {
    cleaned = cleaned.replace(
      /Road\s+Development\s+Authority\s*\(\s*RDA\s*\)/gi,
      "Provincial Road Development Authority (PRDA)"
    );
    cleaned = cleaned.replace(
      /Road\s+Development\s+Authority/gi,
      "Provincial Road Development Authority"
    );
  }
  cleaned = cleaned
    .replace(/\bRDA\s*\/\s*PRDA\b/g, "PRDA")
    .replace(/\bPRDA\s*&\s*RDA\b/g, "PRDA & CIDA")
    .replace(/\bRDA\s*&\s*CIDA\b/g, "CIDA & PRDA")
    .replace(/\bRDA\s*\/\s*CIDA\b/g, "CIDA / PRDA")
    .replace(/\bRDA\s*&\s*National\b/gi, "CIDA & National")
    .replace(/\bRDA\b/g, "PRDA");
  return cleaned;
}

function sanitizeSiteData(data: SiteData): SiteData {
  const isLegacyWhatsapp = (val?: string) =>
    Boolean(val && val.replace(/\D/g, "").endsWith("778277802"));

  return {
    ...data,
    contacts: data.contacts
      ? {
          ...data.contacts,
          whatsapp: isLegacyWhatsapp(data.contacts.whatsapp)
            ? "+94777265015"
            : data.contacts.whatsapp,
          whatsappDisplay: isLegacyWhatsapp(data.contacts.whatsappDisplay)
            ? "0777 26 50 15"
            : data.contacts.whatsappDisplay,
        }
      : siteConfig.contacts,
    company: {
      ...data.company,
      certifications: Array.isArray(data.company?.certifications)
        ? data.company.certifications.map(stripStandaloneRda)
        : siteConfig.company.certifications,
    },
    divisions: Array.isArray(data.divisions)
      ? data.divisions.map((div) => ({
          ...div,
          description: stripStandaloneRda(div.description),
          capabilities: Array.isArray(div.capabilities)
            ? div.capabilities.map(stripStandaloneRda)
            : [],
        }))
      : siteConfig.divisions,
    partners: Array.isArray(data.partners)
      ? data.partners.filter(
          (p) =>
            !(
              !/provincial/i.test(p) &&
              (/\broad\s+development\s+authority\b/i.test(p) ||
                /\(\s*rda\s*\)/i.test(p) ||
                /^\s*rda\s*$/i.test(p))
            )
        )
      : siteConfig.partners,
    projects: Array.isArray(data.projects)
      ? data.projects.map((proj) => ({
          ...proj,
          category:
            (proj.category as string) === "Commercial Buildings"
              ? "Building Construction"
              : proj.category,
          client: stripStandaloneRda(proj.client),
          scope: stripStandaloneRda(proj.scope),
          highlights: Array.isArray(proj.highlights)
            ? proj.highlights.map(stripStandaloneRda)
            : [],
        }))
      : siteConfig.projects,
  };
}

function mergeWithDefaults(parsed: Partial<SiteData>): SiteData {
  const merged: SiteData = {
    ...siteConfig,
    ...parsed,
    launch: {
      ...siteConfig.launch,
      ...(parsed.launch || {}),
    },
  };
  return sanitizeSiteData(merged);
}

export async function getCmsData(): Promise<SiteData> {
  const mongoUri = resolveMongoUri();

  // 1. Try MongoDB if MONGODB_URI is configured
  if (mongoUri) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const client = await getMongoClient(mongoUri, attempt > 0);
        const db = client.db(resolveMongoDbName(mongoUri));
        const doc = await db
          .collection<{ _id: string; payload: Partial<SiteData> }>(
            MONGO_COLLECTION
          )
          .findOne({ _id: KV_KEY });
        if (doc?.payload) {
          return mergeWithDefaults(doc.payload);
        }
        break;
      } catch (err) {
        global._methumMongoClientPromise = undefined;
        if (attempt === 1) {
          console.error("MongoDB read error, falling back:", err);
        }
      }
    }
  }

  const kv = resolveKvCredentials();

  // 2. Try Vercel KV / Upstash Redis if configured
  if (kv) {
    try {
      const res = await fetch(`${kv.url}/get/${KV_KEY}`, {
        headers: { Authorization: `Bearer ${kv.token}` },
        cache: "no-store",
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.result) {
          const parsed =
            typeof json.result === "string"
              ? JSON.parse(json.result)
              : json.result;
          return mergeWithDefaults(parsed);
        }
      }
    } catch (err) {
      console.error("KV read error, falling back:", err);
    }
  }

  // 3. Try local JSON file (initial seed / local development)
  try {
    const raw = await fs.readFile(LOCAL_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return mergeWithDefaults(parsed);
  } catch {
    // File doesn't exist yet — return default siteConfig
  }

  return sanitizeSiteData(siteConfig as SiteData);
}

export async function saveCmsData(
  rawData: SiteData
): Promise<{ storage: StorageMode; data: SiteData }> {
  const data = sanitizeSiteData(rawData);
  const mongoUri = resolveMongoUri();

  // 1. Save to MongoDB if MONGODB_URI is configured
  if (mongoUri) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const client = await getMongoClient(mongoUri, attempt > 0);
        const db = client.db(resolveMongoDbName(mongoUri));
        await db
          .collection<{ _id: string; payload: SiteData; updatedAt: Date }>(
            MONGO_COLLECTION
          )
          .updateOne(
            { _id: KV_KEY },
            { $set: { payload: data, updatedAt: new Date() } },
            { upsert: true }
          );
        return { storage: "mongodb", data };
      } catch (err) {
        global._methumMongoClientPromise = undefined;
        if (attempt === 1) throw err;
      }
    }
  }

  const kv = resolveKvCredentials();

  // 2. Save to Vercel KV / Upstash Redis if configured
  if (kv) {
    const res = await fetch(`${kv.url}/set/${KV_KEY}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${kv.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
      cache: "no-store",
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`KV save failed (${res.status}): ${text}`);
    }
    return { storage: "kv", data };
  }

  // If running on Vercel Serverless without MongoDB or KV connected, filesystem is read-only
  if (process.env.VERCEL) {
    if (process.env.GITHUB_TOKEN?.trim() || process.env.GH_TOKEN?.trim()) {
      return { storage: "local", data };
    }
    throw new Error(
      "Cloud Database not connected on Vercel: Add MONGODB_URI (and MONGODB_DB) in Vercel Dashboard → Settings → Environment Variables, then Redeploy."
    );
  }

  // 3. Save to local JSON file (local dev / Node server)
  await fs.mkdir(path.dirname(LOCAL_FILE), { recursive: true });
  await fs.writeFile(LOCAL_FILE, JSON.stringify(data, null, 2), "utf8");
  return { storage: "local", data };
}
