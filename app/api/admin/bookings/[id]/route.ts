import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth/session";
import {
  deleteBookingData,
  isBookingStorageUnavailableError,
  updateBookingData,
} from "@/lib/data/bookings-repository";
import { requireTrustedOrigin } from "@/lib/security/request-origin";
import { adminBookingUpdateSchema } from "@/lib/validation/admin-booking";

type RouteContext = {
  params: Promise<{ id: string }>;
};

async function isAdminRequest(request: NextRequest): Promise<boolean> {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    return false;
  }

  const session = await verifySessionToken(token);
  return Boolean(session);
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const originGuard = requireTrustedOrigin(request);

  if (originGuard) {
    return originGuard;
  }

  if (!(await isAdminRequest(request))) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await context.params;

  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = adminBookingUpdateSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid booking update payload.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 422 },
    );
  }

  try {
    const booking = await updateBookingData(id, parsed.data);

    if (!booking) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    return NextResponse.json({ booking });
  } catch (error) {
    if (isBookingStorageUnavailableError(error)) {
      return NextResponse.json({ error: "Persistent storage is not configured. Set DATABASE_URL." }, { status: 503 });
    }

    return NextResponse.json({ error: "Failed to update booking." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const originGuard = requireTrustedOrigin(request);

  if (originGuard) {
    return originGuard;
  }

  if (!(await isAdminRequest(request))) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await context.params;

  try {
    const deleted = await deleteBookingData(id);

    if (!deleted) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    if (isBookingStorageUnavailableError(error)) {
      return NextResponse.json({ error: "Persistent storage is not configured. Set DATABASE_URL." }, { status: 503 });
    }

    return NextResponse.json({ error: "Failed to delete booking." }, { status: 500 });
  }
}
