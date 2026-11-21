import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getProjects, parseProjectFilters } from "@/lib/projects";

export const revalidate = 300;

export async function GET(request: NextRequest) {
  const params = Object.fromEntries(new URL(request.url).searchParams.entries());
  const filters = parseProjectFilters(params);
  const result = await getProjects(filters);

  return NextResponse.json(
    {
      data: result.projects.map((project) => ({
        slug: project.slug,
        name: project.name,
        location: project.location,
        projectType: project.projectType,
        client: project.clientName,
        status: project.status,
        services: project.services.map(({ service }) => ({
          slug: service.slug,
          name: service.name,
        })),
        sourceServices: project.sourceServices,
        sourceDate: project.sourceDate,
        verificationStatus: project.verificationStatus,
        image: project.media[0]?.media
          ? {
              url: project.media[0].media.url,
              alt: project.media[0].media.alt,
            }
          : null,
        url: `/projects/${project.slug}`,
      })),
      pagination: {
        page: result.page,
        pageSize: result.pageSize,
        pageCount: result.pageCount,
        total: result.total,
      },
      filters,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    },
  );
}
