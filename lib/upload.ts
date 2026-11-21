import { ALLOWED_IMAGE_TYPES, MAX_UPLOAD_BYTES } from "@/lib/constants";

export type ImageCheck =
  | { ok: true; mimeType: (typeof ALLOWED_IMAGE_TYPES)[number]; extension: string }
  | { ok: false; message: string };

function startsWith(bytes: Uint8Array, signature: number[]) {
  return signature.every((byte, index) => bytes[index] === byte);
}

export function detectImageType(bytes: Uint8Array): string | null {
  if (bytes.length < 12) return null;
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return "image/jpeg";
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return "image/png";
  }
  if (
    startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }
  return null;
}

export function validateImageUpload(
  file: { size: number; type: string; arrayBuffer(): Promise<ArrayBuffer> },
  bytes: Uint8Array,
): ImageCheck {
  if (!file.size) return { ok: false, message: "The uploaded file is empty." };
  if (file.size > MAX_UPLOAD_BYTES) {
    return { ok: false, message: "Images must be 5 MB or smaller." };
  }
  if (!ALLOWED_IMAGE_TYPES.includes(file.type as never)) {
    return { ok: false, message: "Upload a JPEG, PNG or WebP image." };
  }
  const detected = detectImageType(bytes);
  if (!detected || detected !== file.type) {
    return {
      ok: false,
      message: "The file contents do not match a supported image format.",
    };
  }
  const extension =
    detected === "image/jpeg" ? "jpg" : detected === "image/png" ? "png" : "webp";
  return {
    ok: true,
    mimeType: detected as (typeof ALLOWED_IMAGE_TYPES)[number],
    extension,
  };
}

export function safeStorageName(originalName: string, fallbackExt: string) {
  const base = originalName
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return `${base || "image"}-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}.${fallbackExt}`;
}
