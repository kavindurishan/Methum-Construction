import { NextResponse } from "next/server";
import { getCmsData, getCmsVersion } from "@/lib/cmsStore";
import { isComingSoonActive } from "@/lib/launchMode";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await getCmsData();
  const locked = isComingSoonActive(
    data.launch,
    process.env.COMING_SOON === "true"
  );
  const version = getCmsVersion(data);
  return NextResponse.json(
    { locked, version },
    { headers: { "Cache-Control": "no-store" } }
  );
}
