import { NextRequest, NextResponse } from "next/server";
import { requireTrustedOrigin } from "@/lib/security/request-origin";
import { SESSION_COOKIE_NAME } from "@/lib/auth/session";

export async function POST(request: NextRequest) {
  const originGuard = requireTrustedOrigin(request);

  if (originGuard) {
    return originGuard;
  }

  const response = NextResponse.json({ success: true });

  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  return response;
}

