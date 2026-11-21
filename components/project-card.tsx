import Image from "next/image";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { StatusBadge } from "@/components/status-badge";

export type ProjectCardData = Prisma.ProjectGetPayload<{
  include: {
    services: { include: { service: true } };
    media: { include: { media: true } };
  };
}>;

export function ProjectCard({
  project,
  priority = false,
}: {
  project: ProjectCardData;
  priority?: boolean;
}) {
  const image = project.media[0]?.media;
  return (
    <article className="card-lift group flex h-full flex-col border border-line bg-white">
      <Link
        href={`/projects/${project.slug}`}
        className="flex h-full flex-col focus-visible:outline-offset-[-3px]"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-paper-deep">
          {image ? (
            <Image
              src={image.url}
              alt={image.alt}
              fill
              priority={priority}
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="rule-grid flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
              <span className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-muted">
                Photograph not supplied
              </span>
              <span className="text-xs text-muted/70">
                Image will be added when verified
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-start justify-between gap-3">
            <p className="eyebrow leading-4">
              {project.projectType ?? "Project"}
            </p>
            <StatusBadge status={project.status} />
          </div>

          <h3 className="mt-3 text-xl leading-snug text-ink group-hover:text-orange-dark">
            {project.name}
          </h3>
          <p className="mt-2 text-sm text-muted">
            {[project.location, project.clientName].filter(Boolean).join(" · ")}
          </p>

          {project.services.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Services">
              {project.services.slice(0, 3).map(({ service }) => (
                <li
                  key={service.id}
                  className="border border-line/80 bg-paper px-2 py-1 text-[0.64rem] font-medium text-ink-muted"
                >
                  {service.name}
                </li>
              ))}
            </ul>
          )}

          <span className="mt-auto flex items-center gap-2 pt-5 text-sm font-semibold text-ink">
            View project
            <span
              aria-hidden="true"
              className="transition-transform group-hover:translate-x-1"
            >
              →
            </span>
          </span>
        </div>
      </Link>
    </article>
  );
}
