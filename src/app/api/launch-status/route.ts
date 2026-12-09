import { NextResponse } from "next/server";
import { getCmsData } from "@/lib/cmsStore";
import { isComingSoonActive } from "@/lib/launchMode";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await getCmsData();
  const locked = isComingSoonActive(
    data.launch,
    process.env.COMING_SOON === "true"
  );
  return NextResponse.json(
    { locked },
    { headers: { "Cache-Control": "no-store" } }
  );
}
