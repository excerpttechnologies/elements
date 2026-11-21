"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requirePermission } from "@/lib/admin-access";
import { recordAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { deleteFile, saveFile } from "@/lib/storage";
import { safeStorageName, validateImageUpload } from "@/lib/upload";
import { mediaMetaSchema } from "@/lib/validation";

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function revalidateMedia() {
  revalidatePath("/admin/media");
  revalidatePath("/admin/projects");
  revalidatePath("/projects");
  revalidatePath("/clients");
  revalidatePath("/about");
  revalidatePath("/");
}

export async function uploadMediaAction(formData: FormData) {
  const user = await requirePermission("media.manage");
  const file = formData.get("file");
  const meta = mediaMetaSchema.safeParse({
    alt: text(formData, "alt"),
    projectId: text(formData, "projectId"),
    caption: text(formData, "caption"),
    folder: text(formData, "folder"),
  });

  if (!(file instanceof File)) {
    redirect("/admin/media?error=Choose%20an%20image%20to%20upload");
  }
  if (!meta.success) {
    redirect(
      `/admin/media?error=${encodeURIComponent(
        meta.error.issues[0]?.message ?? "Check the image description.",
      )}`,
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const check = validateImageUpload(file, bytes);
  if (!check.ok) {
    redirect(`/admin/media?error=${encodeURIComponent(check.message)}`);
  }

  let width: number | null = null;
  let height: number | null = null;
  try {
    const sharp = (await import("sharp")).default;
    const metadata = await sharp(Buffer.from(bytes)).metadata();
    width = metadata.width ?? null;
    height = metadata.height ?? null;
  } catch {
    // Dimensions are optional metadata; the validated file is still usable.
  }

  const filename = safeStorageName(file.name, check.extension);
  let saved;
  try {
    saved = await saveFile(Buffer.from(bytes), filename, check.mimeType);
  } catch (error) {
    console.error(
      "Media storage failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    redirect("/admin/media?error=The%20image%20could%20not%20be%20stored");
  }

  const asset = await prisma.mediaAsset.create({
    data: {
      storageKey: saved.storageKey,
      url: saved.url,
      mimeType: check.mimeType,
      size: saved.size,
      width,
      height,
      alt: meta.data.alt,
      caption: meta.data.caption ?? null,
      folder: meta.data.folder ?? "General",
      uploadedById: user.id,
    },
  });

  let attachedProjectId: string | null = null;
  if (meta.data.projectId) {
    const project = await prisma.project.findUnique({
      where: { id: meta.data.projectId },
      select: { id: true },
    });
    if (project) {
      const count = await prisma.projectMedia.count({ where: { projectId: project.id } });
      await prisma.projectMedia.create({
        data: {
          projectId: project.id,
          mediaId: asset.id,
          caption: meta.data.caption ?? null,
          sortOrder: count,
        },
      });
      attachedProjectId = project.id;
      revalidatePath(`/admin/projects/${project.id}`);
    }
  }

  await recordAudit(user, "create", "media", asset.id, `Uploaded ${saved.storageKey}`);
  revalidateMedia();
  redirect(
    attachedProjectId
      ? `/admin/projects/${attachedProjectId}?saved=media`
      : "/admin/media?saved=uploaded",
  );
}

export async function updateMediaAltAction(formData: FormData) {
  const user = await requirePermission("media.manage");
  const id = text(formData, "id");
  const alt = text(formData, "alt");
  const caption = text(formData, "caption");
  const folder = text(formData, "folder") || "General";

  if (alt.length < 3 || alt.length > 300) {
    redirect(
      `/admin/media?error=${encodeURIComponent(
        "Alt text must be between 3 and 300 characters.",
      )}`,
    );
  }

  if (caption.length > 240 || folder.length > 60) {
    redirect(
      "/admin/media?error=Caption%20or%20folder%20is%20too%20long",
    );
  }

  await prisma.mediaAsset.update({
    where: { id },
    data: { alt, caption: caption || null, folder },
  });
  await recordAudit(user, "update", "media", id, "Updated image description and collection");
  revalidateMedia();
  revalidatePath("/admin/projects");
  redirect("/admin/media?saved=alt");
}

export async function replaceMediaAction(formData: FormData) {
  const user = await requirePermission("media.manage");
  const id = text(formData, "id");
  const file = formData.get("file");
  const asset = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!asset) redirect("/admin/media?error=Image%20not%20found");
  if (!(file instanceof File)) {
    redirect("/admin/media?error=Choose%20a%20replacement%20image");
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const check = validateImageUpload(file, bytes);
  if (!check.ok) {
    redirect(`/admin/media?error=${encodeURIComponent(check.message)}`);
  }

  let width: number | null = asset.width;
  let height: number | null = asset.height;
  try {
    const sharp = (await import("sharp")).default;
    const metadata = await sharp(Buffer.from(bytes)).metadata();
    width = metadata.width ?? null;
    height = metadata.height ?? null;
  } catch {
    // Dimensions are optional metadata.
  }

  const filename = safeStorageName(`replace-${Date.now()}-${file.name}`, check.extension);
  let saved;
  try {
    saved = await saveFile(Buffer.from(bytes), filename, check.mimeType);
  } catch (error) {
    redirect(
      `/admin/media?error=${encodeURIComponent(
        error instanceof Error ? error.message : "The replacement could not be stored",
      )}`,
    );
  }

  await prisma.mediaAsset.update({
    where: { id },
    data: {
      storageKey: saved.storageKey,
      url: saved.url,
      mimeType: check.mimeType,
      size: saved.size,
      width,
      height,
    },
  });

  if (!asset.storageKey.startsWith("seed/")) {
    try {
      await deleteFile(asset.storageKey);
    } catch (error) {
      console.error(
        "Old media cleanup failed:",
        error instanceof Error ? error.message : "unknown error",
      );
    }
  }

  await recordAudit(user, "replace", "media", id, `Replaced ${asset.storageKey}`);
  revalidateMedia();
  revalidatePath("/", "layout");
  redirect("/admin/media?saved=replaced");
}

export async function deleteMediaAction(formData: FormData) {
  const user = await requirePermission("media.manage");
  const id = text(formData, "id");

  const asset = await prisma.mediaAsset.findUnique({
    where: { id },
    include: {
      _count: { select: { projectMedia: true, clientLogos: true, portraits: true } },
    },
  });
  if (!asset) redirect("/admin/media?error=Image%20not%20found");

  const inUse =
    asset._count.projectMedia + asset._count.clientLogos + asset._count.portraits;
  if (inUse > 0) {
    redirect(
      `/admin/media?error=${encodeURIComponent(
        "This image is still referenced by a project, client or team profile. Detach it first.",
      )}`,
    );
  }

  try {
    await deleteFile(asset.storageKey);
  } catch (error) {
    redirect(
      `/admin/media?error=${encodeURIComponent(
        error instanceof Error ? error.message : "The stored file could not be deleted.",
      )}`,
    );
  }

  await prisma.mediaAsset.delete({ where: { id } });
  await recordAudit(user, "delete", "media", id, `Deleted ${asset.storageKey}`);
  revalidateMedia();
  redirect("/admin/media?deleted=1");
}
