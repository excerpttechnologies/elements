import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

export type SavedFile = {
  storageKey: string;
  url: string;
  size: number;
};

const S3_REQUIRED = [
  "S3_BUCKET",
  "S3_REGION",
  "S3_ACCESS_KEY_ID",
  "S3_SECRET_ACCESS_KEY",
  "S3_PUBLIC_BASE_URL",
] as const;

export function s3Configured() {
  return S3_REQUIRED.every((key) => Boolean(process.env[key]?.trim()));
}

function publicBaseUrl() {
  return (process.env.S3_PUBLIC_BASE_URL ?? "").replace(/\/$/, "");
}

async function s3Client() {
  const { S3Client } = await import("@aws-sdk/client-s3");
  return new S3Client({
    region: process.env.S3_REGION,
    endpoint: process.env.S3_ENDPOINT || undefined,
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true",
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID as string,
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY as string,
    },
  });
}

/**
 * Stores an image outside the component tree.
 * Local development writes to public/uploads. Production can use any
 * S3-compatible bucket by configuring the S3_* variables.
 */
export async function saveFile(
  buffer: Buffer,
  filename: string,
  mimeType: string,
): Promise<SavedFile> {
  if (s3Configured()) {
    const { PutObjectCommand } = await import("@aws-sdk/client-s3");
    const key = `uploads/${filename}`;
    const client = await s3Client();
    await client.send(
      new PutObjectCommand({
        Bucket: process.env.S3_BUCKET,
        Key: key,
        Body: buffer,
        ContentType: mimeType,
        CacheControl: "public, max-age=31536000, immutable",
      }),
    );
    return {
      storageKey: key,
      url: `${publicBaseUrl()}/${key}`,
      size: buffer.byteLength,
    };
  }

  const uploadDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadDir, { recursive: true });
  await writeFile(path.join(uploadDir, filename), buffer);
  return {
    storageKey: `uploads/${filename}`,
    url: `/uploads/${filename}`,
    size: buffer.byteLength,
  };
}

export async function deleteFile(storageKey: string) {
  if (storageKey.startsWith("seed/")) {
    throw new Error("Seeded source imagery is kept with the application and cannot be deleted here.");
  }

  if (s3Configured() && storageKey.startsWith("uploads/")) {
    const { DeleteObjectCommand } = await import("@aws-sdk/client-s3");
    const client = await s3Client();
    await client.send(
      new DeleteObjectCommand({
        Bucket: process.env.S3_BUCKET,
        Key: storageKey,
      }),
    );
    return;
  }

  const filename = path.basename(storageKey);
  await unlink(path.join(process.cwd(), "public", "uploads", filename)).catch(
    () => undefined,
  );
}
