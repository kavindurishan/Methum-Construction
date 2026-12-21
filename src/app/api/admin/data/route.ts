import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import {
  getCmsData,
  getCmsVersion,
  getStorageMode,
  isKvConfigured,
  isVercelWithoutCloudDb,
  NO_STORE_HEADERS,
  saveCmsData,
  SiteData,
} from "@/lib/cmsStore";
import { isComingSoonActive } from "@/lib/launchMode";
import { syncCmsDataToGitHub } from "@/lib/gitSync";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";
export const maxDuration = 60;

export async function GET() {
  if (!isAdminAuthenticated()) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const data = await getCmsData();
  const locked = isComingSoonActive(
    data.launch,
    process.env.COMING_SOON === "true"
  );

  return NextResponse.json(
    {
      data,
      version: getCmsVersion(data),
      locked,
      envForceComingSoon: process.env.COMING_SOON === "true",
      kvConfigured: isKvConfigured(),
      storageMode: getStorageMode(),
      missingCloudDb: isVercelWithoutCloudDb(),
    },
    { headers: NO_STORE_HEADERS }
  );
}

export async function PUT(req: NextRequest) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json(
      { error: "Session expired. Please enter your Admin PIN again." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const body = (await req.json()) as SiteData;
    if (
      !body ||
      !Array.isArray(body.projects) ||
      !Array.isArray(body.machinery)
    ) {
      return NextResponse.json(
        { error: "Invalid site data payload" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const result = await saveCmsData(body);
    const commitMessage = req.headers.get("x-cms-commit-message");
    const gitSync = await syncCmsDataToGitHub(result.data, commitMessage);
    const version = getCmsVersion(result.data);
    const locked = isComingSoonActive(
      result.data.launch,
      process.env.COMING_SOON === "true"
    );

    revalidatePath("/", "layout");
    revalidatePath("/");
    revalidatePath("/contact");

    const res = NextResponse.json(
      {
        ok: true,
        storage: result.storage,
        gitSync,
        data: result.data,
        version,
        locked,
      },
      { headers: NO_STORE_HEADERS }
    );

    // Clear admin preview bypass cookie when locking the site so the admin
    // immediately sees the actual public "Launching Soon" screen on the domain.
    if (locked) {
      res.cookies.set("methum_admin_preview", "", {
        path: "/",
        httpOnly: true,
        maxAge: 0,
      });
    }

    return res;
  } catch (err: any) {
    console.error("Failed to save CMS data:", err);
    return NextResponse.json(
      {
        error:
          err?.message ||
          "Failed to save changes. On Vercel, ensure MONGODB_URI is configured in Environment Variables.",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
