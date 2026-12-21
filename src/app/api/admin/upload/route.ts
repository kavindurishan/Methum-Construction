import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { NO_STORE_HEADERS } from "@/lib/cmsStore";
import { saveMediaDataUrl } from "@/lib/mediaStore";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json(
      { error: "Session expired. Please enter your Admin PIN again." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const body = (await req.json()) as { dataUrl?: string };
    if (!body?.dataUrl || typeof body.dataUrl !== "string") {
      return NextResponse.json(
        { error: "Missing image dataUrl." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const saved = await saveMediaDataUrl(body.dataUrl);
    return NextResponse.json(
      { ok: true, ...saved },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err: any) {
    console.error("Image upload error:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to upload image." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
