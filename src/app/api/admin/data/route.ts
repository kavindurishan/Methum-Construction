import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import {
  getCmsData,
  getStorageMode,
  isKvConfigured,
  saveCmsData,
  SiteData,
} from "@/lib/cmsStore";

export async function GET() {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const data = await getCmsData();
  return NextResponse.json({
    data,
    kvConfigured: isKvConfigured(),
    storageMode: getStorageMode(),
  });
}

export async function PUT(req: NextRequest) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as SiteData;
    if (!body || !Array.isArray(body.projects) || !Array.isArray(body.machinery)) {
      return NextResponse.json(
        { error: "Invalid site data payload" },
        { status: 400 }
      );
    }

    const result = await saveCmsData(body);
    revalidatePath("/");
    revalidatePath("/contact");

    return NextResponse.json({ ok: true, storage: result.storage });
  } catch (err: any) {
    console.error("Failed to save CMS data:", err);
    return NextResponse.json(
      {
        error:
          err?.message ||
          "Failed to save changes. On Vercel, make sure Upstash/Vercel KV is connected.",
      },
      { status: 500 }
    );
  }
}
