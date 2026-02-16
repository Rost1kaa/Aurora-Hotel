import { NextRequest, NextResponse } from "next/server";
import { deleteRoomData, isRoomStorageUnavailableError, updateRoomData } from "@/lib/data/repository";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth/session";
import { requireTrustedOrigin } from "@/lib/security/request-origin";
import { adminRoomUpdateSchema } from "@/lib/validation/room-admin";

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

function isConflictError(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return false;
  }

  const code = "code" in error ? (error as { code?: string }).code : undefined;
  if (code === "P2002") {
    return true;
  }

  const message = error instanceof Error ? error.message : "";
  return message.toLowerCase().includes("slug") && message.toLowerCase().includes("exist");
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

  const parsed = adminRoomUpdateSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid room payload.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 422 },
    );
  }

  try {
    const room = await updateRoomData(id, parsed.data);

    if (!room) {
      return NextResponse.json({ error: "Room not found." }, { status: 404 });
    }

    return NextResponse.json({ room });
  } catch (error) {
    if (isRoomStorageUnavailableError(error)) {
      return NextResponse.json({ error: "Persistent storage is not configured. Set DATABASE_URL." }, { status: 503 });
    }

    if (isConflictError(error)) {
      return NextResponse.json({ error: "Room slug already exists." }, { status: 409 });
    }

    return NextResponse.json({ error: "Failed to update room." }, { status: 500 });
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
    const deleted = await deleteRoomData(id);

    if (!deleted) {
      return NextResponse.json({ error: "Room not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    if (isRoomStorageUnavailableError(error)) {
      return NextResponse.json({ error: "Persistent storage is not configured. Set DATABASE_URL." }, { status: 503 });
    }

    return NextResponse.json({ error: "Failed to delete room." }, { status: 500 });
  }
}
