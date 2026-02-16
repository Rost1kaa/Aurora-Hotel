import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { createBookingData, isBookingStorageUnavailableError } from "@/lib/data/bookings-repository";
import { getRoomBySlug } from "@/lib/data/repository";
import { sendFormspreeMessage } from "@/lib/integrations/formspree";
import { getLocalizedText } from "@/lib/i18n/room-content";
import { isLocale, LOCALE_COOKIE_NAME } from "@/lib/i18n/shared";
import { rateLimitMany } from "@/lib/security/rateLimit";
import { requireTrustedOrigin } from "@/lib/security/request-origin";
import { bookingSchema } from "@/lib/validation/booking";

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");

  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }

  return request.headers.get("x-real-ip") ?? "127.0.0.1";
}

function generateReferenceId() {
  return `BK-${randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function POST(request: NextRequest) {
  const originGuard = requireTrustedOrigin(request);

  if (originGuard) {
    return originGuard;
  }

  const requestLocaleValue = request.cookies.get(LOCALE_COOKIE_NAME)?.value;
  const requestLocale = isLocale(requestLocaleValue) ? requestLocaleValue : "ka";
  const ip = getClientIp(request);
  const ipLimits = rateLimitMany([
    { key: `booking:ip:${ip}:10m`, limit: 5, windowMs: 10 * 60_000 },
    { key: `booking:ip:${ip}:1d`, limit: 25, windowMs: 24 * 60 * 60_000 },
  ]);

  if (!ipLimits.allowed) {
    return NextResponse.json(
      { error: "Too many booking attempts. Please retry shortly." },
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

  const parsed = bookingSchema.safeParse(payload);

  if (!parsed.success) {
    const flattened = parsed.error.flatten();

    return NextResponse.json(
      {
        error: "Booking validation failed.",
        fieldErrors: flattened.fieldErrors,
        formErrors: flattened.formErrors,
      },
      { status: 400 },
    );
  }

  const normalizedEmail = parsed.data.email.trim().toLowerCase();
  const emailLimits = rateLimitMany([
    { key: `booking:email:${normalizedEmail}:6h`, limit: 3, windowMs: 6 * 60 * 60_000 },
    { key: `booking:email:${normalizedEmail}:1d`, limit: 8, windowMs: 24 * 60 * 60_000 },
  ]);

  if (!emailLimits.allowed) {
    return NextResponse.json(
      { error: "Booking limit reached for this email. Please retry later." },
      {
        status: 429,
        headers: {
          "Retry-After": String(emailLimits.blocked?.retryAfter ?? 60),
        },
      },
    );
  }

  const room = await getRoomBySlug(parsed.data.roomSlug);

  if (!room) {
    return NextResponse.json(
      {
        error: "Booking validation failed.",
        fieldErrors: {
          roomSlug: ["Selected room is not available."],
        },
        formErrors: [],
      },
      { status: 400 },
    );
  }

  const referenceId = generateReferenceId();

  try {
    const booking = await createBookingData({
      id: referenceId,
      roomSlug: parsed.data.roomSlug,
      fullName: parsed.data.fullName,
      email: parsed.data.email,
      phone: parsed.data.phone,
      checkIn: parsed.data.checkIn,
      checkOut: parsed.data.checkOut,
      guests: parsed.data.guests,
      notes: parsed.data.notes || undefined,
      contacted: false,
      createdAt: new Date().toISOString(),
      status: "pending",
    });

    const messageLines = [
      `Booking Ref: ${booking.id}`,
      `Room: ${getLocalizedText(room.name, requestLocale)}`,
      `Guest: ${booking.fullName}`,
      `Email: ${booking.email}`,
      `Phone: ${booking.phone}`,
      `Check-in: ${booking.checkIn}`,
      `Check-out: ${booking.checkOut}`,
      `Guests: ${booking.guests}`,
      booking.notes ? `Notes: ${booking.notes}` : "Notes: -",
    ];

    const notificationResult = await sendFormspreeMessage(
      {
        name: booking.fullName,
        email: booking.email,
        subject: `Booking Request ${booking.id}`,
        message: messageLines.join("\n"),
      },
      { attempts: 2 },
    );

    if (!notificationResult.ok) {
      console.error("Booking notification send failed:", notificationResult.status, notificationResult.detail);
    }

    return NextResponse.json(
      {
        success: true,
        referenceId: booking.id,
        notificationSent: notificationResult.ok,
      },
      {
        status: 201,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    if (isBookingStorageUnavailableError(error)) {
      return NextResponse.json(
        {
          error: "Booking is temporarily unavailable. Persistent storage is not configured.",
        },
        { status: 503 },
      );
    }

    return NextResponse.json(
      {
        error: "Unable to process booking right now. Please try again shortly.",
      },
      { status: 500 },
    );
  }
}

