import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/page-hero";
import { ProjectCard } from "@/components/project-card";
import { SourceNote } from "@/components/source-note";
import { StatusBadge, VerificationBadge } from "@/components/status-badge";
import { formatProfileDate, paragraphs } from "@/lib/format";
import { site } from "@/lib/site";
import { getProjectBySlug, getRelatedProjects } from "@/lib/projects";
import { absoluteUrl } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Project not found" };
  const description = [
    project.projectType,
    project.location,
    project.clientName ? `Client: ${project.clientName}` : null,
    "Source-dated EEPL project record from the company profile of 6 November 2026.",
  ]
    .filter(Boolean)
    .join(" · ");
  const image = project.media[0]?.media;
  return {
    title: project.seoTitle || project.name,
    description: project.seoDescription || description,
    alternates: { canonical: absoluteUrl(`/projects/${project.slug}`) },
    openGraph: {
      title: project.name,
      description,
      url: absoluteUrl(`/projects/${project.slug}`),
      images: image ? [{ url: image.url, alt: image.alt }] : undefined,
    },
  };
}

export const revalidate = 300;

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const related = await getRelatedProjects(project.id);
  const sourceDate = formatProfileDate(project.sourceDate);
  const mainImage = project.media[0]?.media;
  const gallery = project.media.slice(1);

  return (
    <>
      <PageHero
        eyebrow="Project record"
        title={project.name}
        intro={[project.projectType, project.location].filter(Boolean).join(" · ")}
        aside={
          <div className="space-y-4">
            <StatusBadge status={project.status} />
            <p className="text-sm leading-6 text-ink-muted">
              {project.status === "ONGOING"
                ? "This project was listed as ongoing in the company profile dated 6 November 2026. Current status has not been confirmed."
                : "This record is reproduced from the company profile and has not been independently verified."}
            </p>
            <Link href="/contact" className="btn-primary">
              Enquire about a similar scope
            </Link>
          </div>
        }
      />

      <div className="container-x py-12 md:py-16">
        <nav aria-label="Breadcrumb" className="mb-8 text-xs text-muted">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="hover:text-ink">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/projects" className="hover:text-ink">
                Projects
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-ink">
              {project.name}
            </li>
          </ol>
        </nav>

        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="relative aspect-[16/10] overflow-hidden border border-line bg-paper-deep">
              {mainImage ? (
                <Image
                  src={mainImage.url}
                  alt={mainImage.alt}
                  fill
                  priority
                  sizes="(min-width: 1024px) 66vw, 100vw"
                  className="object-cover"
                />
              ) : (
                <div className="rule-grid flex h-full flex-col items-center justify-center gap-2 px-8 text-center">
                  <p className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-muted">
                    Photograph not supplied
                  </p>
                  <p className="max-w-sm text-xs leading-5 text-muted/80">
                    A verified project photograph has not been published for this record.
                  </p>
                </div>
              )}
            </div>
            {project.media[0]?.caption && (
              <p className="mt-2 text-xs text-muted">
                {project.media[0].caption} · Photo caption from the company profile
              </p>
            )}

            {gallery.length > 0 && (
              <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                {gallery.map((entry) => (
                  <li key={entry.id}>
                    <div className="relative aspect-[4/3] overflow-hidden border border-line bg-paper-deep">
                      <Image
                        src={entry.media.url}
                        alt={entry.media.alt}
                        fill
                        sizes="(min-width: 640px) 33vw, 100vw"
                        className="object-cover"
                      />
                    </div>
                    {entry.caption && (
                      <p className="mt-1.5 text-xs text-muted">{entry.caption}</p>
                    )}
                  </li>
                ))}
              </ul>
            )}

            <section className="mt-10" aria-labelledby="project-details">
              <h2 id="project-details" className="text-2xl">
                Project record
              </h2>
              {project.description ? (
                <div className="prose-site mt-4">
                  {paragraphs(project.description).map((paragraph) => (
                    <p key={paragraph.slice(0, 48)}>{paragraph}</p>
                  ))}
                </div>
              ) : (
                <p className="mt-4 max-w-2xl text-sm leading-6 text-muted">
                  The company profile supplies the project name, type, services and client
                  for this record, but no narrative description. Additional detail can be
                  added by EEPL in the admin area once verified.
                </p>
              )}
              <div className="mt-6">
                <SourceNote>
                  Source: {site.sourceLabel}.
                  {sourceDate ? ` Project record dated ${sourceDate}.` : ""} This page
                  intentionally omits outcomes, performance metrics and client quotations
                  that were not supplied.
                </SourceNote>
              </div>
            </section>
          </div>

          <aside className="lg:col-span-4">
            <div className="border border-line bg-white">
              <div className="border-b border-line p-5">
                <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-muted">
                  Project facts
                </h2>
              </div>
              <dl className="divide-y divide-line/80 text-sm">
                {[
                  ["Client", project.clientName],
                  ["Location", project.location],
                  ["Project type", project.projectType],
                  ["Status", project.status === "ONGOING" ? "Ongoing (as at 6 Nov 2026)" : project.status === "COMPLETED" ? "Completed" : project.status === "ON_HOLD" ? "On hold" : "Archived"],
                  ["Source date", sourceDate],
                ].map(([label, value]) =>
                  value ? (
                    <div key={label} className="px-5 py-3.5">
                      <dt className="text-[0.66rem] font-semibold uppercase tracking-[0.12em] text-muted">
                        {label}
                      </dt>
                      <dd className="mt-1 text-ink">{value}</dd>
                    </div>
                  ) : null,
                )}
                <div className="px-5 py-3.5">
                  <dt className="text-[0.66rem] font-semibold uppercase tracking-[0.12em] text-muted">
                    Services
                  </dt>
                  <dd className="mt-2 flex flex-wrap gap-1.5">
                    {project.services.length ? (
                      project.services.map(({ service }) => (
                        <Link
                          key={service.id}
                          href={`/services/${service.slug}`}
                          className="border border-line bg-paper px-2 py-1 text-xs font-medium text-ink-muted hover:border-orange hover:text-orange-dark"
                        >
                          {service.name}
                        </Link>
                      ))
                    ) : (
                      <span className="text-xs text-muted">
                        {project.sourceServices
                          ? `Source lists “${project.sourceServices}” only.`
                          : "No service line assigned."}
                      </span>
                    )}
                  </dd>
                </div>
                <div className="px-5 py-3.5">
                  <dt className="text-[0.66rem] font-semibold uppercase tracking-[0.12em] text-muted">
                    Verification
                  </dt>
                  <dd className="mt-2">
                    <VerificationBadge status={project.verificationStatus} />
                    {project.verificationNotes && (
                      <p className="mt-2 text-xs leading-5 text-muted">
                        {project.verificationNotes}
                      </p>
                    )}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-4 border border-line bg-orange-soft/60 p-5">
              <p className="text-sm font-semibold text-ink">Planning something similar?</p>
              <p className="mt-2 text-xs leading-5 text-ink-muted">
                Include the project location and the MEP services you are considering.
              </p>
              <Link href="/contact" className="btn-primary mt-4 w-full">
                Start an enquiry
              </Link>
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <section className="mt-16 border-t border-line pt-10" aria-labelledby="related-projects">
            <div className="flex items-end justify-between gap-4">
              <h2 id="related-projects" className="text-2xl">
                Related projects
              </h2>
              <Link href="/projects" className="text-link">
                All projects <span aria-hidden="true">→</span>
              </Link>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ProjectCard key={item.id} project={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
