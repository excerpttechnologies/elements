import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/page-hero";
import { StatusBadge } from "@/components/status-badge";
import { requirePermission } from "@/lib/admin-access";
import { prisma } from "@/lib/db";
import { formatProfileDate, paragraphs } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Project preview",
  robots: { index: false, follow: false, nocache: true },
};

export default async function ProjectPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePermission("projects.manage");
  const { id } = await params;
  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      media: { include: { media: true }, orderBy: { sortOrder: "asc" } },
      services: { include: { service: true } },
      updatedBy: { select: { email: true } },
    },
  });
  if (!project) notFound();

  return (
    <>
      <div className="bg-amber px-4 py-2 text-center text-xs font-semibold text-ink">
        Private project preview · {project.published ? "published" : "not published"} ·{" "}
        <Link href={`/admin/projects/${project.id}`} className="underline underline-offset-2">
          Return to editor
        </Link>
      </div>
      <PageHero
        eyebrow="Project preview"
        title={project.name}
        intro={[project.projectType, project.location].filter(Boolean).join(" · ")}
        aside={
          <div className="space-y-3">
            <StatusBadge status={project.status} />
            {project.media[0]?.media && (
              <div className="relative aspect-[4/3] overflow-hidden border border-line bg-paper-deep">
                <Image
                  src={project.media[0].media.url}
                  alt={project.media[0].media.alt}
                  fill
                  sizes="400px"
                  className="object-cover"
                />
              </div>
            )}
          </div>
        }
      />
      <div className="container-x grid gap-10 py-12 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="prose-site">
            {paragraphs(project.description ?? "No narrative description has been added.").map(
              (paragraph) => (
                <p key={paragraph.slice(0, 40)}>{paragraph}</p>
              ),
            )}
          </div>
          {project.media.length > 1 && (
            <ul className="mt-8 grid gap-4 sm:grid-cols-2">
              {project.media.slice(1).map((entry) => (
                <li key={entry.id}>
                  <div className="relative aspect-[4/3] overflow-hidden border border-line">
                    <Image
                      src={entry.media.url}
                      alt={entry.media.alt}
                      fill
                      sizes="(min-width: 640px) 40vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                  {entry.caption && <p className="mt-1 text-xs text-muted">{entry.caption}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
        <aside className="lg:col-span-4">
          <dl className="divide-y divide-line border border-line bg-white text-sm">
            {[
              ["Client", project.clientName],
              ["Location", project.location],
              ["Project type", project.projectType],
              ["Source date", formatProfileDate(project.sourceDate)],
              ["Services", project.services.map((entry) => entry.service.name).join(", ")],
              ["Last edited by", project.updatedBy?.email],
            ].map(([label, value]) => (
              <div key={label} className="px-4 py-3">
                <dt className="text-[0.62rem] font-semibold uppercase tracking-[0.1em] text-muted">
                  {label}
                </dt>
                <dd className="mt-1 text-ink-muted">{value || "—"}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </>
  );
}
