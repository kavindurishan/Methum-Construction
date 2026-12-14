import { NextResponse } from "next/server";
import {
  getCmsData,
  getCmsVersion,
  getStorageMode,
  isVercelWithoutCloudDb,
  NO_STORE_HEADERS,
} from "@/lib/cmsStore";
import { isComingSoonActive } from "@/lib/launchMode";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

export async function GET() {
  const data = await getCmsData();
  const locked = isComingSoonActive(
    data.launch,
    process.env.COMING_SOON === "true"
  );
  const version = getCmsVersion(data);
  return NextResponse.json(
    {
      locked,
      version,
      storageMode: getStorageMode(),
      missingCloudDb: isVercelWithoutCloudDb(),
      serverTime: Date.now(),
    },
    { headers: NO_STORE_HEADERS }
  );
}
