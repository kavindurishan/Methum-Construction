import { NextRequest, NextResponse } from "next/server";
import {
  createSessionToken,
  isAdminAuthenticated,
  SESSION_COOKIE_NAME,
  verifyPin,
} from "@/lib/adminAuth";
import { getStorageMode, isKvConfigured } from "@/lib/cmsStore";

export async function GET() {
  return NextResponse.json({
    authenticated: isAdminAuthenticated(),
    kvConfigured: isKvConfigured(),
    storageMode: getStorageMode(),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const pin = typeof body?.pin === "string" ? body.pin : "";

    if (!verifyPin(pin)) {
      return NextResponse.json(
        { error: "Invalid PIN. Please try again." },
        { status: 401 }
      );
    }

    const token = createSessionToken();
    const res = NextResponse.json({ authenticated: true });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    path: "/",
    maxAge: 0,
  });
  return res;
}
