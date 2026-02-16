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

function getPrismaErrorCode(error: unknown): string | null {
  if (!error || typeof error !== "object" || !("code" in error)) {
    return null;
  }

  const value = (error as { code?: unknown }).code;
  return typeof value === "string" ? value : null;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return String(error);
}

function isPoolerPreparedStatementError(message: string): boolean {
  const normalized = message.toLowerCase();
  return normalized.includes("prepared statement") && normalized.includes("already exists");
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
    const code = getPrismaErrorCode(error);
    const message = getErrorMessage(error);

    console.error("Failed to create room in admin API.", { code, message });

    if (isRoomStorageUnavailableError(error)) {
      return NextResponse.json({ error: "Persistent storage is not configured. Set DATABASE_URL." }, { status: 503 });
    }

    if (isConflictError(error)) {
      return NextResponse.json({ error: "Room slug already exists." }, { status: 409 });
    }

    if (code === "P1000") {
      return NextResponse.json({ error: "Database authentication failed. Check DATABASE_URL credentials." }, { status: 503 });
    }

    if (code === "P1001" || code === "P1002" || code === "P2024") {
      return NextResponse.json({ error: "Database is unreachable right now. Check host/port/pooler and try again." }, { status: 503 });
    }

    if (code === "P2021" || code === "P2022") {
      return NextResponse.json({ error: "Database schema is out of sync. Run migrations on production DB." }, { status: 500 });
    }

    if (isPoolerPreparedStatementError(message)) {
      return NextResponse.json(
        {
          error:
            "Pooler mode mismatch detected. Use Supabase pooler URL with '?pgbouncer=true&connection_limit=1&sslmode=require'.",
        },
        { status: 503 },
      );
    }

    return NextResponse.json({ error: "Failed to create room." }, { status: 500 });
  }
}
