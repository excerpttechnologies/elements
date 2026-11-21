"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requirePermission } from "@/lib/admin-access";
import { recordAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { parseNumber } from "@/lib/format";

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

const schema = z.object({
  quote: z.string().trim().min(10, "Add the exact approved quote").max(2000),
  author: z.string().trim().min(2, "Add the author").max(120),
  company: z.string().trim().max(160).default(""),
  role: z.string().trim().max(120).default(""),
  sortOrder: z.coerce.number().int().min(0).max(9999),
});

function read(formData: FormData) {
  return schema.safeParse({
    quote: text(formData, "quote"),
    author: text(formData, "author"),
    company: text(formData, "company"),
    role: text(formData, "role"),
    sortOrder: parseNumber(formData.get("sortOrder")),
  });
}

function fail(message: string): never {
  redirect(`/admin/testimonials?error=${encodeURIComponent(message)}`);
}

function revalidate() {
  revalidatePath("/", "layout");
  revalidatePath("/admin/testimonials");
}

export async function createTestimonialAction(formData: FormData) {
  const user = await requirePermission("pages.manage");
  const parsed = read(formData);
  if (!parsed.success) fail(parsed.error.issues[0]?.message ?? "Check the testimonial");

  const row = await prisma.testimonial.create({
    data: {
      ...parsed.data,
      company: parsed.data.company || null,
      role: parsed.data.role || null,
      approved: false,
      published: false,
    },
  });
  await recordAudit(user, "create", "testimonial", row.id, row.author);
  revalidate();
  redirect("/admin/testimonials?saved=created");
}

export async function updateTestimonialAction(formData: FormData) {
  const user = await requirePermission("pages.manage");
  const id = text(formData, "id");
  const parsed = read(formData);
  if (!parsed.success) fail(parsed.error.issues[0]?.message ?? "Check the testimonial");
  const row = await prisma.testimonial.update({
    where: { id },
    data: {
      ...parsed.data,
      company: parsed.data.company || null,
      role: parsed.data.role || null,
    },
  });
  await recordAudit(user, "update", "testimonial", id, row.author);
  revalidate();
  redirect("/admin/testimonials?saved=updated");
}

export async function setTestimonialStateAction(formData: FormData) {
  const user = await requirePermission("pages.publish");
  const id = text(formData, "id");
  const mode = text(formData, "mode");
  const row = await prisma.testimonial.findUnique({ where: { id } });
  if (!row) fail("Testimonial not found");
  if (mode === "approve") {
    await prisma.testimonial.update({
      where: { id },
      data: { approved: true },
    });
    await recordAudit(user, "approve", "testimonial", id, row.author);
  } else if (mode === "unapprove") {
    await prisma.testimonial.update({
      where: { id },
      data: { approved: false, published: false },
    });
    await recordAudit(user, "unapprove", "testimonial", id, row.author);
  } else if (mode === "publish") {
    if (!row.approved) fail("Approve the testimonial before publishing it");
    await prisma.testimonial.update({
      where: { id },
      data: { published: true },
    });
    await recordAudit(user, "publish", "testimonial", id, row.author);
  } else if (mode === "unpublish") {
    await prisma.testimonial.update({
      where: { id },
      data: { published: false },
    });
    await recordAudit(user, "unpublish", "testimonial", id, row.author);
  }
  revalidate();
  redirect("/admin/testimonials?saved=workflow");
}

export async function deleteTestimonialAction(formData: FormData) {
  const user = await requirePermission("pages.manage");
  const id = text(formData, "id");
  const row = await prisma.testimonial.delete({ where: { id } });
  await recordAudit(user, "delete", "testimonial", id, row.author);
  revalidate();
  redirect("/admin/testimonials?deleted=1");
}

export async function updateNotificationReadAction(formData: FormData) {
  const user = await requirePermission("dashboard.view");
  const id = text(formData, "id");
  if (id) {
    await prisma.notification.update({ where: { id }, data: { read: true } });
  } else {
    await prisma.notification.updateMany({ where: { read: false }, data: { read: true } });
  }
  await recordAudit(user, "read", "notification", id || "all", "Marked notifications read");
  revalidatePath("/admin", "layout");
  redirect("/admin");
}
