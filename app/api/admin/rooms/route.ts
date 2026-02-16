import { NextRequest, NextResponse } from "next/server";
import { createRoomData, getRooms, isRoomStorageUnavailableError } from "@/lib/data/repository";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth/session";
import { requireTrustedOrigin } from "@/lib/security/request-origin";
import { adminRoomCreateSchema } from "@/lib/validation/room-admin";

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

export async function GET(request: NextRequest) {
  if (!(await isAdminRequest(request))) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const rooms = await getRooms();
  return NextResponse.json({ rooms });
}

export async function POST(request: NextRequest) {
  const originGuard = requireTrustedOrigin(request);

  if (originGuard) {
    return originGuard;
  }

  if (!(await isAdminRequest(request))) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = adminRoomCreateSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid room payload.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 422 },
    );
  }

  try {
    const room = await createRoomData(parsed.data);
    return NextResponse.json({ room }, { status: 201 });
  } catch (error) {
    if (isRoomStorageUnavailableError(error)) {
      return NextResponse.json({ error: "Persistent storage is not configured. Set DATABASE_URL." }, { status: 503 });
    }

    if (isConflictError(error)) {
      return NextResponse.json({ error: "Room slug already exists." }, { status: 409 });
    }

    return NextResponse.json({ error: "Failed to create room." }, { status: 500 });
  }
}
