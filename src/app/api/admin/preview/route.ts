import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

/** Admin-only: turns the "view full site" preview on/off (cookie based). */
export async function GET(req: NextRequest) {
  const off = req.nextUrl.searchParams.get("off") === "1";
  const res = NextResponse.redirect(new URL("/", req.url));

  if (!isAdminAuthenticated()) return res;

  if (off) {
    res.cookies.delete("methum_admin_preview");
  } else {
    res.cookies.set("methum_admin_preview", "1", {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
    });
  }
  return res;
}
