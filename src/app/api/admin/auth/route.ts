import { NextRequest, NextResponse } from "next/server";
import {
  createSessionToken,
  isAdminAuthenticated,
  SESSION_COOKIE_NAME,
  verifyPin,
} from "@/lib/adminAuth";
import {
  getStorageMode,
  isKvConfigured,
  isVercelWithoutCloudDb,
  NO_STORE_HEADERS,
} from "@/lib/cmsStore";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

function isHttpsRequest(req: NextRequest): boolean {
  const forwardedProto = req.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim();
  if (forwardedProto) return forwardedProto === "https";
  return req.nextUrl.protocol === "https:";
}

function setSessionCookie(req: NextRequest, res: NextResponse, token: string) {
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttpsRequest(req),
    path: "/",
  });
}

export async function GET() {
  const authenticated = isAdminAuthenticated();
  const res = NextResponse.json(
    {
      authenticated,
      kvConfigured: isKvConfigured(),
      storageMode: getStorageMode(),
      missingCloudDb: isVercelWithoutCloudDb(),
    },
    { headers: NO_STORE_HEADERS }
  );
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
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    const token = createSessionToken();
    const res = NextResponse.json(
      {
        authenticated: true,
        kvConfigured: isKvConfigured(),
        storageMode: getStorageMode(),
        missingCloudDb: isVercelWithoutCloudDb(),
      },
      { headers: NO_STORE_HEADERS }
    );
    setSessionCookie(req, res, token);
    return res;
  } catch {
    return NextResponse.json(
      { error: "Invalid request" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }
}

/** Sliding heartbeat to extend the 10-minute inactivity window while actively using /admin */
export async function PATCH(req: NextRequest) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json(
      { authenticated: false },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }
  const token = createSessionToken();
  const res = NextResponse.json(
    { authenticated: true },
    { headers: NO_STORE_HEADERS }
  );
  setSessionCookie(req, res, token);
  return res;
}

export async function DELETE() {
  const res = NextResponse.json(
    { authenticated: false },
    { headers: NO_STORE_HEADERS }
  );
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    path: "/",
    maxAge: 0,
  });
  res.cookies.set("methum_admin_preview", "", {
    httpOnly: true,
    path: "/",
    maxAge: 0,
  });
  return res;
}
