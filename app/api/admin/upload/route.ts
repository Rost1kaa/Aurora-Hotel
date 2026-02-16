import { NextRequest, NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth/session";
import { requireTrustedOrigin } from "@/lib/security/request-origin";

const MAX_FILE_SIZE_BYTES = 8 * 1024 * 1024;
const CLOUDINARY_FOLDER = "hotel-aurora/rooms";

export const runtime = "nodejs";

async function isAdminRequest(request: NextRequest): Promise<boolean> {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    return false;
  }

  const session = await verifySessionToken(token);
  return Boolean(session);
}

type CloudinaryUploadResult = {
  ok: boolean;
  status: number;
  errorMessage?: string;
  secureUrl?: string;
  publicId?: string | null;
};

async function uploadToCloudinary(cloudName: string, formData: FormData): Promise<CloudinaryUploadResult> {
  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: "POST",
    body: formData,
  });

  const payload = (await response.json().catch(() => null)) as
    | { secure_url?: string; public_id?: string; error?: { message?: string } }
    | null;

  if (!response.ok || !payload?.secure_url) {
    return {
      ok: false,
      status: response.status,
      errorMessage: payload?.error?.message ?? "Cloudinary upload failed.",
    };
  }

  return {
    ok: true,
    status: response.status,
    secureUrl: payload.secure_url,
    publicId: payload.public_id ?? null,
  };
}

function isMissingCreatePermissionError(message: string) {
  const normalized = message.toLowerCase();
  return (
    normalized.includes("missing permissions") ||
    normalized.includes("actions=[\"create\"]") ||
    normalized.includes("request forbidden")
  );
}

export async function POST(request: NextRequest) {
  const originGuard = requireTrustedOrigin(request);

  if (originGuard) {
    return originGuard;
  }

  if (!(await isAdminRequest(request))) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET?.trim();

  if (!cloudName) {
    return NextResponse.json(
      { error: "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME." },
      { status: 500 },
    );
  }

  let formData: FormData;

  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data." }, { status: 400 });
  }

  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Image file is required." }, { status: 400 });
  }

  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ error: "Only image uploads are allowed." }, { status: 400 });
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return NextResponse.json({ error: "Image must be 8MB or smaller." }, { status: 400 });
  }

  if (apiKey && apiSecret) {
    const signedFormData = new FormData();
    signedFormData.append("file", file);
    signedFormData.append("folder", CLOUDINARY_FOLDER);

    const timestamp = String(Math.floor(Date.now() / 1000));
    const paramsToSign: Record<string, string> = {
      folder: CLOUDINARY_FOLDER,
      timestamp,
    };

    if (uploadPreset) {
      paramsToSign.upload_preset = uploadPreset;
      signedFormData.append("upload_preset", uploadPreset);
    }

    const signatureBase = Object.keys(paramsToSign)
      .sort()
      .map((key) => `${key}=${paramsToSign[key]}`)
      .join("&");
    const signaturePayload = `${signatureBase}${apiSecret}`;
    const signature = createHash("sha1").update(signaturePayload).digest("hex");

    signedFormData.append("api_key", apiKey);
    signedFormData.append("timestamp", timestamp);
    signedFormData.append("signature", signature);

    try {
      const signedResult = await uploadToCloudinary(cloudName, signedFormData);

      if (signedResult.ok) {
        return NextResponse.json({
          url: signedResult.secureUrl,
          publicId: signedResult.publicId ?? null,
        });
      }

      const signedError = signedResult.errorMessage ?? "Cloudinary upload failed.";

      if (
        uploadPreset &&
        signedResult.status === 403 &&
        isMissingCreatePermissionError(signedError)
      ) {
        const unsignedFormData = new FormData();
        unsignedFormData.append("file", file);
        unsignedFormData.append("folder", CLOUDINARY_FOLDER);
        unsignedFormData.append("upload_preset", uploadPreset);

        const unsignedResult = await uploadToCloudinary(cloudName, unsignedFormData);

        if (unsignedResult.ok) {
          return NextResponse.json({
            url: unsignedResult.secureUrl,
            publicId: unsignedResult.publicId ?? null,
            mode: "unsigned-fallback",
          });
        }

        const unsignedError = unsignedResult.errorMessage ?? "Cloudinary unsigned upload failed.";
        return NextResponse.json(
          {
            error:
              `Signed upload failed: ${signedError} (status: ${signedResult.status}). ` +
              `Unsigned fallback failed: ${unsignedError} (status: ${unsignedResult.status}).`,
          },
          {
            status:
              unsignedResult.status >= 400 && unsignedResult.status < 600
                ? unsignedResult.status
                : 502,
          },
        );
      }

      return NextResponse.json(
        { error: `${signedError} (Cloudinary status: ${signedResult.status})` },
        {
          status:
            signedResult.status >= 400 && signedResult.status < 600
              ? signedResult.status
              : 502,
        },
      );
    } catch {
      return NextResponse.json({ error: "Failed to upload image." }, { status: 500 });
    }
  } else if (uploadPreset) {
    const unsignedFormData = new FormData();
    unsignedFormData.append("file", file);
    unsignedFormData.append("folder", CLOUDINARY_FOLDER);
    unsignedFormData.append("upload_preset", uploadPreset);

    try {
      const unsignedResult = await uploadToCloudinary(cloudName, unsignedFormData);

      if (!unsignedResult.ok) {
        const cloudinaryMessage = unsignedResult.errorMessage ?? "Cloudinary upload failed.";
        return NextResponse.json(
          { error: `${cloudinaryMessage} (Cloudinary status: ${unsignedResult.status})` },
          {
            status:
              unsignedResult.status >= 400 && unsignedResult.status < 600
                ? unsignedResult.status
                : 502,
          },
        );
      }

      return NextResponse.json({
        url: unsignedResult.secureUrl,
        publicId: unsignedResult.publicId ?? null,
      });
    } catch {
      return NextResponse.json({ error: "Failed to upload image." }, { status: 500 });
    }
  } else {
    return NextResponse.json(
      {
        error:
          "Cloudinary upload is not configured. Set CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET (recommended), or CLOUDINARY_UPLOAD_PRESET.",
      },
      { status: 500 },
    );
  }
}
