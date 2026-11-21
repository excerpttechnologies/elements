import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/page-hero";
import { ProjectCard } from "@/components/project-card";
import { SourceNote } from "@/components/source-note";
import { getServiceBySlug } from "@/lib/content";
import { paragraphs } from "@/lib/format";
import { absoluteUrl, site } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) return { title: "Service not found" };
  return {
    title: service.seoTitle || service.name,
    description: service.seoDescription || service.summary,
    alternates: { canonical: absoluteUrl(`/services/${service.slug}`) },
  };
}

export const revalidate = 300;

export default async function ServiceDetailPage({ params }: Props) {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) notFound();

  const projects = service.projects.map((entry) => entry.project);

  return (
    <>
      <PageHero
        eyebrow="Service line"
        title={service.name}
        intro={service.summary}
        aside={
          <div className="space-y-4">
            <p className="text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-muted">
              Scope note
            </p>
            <p className="text-sm leading-6 text-ink-muted">
              This page describes a company-level service line, not a guarantee that the
              service applies to every project. Project tags reflect the source profile.
            </p>
            <Link href="/contact" className="btn-primary">
              Enquire about this service
            </Link>
          </div>
        }
      />

      <div className="container-x py-14 md:py-20">
        <nav aria-label="Breadcrumb" className="mb-8 text-xs text-muted">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="hover:text-ink">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/services" className="hover:text-ink">
                Services
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-ink">
              {service.name}
            </li>
          </ol>
        </nav>

        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="prose-site">
              {paragraphs(service.body).map((paragraph) => (
                <p key={paragraph.slice(0, 48)}>{paragraph}</p>
              ))}
            </div>
            <div className="mt-7">
              <SourceNote>
                Source: {site.sourceLabel}. This description has been limited to what the
                profile states about the service. EEPL can expand it through the admin area
                once verified technical scope is supplied.
              </SourceNote>
            </div>
          </div>

          <aside className="lg:col-span-5">
            <div className="border border-line bg-white p-6">
              <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-muted">
                In this service line
              </h2>
              <dl className="mt-4 space-y-4 text-sm">
                <div>
                  <dt className="font-semibold text-ink">Projects tagged</dt>
                  <dd className="mt-1 text-muted">
                    {service.projects.length} published project
                    {service.projects.length === 1 ? "" : "s"} list this service.
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-ink">Status</dt>
                  <dd className="mt-1 text-muted">
                    {service.published ? "Published" : "Draft"}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-ink">Scope caveat</dt>
                  <dd className="mt-1 text-muted">
                    Fire alarm, voice evacuation and swimming pool works are listed as
                    separate services; they are not folded into fire protection.
                  </dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>

        <section className="mt-16" aria-labelledby="service-projects">
          <div className="flex flex-col gap-3 border-t border-line pt-8 sm:flex-row sm:items-end sm:justify-between">
            <h2 id="service-projects" className="text-2xl">
              Projects listing this service
            </h2>
            <Link href={`/projects?service=${service.slug}`} className="text-link">
              Filter all projects <span aria-hidden="true">→</span>
            </Link>
          </div>

          {projects.length ? (
            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {projects.slice(0, 6).map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          ) : (
            <p className="mt-6 border border-line bg-white p-6 text-sm text-muted">
              No published project currently lists this service. The service remains part
              of EEPL&apos;s stated company capability.
            </p>
          )}
        </section>
      </div>
    </>
  );
}
