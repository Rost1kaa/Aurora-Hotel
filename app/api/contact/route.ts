import { NextRequest, NextResponse } from "next/server";
import { sendFormspreeMessage } from "@/lib/integrations/formspree";
import { rateLimitMany } from "@/lib/security/rateLimit";
import { requireTrustedOrigin } from "@/lib/security/request-origin";
import { contactSchema } from "@/lib/validation/contact";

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
    { key: `contact:ip:${ip}:10m`, limit: 6, windowMs: 10 * 60_000 },
    { key: `contact:ip:${ip}:1d`, limit: 30, windowMs: 24 * 60 * 60_000 },
  ]);

  if (!ipLimits.allowed) {
    return NextResponse.json(
      { error: "Too many contact attempts. Please retry later." },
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

  const parsed = contactSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      {
        errors: parsed.error.flatten().fieldErrors,
      },
      { status: 422 },
    );
  }

  const normalizedEmail = parsed.data.email.trim().toLowerCase();
  const emailLimits = rateLimitMany([
    { key: `contact:email:${normalizedEmail}:1h`, limit: 3, windowMs: 60 * 60_000 },
    { key: `contact:email:${normalizedEmail}:1d`, limit: 8, windowMs: 24 * 60 * 60_000 },
  ]);

  if (!emailLimits.allowed) {
    return NextResponse.json(
      { error: "Contact limit reached for this email. Please retry later." },
      {
        status: 429,
        headers: {
          "Retry-After": String(emailLimits.blocked?.retryAfter ?? 60),
        },
      },
    );
  }

  const forwarded = await sendFormspreeMessage(
    {
      name: parsed.data.fullName,
      email: parsed.data.email,
      subject: parsed.data.subject ?? "",
      message: parsed.data.message,
    },
    { attempts: 2 },
  );

  if (!forwarded.ok) {
    const statusCode = forwarded.status === 500 ? 500 : 502;

    return NextResponse.json(
      {
        error: "Formspree request failed.",
        status: forwarded.status,
        detail: forwarded.detail,
      },
      { status: statusCode },
    );
  }

  return NextResponse.json(
    {
      success: true,
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
