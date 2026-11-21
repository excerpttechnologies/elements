"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionState } from "@/lib/action-state";
import { requirePermission } from "@/lib/admin-access";
import { recordAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { checkbox, parseNumber, slugify } from "@/lib/format";
import { fieldErrors, serviceInputSchema } from "@/lib/validation";
import { can } from "@/lib/permissions";

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function revalidateServices(slug?: string) {
  revalidatePath("/");
  revalidatePath("/services");
  if (slug) revalidatePath(`/services/${slug}`);
  revalidatePath("/projects");
  revalidatePath("/admin");
  revalidatePath("/admin/services");
}

function parse(formData: FormData) {
  const name = text(formData, "name");
  return serviceInputSchema.safeParse({
    name,
    slug: text(formData, "slug") || slugify(name),
    summary: text(formData, "summary"),
    body: text(formData, "body"),
    imageUrl: text(formData, "imageUrl"),
    seoTitle: text(formData, "seoTitle"),
    seoDescription: text(formData, "seoDescription"),
    featured: checkbox(formData.get("featured")),
    sortOrder: parseNumber(formData.get("sortOrder")),
    published: checkbox(formData.get("published")),
  });
}

export async function createServiceAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requirePermission("services.manage");
  const parsed = parse(formData);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Please correct the highlighted fields.",
      errors: fieldErrors(parsed.error),
    };
  }

  const duplicate = await prisma.service.findUnique({
    where: { slug: parsed.data.slug },
  });
  if (duplicate) {
    return {
      ok: false,
      message: "That URL slug is already in use.",
      errors: { slug: "Choose a different slug" },
    };
  }

  const canPublish = can(user.permissions, "services.manage") && can(user.permissions, "pages.publish");
  const service = await prisma.service.create({
    data: {
      ...parsed.data,
      published: parsed.data.published && canPublish,
      imageUrl: parsed.data.imageUrl ?? null,
      createdById: user.id,
      updatedById: user.id,
    },
  });

  await recordAudit(user, "create", "service", service.id, `Created ${service.name}`);
  revalidateServices(service.slug);
  redirect(`/admin/services/${service.id}?saved=created`);
}

export async function updateServiceAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requirePermission("services.manage");
  const id = text(formData, "id");
  if (!id) return { ok: false, message: "Service reference is missing." };

  const existing = await prisma.service.findUnique({ where: { id } });
  if (!existing) return { ok: false, message: "Service not found." };

  const parsed = parse(formData);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Please correct the highlighted fields.",
      errors: fieldErrors(parsed.error),
    };
  }

  const duplicate = await prisma.service.findFirst({
    where: { slug: parsed.data.slug, id: { not: id } },
  });
  if (duplicate) {
    return {
      ok: false,
      message: "That URL slug is already in use.",
      errors: { slug: "Choose a different slug" },
    };
  }

  const canPublish = can(user.permissions, "pages.publish");
  await prisma.service.update({
    where: { id },
    data: {
      ...parsed.data,
      published: canPublish ? parsed.data.published : existing.published && parsed.data.published,
      imageUrl: parsed.data.imageUrl ?? null,
      updatedById: user.id,
    },
  });

  await recordAudit(user, "update", "service", id, `Updated ${parsed.data.name}`);
  revalidateServices(existing.slug);
  if (existing.slug !== parsed.data.slug) revalidateServices(parsed.data.slug);
  redirect(`/admin/services/${id}?saved=updated`);
}

export async function deleteServiceAction(formData: FormData) {
  const user = await requirePermission("services.manage");
  const id = text(formData, "id");
  const service = await prisma.service.findUnique({
    where: { id },
    include: { _count: { select: { projects: true } } },
  });
  if (!service) redirect("/admin/services?error=Service%20not%20found");

  if (service._count.projects > 0) {
    redirect(
      `/admin/services?error=${encodeURIComponent(
        "This service is linked to projects. Remove those links or unpublish it instead.",
      )}`,
    );
  }

  await prisma.service.delete({ where: { id } });
  await recordAudit(user, "delete", "service", id, `Deleted ${service.name}`);
  revalidateServices(service.slug);
  redirect("/admin/services?deleted=1");
}
