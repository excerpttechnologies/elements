import { cache } from "react";
import { prisma } from "@/lib/db";

export const getPageContent = cache(async () => {
  const rows = await prisma.pageContent.findMany({ where: { published: true } });
  return Object.fromEntries(rows.map((row) => [row.key, row]));
});

export const getSiteSettings = cache(async () => {
  const rows = await prisma.siteSetting.findMany();
  return Object.fromEntries(rows.map((row) => [row.key, row.value]));
});

export const getServices = cache(async (includeUnpublished = false) => {
  return prisma.service.findMany({
    where: includeUnpublished ? {} : { published: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
});

export const getServiceBySlug = cache(async (slug: string) => {
  return prisma.service.findFirst({
    where: { slug, published: true },
    include: {
      projects: {
        where: { project: { published: true, status: { not: "ARCHIVED" } } },
        include: {
          project: {
            include: {
              services: { include: { service: true } },
              media: {
                include: { media: true },
                orderBy: { sortOrder: "asc" },
                take: 1,
              },
            },
          },
        },
        take: 6,
      },
    },
  });
});

export const getClients = cache(async (includeHidden = false) => {
  return prisma.client.findMany({
    where: includeHidden ? {} : { visible: true },
    include: { logo: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
});

export const getMetrics = cache(async (includeUnpublished = false) => {
  return prisma.companyMetric.findMany({
    where: includeUnpublished ? {} : { published: true },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
  });
});

export const getTeam = cache(async (includeUnpublished = false) => {
  return prisma.teamMember.findMany({
    where: includeUnpublished ? {} : { published: true },
    include: { portrait: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
});

export const getAccomplishments = cache(async (includeUnpublished = false) => {
  return prisma.accomplishment.findMany({
    where: includeUnpublished ? {} : { published: true },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
  });
});

export const getPolicyCommitments = cache(async (policy: string) => {
  return prisma.policyCommitment.findMany({
    where: { policy, published: true },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
  });
});

export const getProjectCount = cache(async () => {
  return prisma.project.count({
    where: { published: true, status: { not: "ARCHIVED" } },
  });
});

export const getArchiveMedia = cache(async () => {
  return prisma.mediaAsset.findMany({
    where: {
      storageKey: { startsWith: "seed/" },
      projectMedia: { none: {} },
    },
    orderBy: { createdAt: "asc" },
    take: 12,
  });
});

export const getFeaturedProjects = cache(async () => {
  return prisma.project.findMany({
    where: { published: true, featured: true, status: { not: "ARCHIVED" } },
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
    take: 4,
  });
});
