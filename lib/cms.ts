import { cache } from "react";
import { prisma } from "@/lib/db";

export const PAGE_STATUSES = [
  "DRAFT",
  "PENDING_REVIEW",
  "APPROVED",
  "PUBLISHED",
  "SCHEDULED",
  "ARCHIVED",
] as const;

export type PageStatus = (typeof PAGE_STATUSES)[number];

export const PAGE_STATUS_LABELS: Record<PageStatus, string> = {
  DRAFT: "Draft",
  PENDING_REVIEW: "Pending review",
  APPROVED: "Approved",
  PUBLISHED: "Published",
  SCHEDULED: "Scheduled",
  ARCHIVED: "Archived",
};

export const PAGE_STATUS_STYLES: Record<PageStatus, string> = {
  DRAFT: "border-slate-200 bg-slate-50 text-slate-600",
  PENDING_REVIEW: "border-amber-200 bg-amber-50 text-amber-800",
  APPROVED: "border-sky-200 bg-sky-50 text-sky-800",
  PUBLISHED: "border-emerald-200 bg-emerald-50 text-emerald-800",
  SCHEDULED: "border-violet-200 bg-violet-50 text-violet-800",
  ARCHIVED: "border-stone-200 bg-stone-100 text-stone-500",
};

export function isPageStatus(value: string): value is PageStatus {
  return PAGE_STATUSES.includes(value as PageStatus);
}

export function isPageLive(
  status: string,
  scheduledAt: Date | null,
  now = new Date(),
): boolean {
  if (status === "PUBLISHED") return true;
  return status === "SCHEDULED" && Boolean(scheduledAt && scheduledAt <= now);
}

export async function getLivePageBySlug(slug: string) {
  const page = await prisma.page.findUnique({
    where: { slug },
    include: {
      sections: { where: { visible: true }, orderBy: { sortOrder: "asc" } },
    },
  });
  if (!page || !isPageLive(page.status, page.scheduledAt)) return null;
  return page;
}

export async function getHomePage() {
  const page = await prisma.page.findFirst({
    where: { isHome: true },
    include: {
      sections: { where: { visible: true }, orderBy: { sortOrder: "asc" } },
    },
  });
  if (!page || !isPageLive(page.status, page.scheduledAt)) return null;
  return page;
}

export const getNavigation = cache(async (menu: "HEADER" | "FOOTER") => {
  return prisma.navigationItem.findMany({
    where: { menu, visible: true },
    orderBy: [{ sortOrder: "asc" }, { label: "asc" }],
  });
});

export const getTestimonials = cache(async () => {
  return prisma.testimonial.findMany({
    where: { approved: true, published: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
});

export const getPublishedProjects = cache(async () => {
  return prisma.project.findMany({
    where: { published: true, status: { not: "ARCHIVED" } },
    include: {
      services: {
        include: { service: true },
        orderBy: { sortOrder: "asc" },
      },
      media: {
        include: { media: true },
        orderBy: { sortOrder: "asc" },
        take: 1,
      },
    },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
});

export const getGalleryMedia = cache(async (limit = 18) => {
  return prisma.mediaAsset.findMany({
    where: { mimeType: { startsWith: "image/" } },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
});

export function safeVideoEmbedUrl(value: string): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return null;
    if (url.hostname === "www.youtube.com" || url.hostname === "youtube.com") {
      const id = url.searchParams.get("v");
      return id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)
        ? `https://www.youtube-nocookie.com/embed/${id}`
        : null;
    }
    if (url.hostname === "youtu.be") {
      const id = url.pathname.slice(1);
      return /^[a-zA-Z0-9_-]{6,20}$/.test(id)
        ? `https://www.youtube-nocookie.com/embed/${id}`
        : null;
    }
    if (url.hostname === "player.vimeo.com") {
      return /^\/video\/\d+/.test(url.pathname) ? url.toString() : null;
    }
    if (url.hostname === "vimeo.com") {
      const id = url.pathname.split("/").filter(Boolean)[0];
      return id && /^\d+$/.test(id) ? `https://player.vimeo.com/video/${id}` : null;
    }
  } catch {
    return null;
  }
  return null;
}
