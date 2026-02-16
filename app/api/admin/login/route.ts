import { NextRequest, NextResponse } from "next/server";
import { verifyAdminCredentials } from "@/lib/auth/admin";
import { rateLimitMany } from "@/lib/security/rateLimit";
import { requireTrustedOrigin } from "@/lib/security/request-origin";
import {
  createSessionToken,
  getSessionCookieConfig,
  SESSION_COOKIE_NAME,
} from "@/lib/auth/session";
import { adminLoginSchema } from "@/lib/validation/admin";

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");

  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }

  return request.headers.get("x-real-ip") ?? "127.0.0.1";
}

export async function POST(request: NextRequest) {
  const originGuard = requireTrustedOrigin(request);

  if (originGuard) {
    return originGuard;
  }

  const ip = getClientIp(request);
  const ipLimits = rateLimitMany([
    { key: `admin-login:ip:${ip}:15m`, limit: 6, windowMs: 15 * 60_000 },
    { key: `admin-login:ip:${ip}:1d`, limit: 40, windowMs: 24 * 60 * 60_000 },
  ]);

  if (!ipLimits.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please retry later." },
      {
        status: 429,
        headers: {
          "Retry-After": String(ipLimits.blocked?.retryAfter ?? 60),
        },
      },
    );
  }

  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = adminLoginSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid login payload." }, { status: 400 });
  }

  const usernameKey = parsed.data.username.trim().toLowerCase();
  const usernameLimits = rateLimitMany([
    { key: `admin-login:user:${usernameKey}:15m`, limit: 6, windowMs: 15 * 60_000 },
    { key: `admin-login:user:${usernameKey}:1d`, limit: 40, windowMs: 24 * 60 * 60_000 },
  ]);

  if (!usernameLimits.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please retry later." },
      {
        status: 429,
        headers: {
          "Retry-After": String(usernameLimits.blocked?.retryAfter ?? 60),
        },
      },
    );
  }

  const isValid = await verifyAdminCredentials(parsed.data.username, parsed.data.password);

  if (!isValid) {
    return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
  }

  const token = await createSessionToken(parsed.data.username);
  const response = NextResponse.json({ success: true });

  response.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieConfig());

  return response;
}

