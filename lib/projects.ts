import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import {
  PAGE_SIZE,
  PROJECT_SORTS,
  PROJECT_STATUSES,
  type ProjectSort,
} from "@/lib/constants";

export type ProjectFilters = {
  q: string;
  status: (typeof PROJECT_STATUSES)[number] | "";
  service: string;
  client: string;
  location: string;
  sort: ProjectSort;
  page: number;
};

type SearchParams = Record<string, string | string[] | undefined>;

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

export function parseProjectFilters(params: SearchParams): ProjectFilters {
  const status = one(params.status);
  const sort = one(params.sort);
  const pageNumber = Number.parseInt(one(params.page), 10);

  return {
    q: one(params.q).trim().slice(0, 120),
    status: PROJECT_STATUSES.includes(status as never)
      ? (status as ProjectFilters["status"])
      : "",
    service: one(params.service).trim().slice(0, 120),
    client: one(params.client).trim().slice(0, 160),
    location: one(params.location).trim().slice(0, 160),
    sort: PROJECT_SORTS.includes(sort as never) ? (sort as ProjectSort) : "featured",
    page: Number.isFinite(pageNumber) && pageNumber > 0 ? Math.min(pageNumber, 500) : 1,
  };
}

export function buildProjectWhere(
  filters: Pick<ProjectFilters, "q" | "status" | "service" | "client" | "location">,
  options: { publicOnly: boolean },
): Prisma.ProjectWhereInput {
  const where: Prisma.ProjectWhereInput = {};

  if (options.publicOnly) {
    where.published = true;
    where.status = { not: "ARCHIVED" };
  }

  if (filters.status) where.status = filters.status;
  if (filters.client) where.clientName = filters.client;
  if (filters.location) where.location = filters.location;
  if (filters.service) {
    where.services = { some: { service: { slug: filters.service } } };
  }
  if (filters.q) {
    where.OR = [
      { name: { contains: filters.q } },
      { location: { contains: filters.q } },
      { projectType: { contains: filters.q } },
      { clientName: { contains: filters.q } },
      { description: { contains: filters.q } },
      { services: { some: { service: { name: { contains: filters.q } } } } },
    ];
  }

  return where;
}

function orderFor(sort: ProjectSort): Prisma.ProjectOrderByWithRelationInput[] {
  switch (sort) {
    case "name-asc":
      return [{ name: "asc" }];
    case "name-desc":
      return [{ name: "desc" }];
    case "newest":
      return [{ createdAt: "desc" }];
    case "oldest":
      return [{ createdAt: "asc" }];
    case "featured":
    default:
      return [{ sortOrder: "asc" }, { name: "asc" }];
  }
}

const listInclude = {
  services: {
    include: { service: true },
    orderBy: { sortOrder: "asc" as const },
  },
  media: {
    include: { media: true },
    orderBy: { sortOrder: "asc" as const },
    take: 1,
  },
} satisfies Prisma.ProjectInclude;

export async function getProjects(filters: ProjectFilters) {
  const where = buildProjectWhere(filters, { publicOnly: true });
  const total = await prisma.project.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(filters.page, pageCount);

  const projects = await prisma.project.findMany({
    where,
    include: listInclude,
    orderBy: orderFor(filters.sort),
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
  });

  return {
    projects,
    total,
    page,
    pageCount,
    pageSize: PAGE_SIZE,
  };
}

export async function getProjectFilterOptions() {
  const base: Prisma.ProjectWhereInput = {
    published: true,
    status: { not: "ARCHIVED" },
  };
  const [clients, locations, services] = await Promise.all([
    prisma.project.findMany({
      where: { ...base, clientName: { not: null } },
      select: { clientName: true },
      distinct: ["clientName"],
      orderBy: { clientName: "asc" },
    }),
    prisma.project.findMany({
      where: { ...base, location: { not: null } },
      select: { location: true },
      distinct: ["location"],
      orderBy: { location: "asc" },
    }),
    prisma.service.findMany({
      where: { published: true },
      select: { slug: true, name: true },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  return {
    clients: clients.map((item) => item.clientName).filter(Boolean) as string[],
    locations: locations.map((item) => item.location).filter(Boolean) as string[],
    services,
  };
}

export async function getProjectBySlug(slug: string) {
  return prisma.project.findFirst({
    where: { slug, published: true, status: { not: "ARCHIVED" } },
    include: {
      services: {
        include: { service: true },
        orderBy: { sortOrder: "asc" },
      },
      media: {
        include: { media: true },
        orderBy: { sortOrder: "asc" },
      },
    },
  });
}

export async function getRelatedProjects(projectId: string) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: { services: true },
  });
  if (!project) return [];

  const serviceIds = project.services.map((service) => service.serviceId);
  const or: Prisma.ProjectWhereInput[] = [];
  if (serviceIds.length) {
    or.push({ services: { some: { serviceId: { in: serviceIds } } } });
  }
  if (project.clientName) {
    or.push({ clientName: project.clientName });
  }

  return prisma.project.findMany({
    where: {
      id: { not: projectId },
      published: true,
      status: { not: "ARCHIVED" },
      ...(or.length ? { OR: or } : {}),
    },
    include: listInclude,
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    take: 3,
  });
}
