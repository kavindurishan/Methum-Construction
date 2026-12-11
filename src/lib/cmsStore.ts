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

const KV_KEY = "methum_site_data_v1";
const MONGO_COLLECTION = "site_cms";
const LOCAL_FILE = path.join(process.cwd(), "data", "cms-data.json");

declare global {
  // eslint-disable-next-line no-var
  var _methumMongoClientPromise: Promise<MongoClient> | undefined;
  // eslint-disable-next-line no-var
  var _methumMongoCachedUri: string | undefined;
}

function resolveMongoUri(): string | null {
  const uri =
    process.env.MONGODB_URI ||
    process.env.MONGO_URI ||
    (process.env.DATABASE_URL?.startsWith("mongodb")
      ? process.env.DATABASE_URL
      : "");
  return uri && uri.trim() ? uri.trim() : null;
}

function resolveMongoDbName(uri: string): string {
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

function getMongoClient(uri: string): Promise<MongoClient> {
  if (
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

export function getCmsVersion(data: SiteData): string {
  return crypto
    .createHash("sha1")
    .update(JSON.stringify(data))
    .digest("hex")
    .slice(0, 16);
}

function mergeWithDefaults(parsed: Partial<SiteData>): SiteData {
  return {
    ...siteConfig,
    ...parsed,
    launch: {
      ...siteConfig.launch,
      ...(parsed.launch || {}),
    },
  };
}

export async function getCmsData(): Promise<SiteData> {
  const mongoUri = resolveMongoUri();

  // 1. Try MongoDB if MONGODB_URI is configured
  if (mongoUri) {
    try {
      const client = await getMongoClient(mongoUri);
      const db = client.db(resolveMongoDbName(mongoUri));
      const doc = await db
        .collection<{ _id: string; payload: Partial<SiteData> }>(
          MONGO_COLLECTION
        )
        .findOne({ _id: KV_KEY });
      if (doc?.payload) {
        return mergeWithDefaults(doc.payload);
      }
    } catch (err) {
      console.error("MongoDB read error, falling back:", err);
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

  return siteConfig as SiteData;
}

export async function saveCmsData(
  data: SiteData
): Promise<{ storage: StorageMode }> {
  const mongoUri = resolveMongoUri();

  // 1. Save to MongoDB if MONGODB_URI is configured
  if (mongoUri) {
    const client = await getMongoClient(mongoUri);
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
    return { storage: "mongodb" };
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
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`KV save failed (${res.status}): ${text}`);
    }
    return { storage: "kv" };
  }

  // If running on Vercel Serverless without MongoDB or KV connected, filesystem is read-only
  if (process.env.VERCEL) {
    throw new Error(
      "Database not connected yet: Add MONGODB_URI in Vercel Dashboard → Settings → Environment Variables, then Redeploy."
    );
  }

  // 3. Save to local JSON file (local dev / Node server)
  await fs.mkdir(path.dirname(LOCAL_FILE), { recursive: true });
  await fs.writeFile(LOCAL_FILE, JSON.stringify(data, null, 2), "utf8");
  return { storage: "local" };
}
