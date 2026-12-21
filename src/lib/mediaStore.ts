import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { Binary } from "mongodb";
import {
  getMongoClient,
  resolveMongoDbName,
  resolveMongoUri,
} from "@/lib/cmsStore";

const MEDIA_COLLECTION = "site_media";
const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");
const DEFAULT_GITHUB_REPO = "kavindurishan/Methum-Construction";
const DEFAULT_GITHUB_BRANCH = "main";

const EXT_MAP: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

const MIME_BY_EXT: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
};

export interface SavedMediaResult {
  id: string;
  url: string;
  storage: "mongodb" | "github" | "local";
}

function parseImageDataUrl(dataUrl: string): {
  contentType: string;
  ext: string;
  buffer: Buffer;
} {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) {
    throw new Error("Invalid image data URL.");
  }
  const contentType = match[1].toLowerCase();
  const ext = EXT_MAP[contentType] || "jpg";
  const buffer = Buffer.from(match[2], "base64");
  if (buffer.length === 0) {
    throw new Error("Empty image data.");
  }
  if (buffer.length > 3.5 * 1024 * 1024) {
    throw new Error("Single image exceeds 3.5 MB limit.");
  }
  return { contentType, ext, buffer };
}

async function uploadMediaToGitHub(
  id: string,
  ext: string,
  buffer: Buffer
): Promise<string> {
  const token =
    process.env.GITHUB_TOKEN?.trim() || process.env.GH_TOKEN?.trim() || "";
  if (!token) {
    throw new Error("GITHUB_TOKEN is not configured.");
  }
  const repo = process.env.GITHUB_REPO?.trim() || DEFAULT_GITHUB_REPO;
  const branch = process.env.GITHUB_BRANCH?.trim() || DEFAULT_GITHUB_BRANCH;
  const filePath = `public/uploads/${id}.${ext}`;
  const apiUrl = `https://api.github.com/repos/${repo}/contents/${filePath}`;

  const res = await fetch(apiUrl, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "methum-constructions-cms",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message: `cms: upload image ${id}.${ext}`,
      content: buffer.toString("base64"),
      branch,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`GitHub image upload failed (${res.status}): ${text}`);
  }

  return `https://raw.githubusercontent.com/${repo}/${branch}/${filePath}`;
}

export async function saveMediaDataUrl(
  dataUrl: string
): Promise<SavedMediaResult> {
  const { contentType, ext, buffer } = parseImageDataUrl(dataUrl);
  const id = `img_${Date.now()}_${crypto.randomBytes(4).toString("hex")}`;

  // 1. Store in MongoDB if configured (works on both Vercel and local)
  const mongoUri = resolveMongoUri();
  if (mongoUri) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const client = await getMongoClient(mongoUri, attempt > 0);
        const db = client.db(resolveMongoDbName(mongoUri));
        await db.collection(MEDIA_COLLECTION).insertOne({
          _id: id as any,
          contentType,
          data: new Binary(buffer),
          size: buffer.length,
          createdAt: new Date(),
        });
        return { id, url: `/api/media/${id}`, storage: "mongodb" };
      } catch (err) {
        global._methumMongoClientPromise = undefined;
        if (attempt === 1) throw err;
      }
    }
  }

  // 2. On Vercel without MongoDB, upload to GitHub public/uploads if token exists
  if (process.env.VERCEL) {
    const rawUrl = await uploadMediaToGitHub(id, ext, buffer);
    return { id, url: rawUrl, storage: "github" };
  }

  // 3. Local filesystem fallback
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  const fileName = `${id}.${ext}`;
  await fs.writeFile(path.join(UPLOADS_DIR, fileName), buffer);
  return { id, url: `/uploads/${fileName}`, storage: "local" };
}

export async function getMediaById(
  id: string
): Promise<{ contentType: string; buffer: Buffer } | null> {
  if (!/^[a-zA-Z0-9_-]{4,80}$/.test(id)) {
    return null;
  }

  // 1. Check MongoDB
  const mongoUri = resolveMongoUri();
  if (mongoUri) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const client = await getMongoClient(mongoUri, attempt > 0);
        const db = client.db(resolveMongoDbName(mongoUri));
        const doc = await db.collection(MEDIA_COLLECTION).findOne({
          _id: id as any,
        });
        if (doc?.data) {
          const raw = doc.data;
          const buffer = Buffer.isBuffer(raw)
            ? raw
            : raw instanceof Binary
            ? Buffer.from(raw.buffer)
            : Buffer.from(raw.buffer || raw);
          return {
            contentType:
              typeof doc.contentType === "string"
                ? doc.contentType
                : "image/jpeg",
            buffer,
          };
        }
        break;
      } catch (err) {
        global._methumMongoClientPromise = undefined;
        if (attempt === 1) {
          console.error("MongoDB media read error:", err);
        }
      }
    }
  }

  // 2. Check local public/uploads
  try {
    const files = await fs.readdir(UPLOADS_DIR);
    const match = files.find((f) => f.startsWith(`${id}.`));
    if (match) {
      const ext = path.extname(match).toLowerCase();
      const buffer = await fs.readFile(path.join(UPLOADS_DIR, match));
      return {
        contentType: MIME_BY_EXT[ext] || "image/jpeg",
        buffer,
      };
    }
  } catch {
    // Directory may not exist
  }

  return null;
}
