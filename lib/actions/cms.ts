"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { ActionState } from "@/lib/action-state";
import { requirePermission } from "@/lib/admin-access";
import { recordAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { checkbox, parseNumber, slugify } from "@/lib/format";
import {
  SECTION_DEFINITIONS,
  isSectionType,
  sectionSchemas,
} from "@/lib/page-sections";

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

const RESERVED_SLUGS = new Set([
  "admin",
  "api",
  "about",
  "services",
  "projects",
  "hse",
  "quality",
  "clients",
  "accomplishments",
  "contact",
  "privacy",
  "terms",
  "sitemap.xml",
  "robots.txt",
  "preview",
]);

const pageSchema = z.object({
  title: z.string().trim().min(2).max(160),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens"),
  excerpt: z.string().trim().max(600).default(""),
  seoTitle: z.string().trim().max(70).default(""),
  seoDescription: z.string().trim().max(320).default(""),
  ogImageUrl: z.string().trim().max(500).default(""),
});

function readPage(formData: FormData) {
  const title = text(formData, "title");
  return pageSchema.safeParse({
    title,
    slug: text(formData, "slug") || slugify(title),
    excerpt: text(formData, "excerpt"),
    seoTitle: text(formData, "seoTitle"),
    seoDescription: text(formData, "seoDescription"),
    ogImageUrl: text(formData, "ogImageUrl"),
  });
}

function fieldErrors(error: z.ZodError) {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!result[key]) result[key] = issue.message;
  }
  return result;
}

async function snapshotPage(pageId: string, userId: string) {
  const page = await prisma.page.findUnique({
    where: { id: pageId },
    include: { sections: { orderBy: { sortOrder: "asc" } } },
  });
  if (!page) return;
  await prisma.contentRevision.create({
    data: {
      entityType: "page",
      entityId: page.id,
      title: page.title,
      snapshot: JSON.stringify(page),
      createdById: userId,
    },
  });
  const revisions = await prisma.contentRevision.findMany({
    where: { entityType: "page", entityId: page.id },
    orderBy: { createdAt: "desc" },
    skip: 20,
    select: { id: true },
  });
  if (revisions.length) {
    await prisma.contentRevision.deleteMany({
      where: { id: { in: revisions.map((revision) => revision.id) } },
    });
  }
}

function pageHref(slug: string, isHome?: boolean) {
  return isHome || slug === "home" ? "/" : `/${slug}`;
}

function revalidatePage(slug: string, isHome?: boolean) {
  revalidatePath("/", "layout");
  revalidatePath(pageHref(slug, isHome));
  revalidatePath(`/${slug}`);
  revalidatePath("/admin/pages");
  revalidatePath("/admin");
}

function parseSectionForm(type: string, formData: FormData) {
  if (!isSectionType(type)) {
    return { success: false as const, errors: { type: "Unknown section type" } };
  }
  const values: Record<string, unknown> = {};
  for (const field of SECTION_DEFINITIONS[type].fields) {
    if (field.type === "checkbox") {
      values[field.name] = checkbox(formData.get(field.name));
    } else if (field.type === "number") {
      values[field.name] = parseNumber(formData.get(field.name));
    } else if (field.type === "faq") {
      values[field.name] = String(formData.get(field.name) ?? "")
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const separator = line.indexOf("|");
          if (separator === -1) return { question: line, answer: "" };
          return {
            question: line.slice(0, separator).trim(),
            answer: line.slice(separator + 1).trim(),
          };
        })
        .filter((item) => item.question && item.answer);
    } else {
      values[field.name] = text(formData, field.name);
    }
  }
  const parsed = sectionSchemas[type].safeParse(values);
  if (!parsed.success) {
    return { success: false as const, errors: fieldErrors(parsed.error) };
  }
  return { success: true as const, data: parsed.data };
}

export async function createPageAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requirePermission("pages.manage");
  const parsed = readPage(formData);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Please correct the highlighted fields.",
      errors: fieldErrors(parsed.error),
    };
  }
  const data = parsed.data;
  if (RESERVED_SLUGS.has(data.slug)) {
    return {
      ok: false,
      message: "That slug is reserved by an existing route.",
      errors: { slug: "Choose a different slug" },
    };
  }
  const duplicate = await prisma.page.findUnique({ where: { slug: data.slug } });
  if (duplicate) {
    return {
      ok: false,
      message: "That URL slug is already in use.",
      errors: { slug: "Choose a different slug" },
    };
  }

  const page = await prisma.page.create({
    data: {
      title: data.title,
      slug: data.slug,
      excerpt: data.excerpt || null,
      seoTitle: data.seoTitle || null,
      seoDescription: data.seoDescription || null,
      ogImageUrl: data.ogImageUrl || null,
      createdById: user.id,
      updatedById: user.id,
    },
  });
  await recordAudit(user, "create", "page", page.id, `Created page ${page.title}`);
  revalidatePath("/admin/pages");
  redirect(`/admin/pages/${page.id}/edit?saved=created`);
}

export async function updatePageAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requirePermission("pages.manage");
  const id = text(formData, "id");
  const existing = await prisma.page.findUnique({ where: { id } });
  if (!existing) return { ok: false, message: "Page not found." };

  const parsed = readPage(formData);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Please correct the highlighted fields.",
      errors: fieldErrors(parsed.error),
    };
  }
  const data = parsed.data;
  if (RESERVED_SLUGS.has(data.slug) && data.slug !== existing.slug) {
    return {
      ok: false,
      message: "That slug is reserved by an existing route.",
      errors: { slug: "Choose a different slug" },
    };
  }
  const duplicate = await prisma.page.findFirst({
    where: { slug: data.slug, id: { not: id } },
  });
  if (duplicate) {
    return {
      ok: false,
      message: "That URL slug is already in use.",
      errors: { slug: "Choose a different slug" },
    };
  }

  await snapshotPage(id, user.id);
  await prisma.page.update({
    where: { id },
    data: {
      title: data.title,
      slug: data.slug,
      excerpt: data.excerpt || null,
      seoTitle: data.seoTitle || null,
      seoDescription: data.seoDescription || null,
      ogImageUrl: data.ogImageUrl || null,
      updatedById: user.id,
    },
  });
  await recordAudit(user, "update", "page", id, `Updated page ${data.title}`);
  revalidatePage(existing.slug, existing.isHome);
  revalidatePage(data.slug, existing.isHome);
  redirect(`/admin/pages/${id}/edit?saved=updated`);
}

export async function duplicatePageAction(formData: FormData) {
  const user = await requirePermission("pages.manage");
  const id = text(formData, "id");
  const page = await prisma.page.findUnique({
    where: { id },
    include: { sections: { orderBy: { sortOrder: "asc" } } },
  });
  if (!page) redirect("/admin/pages?error=Page%20not%20found");

  let slug = `${page.slug}-copy`;
  let attempt = 2;
  while (await prisma.page.findUnique({ where: { slug } })) {
    slug = `${page.slug}-copy-${attempt++}`;
  }

  const copy = await prisma.page.create({
    data: {
      title: `${page.title} (copy)`,
      slug,
      excerpt: page.excerpt,
      seoTitle: page.seoTitle,
      seoDescription: page.seoDescription,
      ogImageUrl: page.ogImageUrl,
      status: "DRAFT",
      createdById: user.id,
      updatedById: user.id,
      sections: {
        create: page.sections.map((section) => ({
          type: section.type,
          label: section.label,
          sortOrder: section.sortOrder,
          visible: section.visible,
          settings: section.settings,
        })),
      },
    },
  });
  await recordAudit(user, "duplicate", "page", copy.id, `Duplicated ${page.title}`);
  revalidatePath("/admin/pages");
  redirect(`/admin/pages/${copy.id}/edit?saved=duplicated`);
}

export async function deletePageAction(formData: FormData) {
  const user = await requirePermission("pages.manage");
  const id = text(formData, "id");
  const page = await prisma.page.findUnique({ where: { id } });
  if (!page) redirect("/admin/pages?error=Page%20not%20found");
  if (page.isHome) {
    redirect("/admin/pages?error=The%20homepage%20cannot%20be%20deleted");
  }
  await prisma.page.delete({ where: { id } });
  await recordAudit(user, "delete", "page", id, `Deleted page ${page.title}`);
  revalidatePath("/", "layout");
  revalidatePath("/admin/pages");
  redirect("/admin/pages?deleted=1");
}

const statusActions = ["submit", "approve", "reject", "publish", "unpublish", "archive"] as const;
type StatusAction = (typeof statusActions)[number];

export async function setPageStatusAction(formData: FormData) {
  const action = text(formData, "action") as StatusAction;
  const id = text(formData, "id");
  if (!statusActions.includes(action)) {
    redirect("/admin/pages?error=Unknown%20workflow%20action");
  }
  const needsPublish = action !== "submit";
  const user = await requirePermission(needsPublish ? "pages.publish" : "pages.manage");
  const page = await prisma.page.findUnique({ where: { id } });
  if (!page) redirect("/admin/pages?error=Page%20not%20found");

  const next: Record<StatusAction, { status: string; publishedAt?: Date | null }> = {
    submit: { status: "PENDING_REVIEW" },
    approve: { status: "APPROVED" },
    reject: { status: "DRAFT" },
    publish: { status: "PUBLISHED", publishedAt: new Date() },
    unpublish: { status: "DRAFT", publishedAt: null },
    archive: { status: "ARCHIVED" },
  };

  await snapshotPage(id, user.id);
  await prisma.page.update({
    where: { id },
    data: {
      ...next[action],
      scheduledAt: null,
      updatedById: user.id,
    },
  });
  await recordAudit(user, action, "page", id, `${page.title} → ${next[action].status}`);
  if (action === "submit") {
    await prisma.notification.create({
      data: {
        title: "Page submitted for review",
        message: `${page.title} is waiting for approval.`,
        href: `/admin/pages/${id}/edit`,
        type: "WORKFLOW",
      },
    });
  }
  revalidatePage(page.slug, page.isHome);
  redirect(`/admin/pages/${id}/edit?saved=${action}`);
}

export async function schedulePageAction(formData: FormData) {
  const user = await requirePermission("pages.publish");
  const id = text(formData, "id");
  const scheduledAt = text(formData, "scheduledAt");
  const date = scheduledAt ? new Date(scheduledAt) : null;
  if (!date || Number.isNaN(date.getTime()) || date <= new Date()) {
    redirect(`/admin/pages/${id}/edit?error=Choose%20a%20future%20schedule%20date`);
  }
  const page = await prisma.page.findUnique({ where: { id } });
  if (!page) redirect("/admin/pages?error=Page%20not%20found");

  await snapshotPage(id, user.id);
  await prisma.page.update({
    where: { id },
    data: { status: "SCHEDULED", scheduledAt: date, updatedById: user.id },
  });
  await recordAudit(user, "schedule", "page", id, `${page.title} scheduled`);
  revalidatePage(page.slug, page.isHome);
  redirect(`/admin/pages/${id}/edit?saved=scheduled`);
}

export async function setHomepageAction(formData: FormData) {
  const user = await requirePermission("pages.publish");
  const id = text(formData, "id");
  const page = await prisma.page.findUnique({ where: { id } });
  if (!page) redirect("/admin/pages?error=Page%20not%20found");
  if (page.status !== "PUBLISHED") {
    redirect(`/admin/pages/${id}/edit?error=Publish%20the%20page%20before%20making%20it%20the%20homepage`);
  }
  await prisma.$transaction([
    prisma.page.updateMany({ where: { isHome: true }, data: { isHome: false } }),
    prisma.page.update({ where: { id }, data: { isHome: true, updatedById: user.id } }),
  ]);
  await recordAudit(user, "set-home", "page", id, `Set ${page.title} as homepage`);
  revalidatePath("/", "layout");
  redirect(`/admin/pages/${id}/edit?saved=homepage`);
}

export async function saveSectionAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requirePermission("pages.manage");
  const pageId = text(formData, "pageId");
  const sectionId = text(formData, "sectionId");
  const type = text(formData, "type");
  const page = await prisma.page.findUnique({ where: { id: pageId } });
  if (!page) return { ok: false, message: "Page not found." };
  if (!isSectionType(type)) return { ok: false, message: "Unknown section type." };

  const parsed = parseSectionForm(type, formData);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Please correct the highlighted section fields.",
      errors: parsed.errors,
    };
  }

  const label = text(formData, "label") || SECTION_DEFINITIONS[type].label;
  const visible = checkbox(formData.get("visible"));
  const settings = JSON.stringify(parsed.data);
  await snapshotPage(pageId, user.id);

  if (sectionId) {
    const existing = await prisma.pageSection.findFirst({
      where: { id: sectionId, pageId },
    });
    if (!existing) return { ok: false, message: "Section not found." };
    await prisma.pageSection.update({
      where: { id: sectionId },
      data: { label, visible, settings },
    });
  } else {
    const count = await prisma.pageSection.count({ where: { pageId } });
    await prisma.pageSection.create({
      data: { pageId, type, label, visible, settings, sortOrder: count },
    });
  }

  await prisma.page.update({ where: { id: pageId }, data: { updatedById: user.id } });
  await recordAudit(
    user,
    sectionId ? "update-section" : "create-section",
    "page",
    pageId,
    `${label} (${type})`,
  );
  revalidatePage(page.slug, page.isHome);
  redirect(`/admin/pages/${pageId}/edit?saved=section`);
}

export async function addSectionAction(formData: FormData) {
  const user = await requirePermission("pages.manage");
  const pageId = text(formData, "pageId");
  const type = text(formData, "type");
  if (!isSectionType(type)) redirect(`/admin/pages/${pageId}/edit?error=Unknown%20section`);
  const page = await prisma.page.findUnique({ where: { id: pageId } });
  if (!page) redirect("/admin/pages?error=Page%20not%20found");

  const count = await prisma.pageSection.count({ where: { pageId } });
  await snapshotPage(pageId, user.id);
  const section = await prisma.pageSection.create({
    data: {
      pageId,
      type,
      label: SECTION_DEFINITIONS[type].label,
      settings: JSON.stringify(sectionSchemas[type].parse({})),
      sortOrder: count,
    },
  });
  await recordAudit(user, "create-section", "page", pageId, `Added ${type}`);
  revalidatePath(`/admin/pages/${pageId}/edit`);
  redirect(`/admin/pages/${pageId}/edit?editSection=${section.id}`);
}

export async function deleteSectionAction(formData: FormData) {
  const user = await requirePermission("pages.manage");
  const pageId = text(formData, "pageId");
  const sectionId = text(formData, "sectionId");
  const section = await prisma.pageSection.findFirst({
    where: { id: sectionId, pageId },
    include: { page: true },
  });
  if (!section) redirect(`/admin/pages/${pageId}/edit?error=Section%20not%20found`);
  await snapshotPage(pageId, user.id);
  await prisma.pageSection.delete({ where: { id: sectionId } });
  await recordAudit(user, "delete-section", "page", pageId, `Removed ${section.label ?? section.type}`);
  revalidatePage(section.page.slug, section.page.isHome);
  redirect(`/admin/pages/${pageId}/edit?saved=section-removed`);
}

export async function reorderSectionsAction(
  pageId: string,
  orderedIds: string[],
): Promise<ActionState> {
  const user = await requirePermission("pages.manage");
  const page = await prisma.page.findUnique({
    where: { id: pageId },
    include: { sections: { select: { id: true, sortOrder: true } } },
  });
  const sectionIds = page?.sections.map((section) => section.id) ?? [];
  if (!page) return { ok: false, message: "Page not found." };
  if (
    orderedIds.length !== sectionIds.length ||
    orderedIds.some((id) => !sectionIds.includes(id))
  ) {
    return { ok: false, message: "The section order was out of date. Reload and try again." };
  }

  await snapshotPage(pageId, user.id);
  await prisma.$transaction(
    orderedIds.map((id, index) =>
      prisma.pageSection.update({ where: { id }, data: { sortOrder: index } }),
    ),
  );
  await recordAudit(user, "reorder-sections", "page", pageId, "Reordered sections");
  revalidatePage(page.slug, page.isHome);
  return { ok: true, message: "Section order saved." };
}

export async function moveSectionAction(formData: FormData) {
  const user = await requirePermission("pages.manage");
  const pageId = text(formData, "pageId");
  const sectionId = text(formData, "sectionId");
  const direction = text(formData, "direction") === "up" ? -1 : 1;
  const sections = await prisma.pageSection.findMany({
    where: { pageId },
    orderBy: { sortOrder: "asc" },
  });
  const index = sections.findIndex((section) => section.id === sectionId);
  const target = index + direction;
  if (index === -1 || target < 0 || target >= sections.length) {
    redirect(`/admin/pages/${pageId}/edit`);
  }
  const reordered = [...sections];
  [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
  await snapshotPage(pageId, user.id);
  await prisma.$transaction(
    reordered.map((section, position) =>
      prisma.pageSection.update({
        where: { id: section.id },
        data: { sortOrder: position },
      }),
    ),
  );
  await recordAudit(user, "reorder-sections", "page", pageId, "Moved a section");
  revalidatePath(`/admin/pages/${pageId}/edit`);
  redirect(`/admin/pages/${pageId}/edit?saved=order`);
}
