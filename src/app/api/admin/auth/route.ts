import { NextRequest, NextResponse } from "next/server";
import {
  createSessionToken,
  isAdminAuthenticated,
  SESSION_COOKIE_NAME,
  verifyPin,
} from "@/lib/adminAuth";
import { getStorageMode, isKvConfigured } from "@/lib/cmsStore";

function setSessionCookie(res: NextResponse, token: string) {
  // Session-only cookie (no maxAge/expires) so it clears when the browser closes
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
}

export async function GET() {
  const authenticated = isAdminAuthenticated();
  const res = NextResponse.json({
    authenticated,
    kvConfigured: isKvConfigured(),
    storageMode: getStorageMode(),
  });
  if (!authenticated) {
    res.cookies.set(SESSION_COOKIE_NAME, "", {
      httpOnly: true,
      path: "/",
      maxAge: 0,
    });
  }
  return res;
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
    setSessionCookie(res, token);
    return res;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

/** Sliding heartbeat to extend the 10-minute inactivity window while actively using /admin */
export async function PATCH() {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  const token = createSessionToken();
  const res = NextResponse.json({ authenticated: true });
  setSessionCookie(res, token);
  return res;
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
