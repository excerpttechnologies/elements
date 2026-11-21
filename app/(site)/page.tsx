import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ClientsShowcase } from "@/components/clients-showcase";
import { ProjectCard } from "@/components/project-card";
import { SectionHeading } from "@/components/section-heading";
import { SourceNote } from "@/components/source-note";
import {
  getClients,
  getFeaturedProjects,
  getMetrics,
  getPageContent,
  getPolicyCommitments,
  getServices,
} from "@/lib/content";
import { paragraphs } from "@/lib/format";
import { getHomePage } from "@/lib/cms";
import { PageSections } from "@/components/page-sections";
import { absoluteUrl, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "MEP contracting — plumbing, fire protection and fire alarm",
  description: site.defaultDescription,
  alternates: { canonical: absoluteUrl("/") },
  openGraph: {
    title: `${site.legalName} — MEP contracting`,
    description: site.defaultDescription,
    url: absoluteUrl("/"),
  },
};

export const revalidate = 300;

export default async function HomePage() {
  const page = await getHomePage();
  if (page) {
    return <PageSections sections={page.sections} />;
  }
  return <LegacyHomePage />;
}

async function LegacyHomePage() {
  const [content, services, metrics, projects, clients, hse, quality] =
    await Promise.all([
      getPageContent(),
      getServices(),
      getMetrics(),
      getFeaturedProjects(),
      getClients(),
      getPolicyCommitments("HSE"),
      getPolicyCommitments("QUALITY"),
    ]);

  const heroProject =
    projects.find(
      (project) =>
        project.media[0]?.media &&
        (project.media[0].media.height ?? 0) > (project.media[0].media.width ?? 0),
    ) ?? projects.find((project) => project.media[0]?.media);

  const heroMedia = heroProject?.media[0]?.media;

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.legalName,
    url: absoluteUrl("/"),
    logo: absoluteUrl(site.logo),
    description: site.defaultDescription,
    areaServed: site.profileLocations.map((name) => ({ "@type": "City", name })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <section className="relative overflow-hidden bg-ink text-white">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,.25) 1px, transparent 1px)",
            backgroundSize: "96px 96px",
          }}
        />
        <div className="container-x relative grid gap-12 py-14 lg:grid-cols-12 lg:gap-10 lg:py-24">
          <div className="lg:col-span-7">
            <p className="eyebrow eyebrow-inverse">
              <span
                aria-hidden="true"
                className="mr-2 inline-block h-1.5 w-1.5 translate-y-[-2px] bg-amber"
              />
              EEPL · MEP contracting · Mumbai · Bengaluru
            </p>
            <h1 className="mt-6 max-w-3xl text-[2.75rem] leading-[1.02] sm:text-6xl lg:text-[4.6rem]">
              The engineering behind buildings that work.
            </h1>
            <p className="mt-7 max-w-xl text-[1.02rem] leading-7 text-white/70">
              {content["home.intro"]?.body ??
                site.defaultDescription}
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/contact" className="btn-primary">
                Discuss a project
              </Link>
              <Link href="/projects" className="btn-inverse">
                Explore the project catalogue
              </Link>
            </div>
            <div className="mt-10 max-w-xl border-t border-white/15 pt-5">
              <p className="text-xs leading-5 text-white/55">
                Company and project information is sourced from the{" "}
                {site.sourceLabel.toLowerCase()}. Figures and statuses are shown as
                stated at that date, not as current claims.
              </p>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative ml-auto max-w-[460px]">
              <div
                aria-hidden="true"
                className="absolute -left-3 -top-3 h-20 w-20 border-l border-t border-amber/70"
              />
              <div className="relative aspect-[4/5] overflow-hidden border border-white/20 bg-ink-soft">
                {heroMedia ? (
                  <Image
                    src={heroMedia.url}
                    alt={heroMedia.alt}
                    fill
                    priority
                    sizes="(min-width: 1024px) 460px, 100vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center px-8 text-center text-sm text-white/60">
                    Project photography is being catalogued.
                  </div>
                )}
                {heroProject && (
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/95 via-ink/60 to-transparent p-5 pt-16">
                    <p className="text-[0.62rem] uppercase tracking-[0.18em] text-white/55">
                      From the project photo pages
                    </p>
                    <p className="mt-1 text-sm font-semibold text-white">
                      {heroProject.name}
                      {heroProject.location ? `, ${heroProject.location}` : ""}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="profile-figures" className="border-b border-line bg-white">
        <div className="container-x py-10 md:py-12">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
            <h2
              id="profile-figures"
              className="font-sans text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-muted"
            >
              The company at a glance
            </h2>
            <p className="text-xs text-muted">
              As stated in the {site.sourceLabel.toLowerCase()}
            </p>
          </div>

          <dl className="mt-7 grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {metrics.length ? (
              metrics.map((metric) => (
                <div key={metric.id} className="bg-paper p-5 md:p-6">
                  <dt className="text-sm font-semibold text-ink">{metric.label}</dt>
                  <dd className="mt-3 font-display text-4xl leading-none text-ink">
                    {metric.value}
                  </dd>
                  {metric.note && (
                    <p className="mt-3 text-xs leading-5 text-muted">{metric.note}</p>
                  )}
                </div>
              ))
            ) : (
              <div className="bg-paper p-6 text-sm text-muted sm:col-span-2 lg:col-span-4">
                Company figures are being reviewed and will be published here.
              </div>
            )}
          </dl>
        </div>
      </section>

      <section className="container-x py-16 md:py-20" aria-labelledby="services-heading">
        <div id="services-heading">
          <SectionHeading
            eyebrow="Service lines"
            title="Five disciplines, kept distinct."
            description="EEPL's profile names plumbing/PHE, fire protection/fire fighting, fire alarm, voice evacuation and swimming pool works. Each project below states only the services supplied in the source."
            action={{ href: "/services", label: "All services" }}
          />
        </div>

        <div className="mt-10 border-t border-line">
          {services.length ? (
            services.map((service, index) => (
              <Link
                key={service.id}
                href={`/services/${service.slug}`}
                className="group grid gap-3 border-b border-line py-6 transition-colors hover:bg-white md:grid-cols-12 md:items-center md:gap-6 md:px-4"
              >
                <span className="font-mono text-xs text-muted md:col-span-1">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="text-xl text-ink md:col-span-4 group-hover:text-orange-dark">
                  {service.name}
                </h3>
                <p className="max-w-2xl text-sm leading-6 text-muted md:col-span-6">
                  {service.summary}
                </p>
                <span
                  aria-hidden="true"
                  className="hidden text-right text-lg text-line transition-all group-hover:translate-x-1 group-hover:text-orange md:col-span-1 md:block"
                >
                  →
                </span>
              </Link>
            ))
          ) : (
            <p className="border-b border-line py-8 text-sm text-muted">
              Service information is being updated.
            </p>
          )}
        </div>
      </section>

      <section className="border-y border-line bg-paper-deep" aria-labelledby="projects-heading">
        <div className="container-x py-16 md:py-20">
          <div id="projects-heading">
            <SectionHeading
              eyebrow="Selected projects"
              title="Work across residential, commercial and institutional sites."
              description="A database-driven selection from the profile's completed and ongoing lists. Status is source-dated and marked accordingly."
              action={{ href: "/projects", label: "Browse the project catalogue" }}
            />
          </div>

          {projects.length ? (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {projects.slice(0, 3).map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          ) : (
            <p className="mt-10 border border-line bg-paper p-6 text-sm text-muted">
              No featured projects are published yet. Visit the project catalogue to see
              all published records.
            </p>
          )}

          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <SourceNote>
              Project records and photographs are from the {site.sourceLabel.toLowerCase()}.
              “Ongoing” projects had that status on 6 November 2026 and have not been
              confirmed as current.
            </SourceNote>
            <Link href="/projects" className="btn-dark shrink-0">
              View the catalogue
            </Link>
          </div>
        </div>
      </section>

      <section className="container-x py-16 md:py-20" aria-labelledby="about-heading">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="eyebrow">About EEPL</p>
            <h2 id="about-heading" className="mt-3 text-3xl leading-tight sm:text-4xl">
              Built around disciplined delivery.
            </h2>
            <div className="prose-site mt-6">
              {paragraphs(
                content["about.intro"]?.body ??
                  "EEPL's company description is being updated.",
              )
                .slice(0, 3)
                .map((paragraph) => (
                  <p key={paragraph.slice(0, 40)}>{paragraph}</p>
                ))}
            </div>
            <Link href="/about" className="text-link mt-7">
              More about the company <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="lg:col-span-5">
            <figure className="border border-line bg-white p-7 md:p-8">
              <div aria-hidden="true" className="mb-6 h-1 w-12 bg-orange" />
              <blockquote className="font-display text-2xl leading-snug text-ink">
                “{content["vision"]?.body ?? "Vision statement pending publication."}”
              </blockquote>
              <figcaption className="mt-6 text-[0.68rem] uppercase tracking-[0.16em] text-muted">
                Vision · {site.sourceLabel}
              </figcaption>
            </figure>
            <div className="mt-4 border border-line bg-paper-warm p-5">
              <p className="text-sm font-semibold text-ink">
                In-house shop-drawing design facility
              </p>
              <p className="mt-2 text-xs leading-5 text-muted">
                A full-fledged procurement team plans company and project resource needs,
                with senior managers and coordinators overseeing work against schedules.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-ink text-white" aria-labelledby="policies-heading">
        <div className="container-x py-16 md:py-20">
          <SectionHeading
            eyebrow="HSE & quality"
            title="Commitments that govern the work."
            description="Policy statements are reproduced from the company profile. They describe commitments and goals — not third-party certification."
            inverse
          />
          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            <article className="border border-white/15 bg-white/[0.04] p-6 md:p-8">
              <h3 id="policies-heading" className="text-2xl text-white">
                Health, safety & environment
              </h3>
              <ul className="mt-5 space-y-4">
                {hse.slice(0, 3).map((item) => (
                  <li key={item.id} className="flex gap-3 text-sm leading-6 text-white/70">
                    <span aria-hidden="true" className="mt-2 h-1 w-4 shrink-0 bg-amber" />
                    {item.text}
                  </li>
                ))}
              </ul>
              <Link href="/hse" className="btn-inverse mt-7">
                Read the HSE policy
              </Link>
            </article>

            <article className="border border-white/15 bg-white/[0.04] p-6 md:p-8">
              <h3 className="text-2xl text-white">Quality</h3>
              <ul className="mt-5 space-y-4">
                {quality.slice(0, 3).map((item) => (
                  <li key={item.id} className="flex gap-3 text-sm leading-6 text-white/70">
                    <span aria-hidden="true" className="mt-2 h-1 w-4 shrink-0 bg-blue" />
                    {item.text}
                  </li>
                ))}
              </ul>
              <Link href="/quality" className="btn-inverse mt-7">
                Read the quality policy
              </Link>
            </article>
          </div>
          <p className="mt-6 max-w-3xl text-xs leading-5 text-white/60">
            The quality policy states a goal of meeting ISO-compliant management-system
            requirements. EEPL has not supplied an ISO certificate number, and this site
            does not claim ISO certification.
          </p>
        </div>
      </section>

      <ClientsShowcase
        clients={clients}
        action={{ href: "/clients", label: "See the full list" }}
        note={content["clients.note"]?.body}
      />

      <section className="border-t border-line bg-orange-soft/60">
        <div className="container-x grid gap-8 py-14 md:grid-cols-12 md:items-center md:py-16">
          <div className="md:col-span-8">
            <p className="eyebrow">Project enquiries</p>
            <h2 className="mt-3 text-3xl leading-tight sm:text-4xl">
              Have a project with MEP scope?
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-ink-muted">
              Share the location, project type and services you are considering. The team
              will respond using the details you provide.
            </p>
          </div>
          <div className="md:col-span-4 md:text-right">
            <Link href="/contact" className="btn-primary">
              Start an enquiry
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
