import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { Pagination } from "@/components/pagination";
import { ProjectCard } from "@/components/project-card";
import { ProjectFilters } from "@/components/project-filters";
import { SourceNote } from "@/components/source-note";
import {
  getArchiveMedia,
  getPageContent,
  getProjectCount,
} from "@/lib/content";
import {
  getProjectFilterOptions,
  getProjects,
  parseProjectFilters,
} from "@/lib/projects";
import { absoluteUrl, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Browse EEPL's profile-era project catalogue by name, client, location, service and status. Records are source-dated 6 November 2026.",
  alternates: { canonical: absoluteUrl("/projects") },
};

export const revalidate = 300;

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ProjectsPage({ searchParams }: Props) {
  const params = await searchParams;
  const filters = parseProjectFilters(params);
  const [{ projects, total, page, pageCount }, options, archive, count, content] =
    await Promise.all([
      getProjects(filters),
      getProjectFilterOptions(),
      getArchiveMedia(),
      getProjectCount(),
      getPageContent(),
    ]);

  return (
    <>
      <PageHero
        eyebrow="Project catalogue"
        title="Projects, with their source and status intact."
        intro="Search and filter the completed and ongoing projects listed in the company profile. Status is shown as at 6 November 2026 and flagged for verification where the source called a project ongoing."
        aside={
          <div className="space-y-4 text-sm">
            <p className="text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-muted">
              In the catalogue
            </p>
            <p className="font-display text-4xl text-ink">{count}</p>
            <p className="text-muted">
              published project records, each with its source date and verification state.
            </p>
            <SourceNote>
              Client names appear as listed. No endorsement or current contract is implied.
            </SourceNote>
          </div>
        }
      />

      <section className="container-x py-10 md:py-14" aria-labelledby="catalogue-heading">
        <h2 id="catalogue-heading" className="sr-only">
          Search and filter projects
        </h2>
        <ProjectFilters filters={filters} options={options} />

        <div
          role="status"
          aria-live="polite"
          className="mt-6 flex flex-col gap-2 border-b border-line pb-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-sm text-muted">
            {total === 0
              ? "No projects match the selected filters."
              : `Showing ${projects.length} of ${total} matching project${
                  total === 1 ? "" : "s"
                }.`}
          </p>
          <p className="text-xs text-muted">
            Ongoing statuses are as listed on {site.sourceLabel.toLowerCase()}.
          </p>
        </div>

        {projects.length ? (
          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                priority={index < 3}
              />
            ))}
          </div>
        ) : (
          <div className="mt-7 border border-line bg-white p-8 text-center">
            <p className="font-display text-2xl text-ink">No projects found</p>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-muted">
              Try a broader search term or clear one of the filters. The catalogue includes
              completed projects and projects listed as ongoing in the profile.
            </p>
            <Link href="/projects" className="btn-dark mt-6">
              Reset filters
            </Link>
          </div>
        )}

        <Pagination filters={filters} page={page} pageCount={pageCount} total={total} />

        <p className="mt-6 max-w-3xl text-xs leading-5 text-muted">
          {content["projects.note"]?.body}
        </p>
      </section>

      {archive.length > 0 && (
        <section className="border-t border-line bg-paper-deep" aria-labelledby="archive-heading">
          <div className="container-x py-14 md:py-16">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow">Photo archive</p>
                <h2 id="archive-heading" className="mt-2 text-3xl">
                  From the profile&apos;s project photo pages
                </h2>
              </div>
              <p className="max-w-md text-xs leading-5 text-muted">
                Images and captions shown here were supplied in the company profile. They
                are not assigned to catalogue records where the source mapping is not clear.
              </p>
            </div>

            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {archive.map((media) => (
                <li
                  key={media.id}
                  className="relative aspect-[4/3] overflow-hidden border border-line bg-white"
                >
                  <Image
                    src={media.url}
                    alt={media.alt}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                  />
                </li>
              ))}
            </ul>
            <SourceNote className="mt-6">
              Captions are embedded in the alternative text. Seeded source images cannot be
              reassigned to a different project in the admin area without confirmation.
            </SourceNote>
          </div>
        </section>
      )}
    </>
  );
}
