const encoder = new TextEncoder();

export const SESSION_COOKIE_NAME = "aurora_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8;

type SessionPayload = {
  username: string;
  role: "admin";
  exp: number;
};

function getSecret() {
  return process.env.AUTH_SECRET ?? "dev-only-change-me";
}

function toBase64Url(value: string) {
  const base64 =
    typeof Buffer !== "undefined"
      ? Buffer.from(value, "utf-8").toString("base64")
      : btoa(value);

  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(value: string) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4 || 4)) % 4);

  return typeof Buffer !== "undefined"
    ? Buffer.from(padded, "base64").toString("utf-8")
    : atob(padded);
}

function bytesToBase64Url(bytes: Uint8Array) {
  let binary = "";

  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });

  const base64 =
    typeof Buffer !== "undefined"
      ? Buffer.from(binary, "binary").toString("base64")
      : btoa(binary);

  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function sign(value: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(getSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );

  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(value));
  return bytesToBase64Url(new Uint8Array(signature));
}

function safeEqual(left: string, right: string) {
  if (left.length !== right.length) {
    return false;
  }

  let mismatch = 0;

  for (let index = 0; index < left.length; index += 1) {
    mismatch |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }

  return mismatch === 0;
}

export async function createSessionToken(username: string) {
  const payload: SessionPayload = {
    username,
    role: "admin",
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };

  const payloadSegment = toBase64Url(JSON.stringify(payload));
  const signatureSegment = await sign(payloadSegment);

  return `${payloadSegment}.${signatureSegment}`;
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  const [payloadSegment, signatureSegment] = token.split(".");

  if (!payloadSegment || !signatureSegment) {
    return null;
  }

  const expectedSignature = await sign(payloadSegment);

  if (!safeEqual(signatureSegment, expectedSignature)) {
    return null;
  }

  try {
    const parsed = JSON.parse(fromBase64Url(payloadSegment)) as SessionPayload;

    if (parsed.exp < Math.floor(Date.now() / 1000) || parsed.role !== "admin") {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export function getSessionCookieConfig() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}

