import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { NO_STORE_HEADERS } from "@/lib/cmsStore";

export const dynamic = "force-dynamic";
export const revalidate = 0;

/** Admin-only: turns the "view full site" preview on/off (cookie based). */
export async function GET(req: NextRequest) {
  const off = req.nextUrl.searchParams.get("off") === "1";

  if (off) {
    const res = NextResponse.json({ ok: true, preview: false }, { headers: NO_STORE_HEADERS });
    res.cookies.set("methum_admin_preview", "", {
      path: "/",
      httpOnly: true,
      maxAge: 0,
    });
    return res;
  }

  const res = NextResponse.redirect(new URL("/", req.url));
  if (!isAdminAuthenticated()) return res;

  res.cookies.set("methum_admin_preview", "1", {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
  });
  return res;
}
