import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, services] = await Promise.all([
    prisma.project.findMany({
      where: { published: true, status: { not: "ARCHIVED" } },
      select: { slug: true, updatedAt: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.service.findMany({
      where: { published: true },
      select: { slug: true, updatedAt: true },
    }),
  ]);

  const staticRoutes: Array<[string, MetadataRoute.Sitemap[number]["changeFrequency"], number]> = [
    ["/", "weekly", 1],
    ["/about", "monthly", 0.8],
    ["/services", "monthly", 0.8],
    ["/projects", "weekly", 0.9],
    ["/hse", "yearly", 0.6],
    ["/quality", "yearly", 0.6],
    ["/clients", "monthly", 0.5],
    ["/accomplishments", "yearly", 0.5],
    ["/contact", "yearly", 0.7],
    ["/privacy", "yearly", 0.3],
  ];

  return [
    ...staticRoutes.map(([path, changeFrequency, priority]) => ({
      url: absoluteUrl(path),
      lastModified: new Date(),
      changeFrequency,
      priority,
    })),
    ...services.map((service) => ({
      url: absoluteUrl(`/services/${service.slug}`),
      lastModified: service.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...projects.map((project) => ({
      url: absoluteUrl(`/projects/${project.slug}`),
      lastModified: project.updatedAt,
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];
}
