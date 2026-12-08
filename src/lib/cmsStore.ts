import fs from "node:fs/promises";
import path from "node:path";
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

const KV_URL =
  process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const KV_TOKEN =
  process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const KV_KEY = "methum_site_data_v1";

const LOCAL_FILE = path.join(process.cwd(), "data", "cms-data.json");

export function isKvConfigured() {
  return Boolean(KV_URL && KV_TOKEN);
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
  // 1. Try Vercel KV / Upstash Redis if configured
  if (KV_URL && KV_TOKEN) {
    try {
      const res = await fetch(`${KV_URL}/get/${KV_KEY}`, {
        headers: { Authorization: `Bearer ${KV_TOKEN}` },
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

  // 2. Try local JSON file (for local development / self-hosted Node)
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
): Promise<{ storage: "kv" | "local" }> {
  // 1. Save to Vercel KV / Upstash Redis if configured
  if (KV_URL && KV_TOKEN) {
    const res = await fetch(`${KV_URL}/set/${KV_KEY}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${KV_TOKEN}`,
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

  // 2. Save to local JSON file (local dev / Node server)
  await fs.mkdir(path.dirname(LOCAL_FILE), { recursive: true });
  await fs.writeFile(LOCAL_FILE, JSON.stringify(data, null, 2), "utf8");
  return { storage: "local" };
}
