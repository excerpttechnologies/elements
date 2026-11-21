import { NextResponse } from "next/server";
import { getProjectBySlug } from "@/lib/projects";

export const revalidate = 300;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  return NextResponse.json(
    {
      data: {
        slug: project.slug,
        name: project.name,
        location: project.location,
        projectType: project.projectType,
        client: project.clientName,
        status: project.status,
        description: project.description,
        sourceServices: project.sourceServices,
        sourceDate: project.sourceDate,
        verificationStatus: project.verificationStatus,
        services: project.services.map(({ service }) => ({
          slug: service.slug,
          name: service.name,
        })),
        images: project.media.map((entry) => ({
          url: entry.media.url,
          alt: entry.media.alt,
          caption: entry.caption,
          width: entry.media.width,
          height: entry.media.height,
        })),
      },
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    },
  );
}
