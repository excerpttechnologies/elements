import { describe, expect, it } from "vitest";
import { detectImageType, safeStorageName, validateImageUpload } from "@/lib/upload";

function fileOf(bytes: number[], type: string) {
  const array = new Uint8Array(bytes);
  return {
    size: array.byteLength,
    type,
    arrayBuffer: async () => array.buffer,
  };
}

const jpeg = [0xff, 0xd8, 0xff, 0xe0, 0, 0x10, 0x4a, 0x46, 0x49, 0x46, 0, 1];
const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0];
const webp = [0x52, 0x49, 0x46, 0x46, 0x24, 0, 0, 0, 0x57, 0x45, 0x42, 0x50];

describe("image upload validation", () => {
  it("detects supported signatures", () => {
    expect(detectImageType(new Uint8Array(jpeg))).toBe("image/jpeg");
    expect(detectImageType(new Uint8Array(png))).toBe("image/png");
    expect(detectImageType(new Uint8Array(webp))).toBe("image/webp");
  });

  it("accepts a matching JPEG", () => {
    const result = validateImageUpload(fileOf(jpeg, "image/jpeg"), new Uint8Array(jpeg));
    expect(result).toEqual({
      ok: true,
      mimeType: "image/jpeg",
      extension: "jpg",
    });
  });

  it("rejects a declared MIME type that does not match the signature", () => {
    const result = validateImageUpload(fileOf(png, "image/jpeg"), new Uint8Array(png));
    expect(result.ok).toBe(false);
  });

  it("rejects unsupported types", () => {
    const result = validateImageUpload(
      fileOf([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], "image/gif"),
      new Uint8Array(12),
    );
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.message).toMatch(/JPEG, PNG or WebP/);
  });

  it("rejects files over the size limit before reading", () => {
    const result = validateImageUpload(
      { size: 6 * 1024 * 1024, type: "image/jpeg", arrayBuffer: async () => new ArrayBuffer(0) },
      new Uint8Array(jpeg),
    );
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.message).toMatch(/5 MB/);
  });

  it("builds a path-safe storage name", () => {
    const name = safeStorageName("../../Site Photo (1).JPG", "jpg");
    expect(name).toMatch(/^site-photo-1-\d+-[a-z0-9]+\.jpg$/);
    expect(name).not.toContain("/");
    expect(name).not.toContain("..");
  });
});
