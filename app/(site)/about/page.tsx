import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { SectionHeading } from "@/components/section-heading";
import { SourceNote } from "@/components/source-note";
import {
  getMetrics,
  getPageContent,
  getServices,
  getSiteSettings,
  getTeam,
} from "@/lib/content";
import { paragraphs } from "@/lib/format";
import { absoluteUrl, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About EEPL",
  description:
    "Who Elements Electromech Pvt. Ltd. is, how the company describes its MEP capability, its vision, mission, management team and project organisation.",
  alternates: { canonical: absoluteUrl("/about") },
};

export const revalidate = 300;

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default async function AboutPage() {
  const [content, team, metrics, services, settings] = await Promise.all([
    getPageContent(),
    getTeam(),
    getMetrics(),
    getServices(),
    getSiteSettings(),
  ]);

  const about = content["about.intro"]?.body ?? "";
  const management = content["about.projectManagement"]?.body ?? "";
  const locations =
    settings["org.profileLocations"] || site.profileLocations.join("; ");

  return (
    <>
      <PageHero
        eyebrow="About EEPL"
        title="An MEP contractor built around its engineering team."
        intro="Elements Electromech Pvt. Ltd. was incorporated by professionals seeking to raise the standard of MEP delivery. This page uses the company's own description and clearly dates time-sensitive figures."
        aside={
          <div className="space-y-5 text-sm">
            <div>
              <p className="text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-muted">
                Profile locations
              </p>
              <p className="mt-2 text-ink">{locations}</p>
            </div>
            <div>
              <p className="text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-muted">
                Source
              </p>
              <p className="mt-2 text-ink">{site.sourceLabel}</p>
            </div>
            <SourceNote>
              The profile names locations only. No street address, registration number or
              certification number has been supplied.
            </SourceNote>
          </div>
        }
      />

      <section className="container-x py-14 md:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="eyebrow">Company description</p>
            <h2 className="mt-3 text-3xl leading-tight sm:text-4xl">
              What EEPL says about itself
            </h2>
            <div className="prose-site mt-7">
              {paragraphs(about || "Company description pending publication.").map(
                (paragraph) => (
                  <p key={paragraph.slice(0, 48)}>{paragraph}</p>
                ),
              )}
            </div>
          </div>

          <aside className="lg:col-span-5">
            <div className="border border-line bg-white p-6 md:p-7">
              <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-muted">
                Service lines
              </h2>
              <ul className="mt-4 divide-y divide-line/80">
                {services.map((service) => (
                  <li key={service.id}>
                    <Link
                      href={`/services/${service.slug}`}
                      className="flex items-center justify-between gap-4 py-3 text-sm font-semibold text-ink hover:text-orange-dark"
                    >
                      {service.name}
                      <span aria-hidden="true" className="text-line">
                        →
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <p className="mt-4 text-xs leading-5 text-muted">
              Each service is presented separately. Project records only list the services
              supplied in the source, and not every service applies to every project.
            </p>
          </aside>
        </div>
      </section>

      <section className="border-y border-line bg-paper-deep">
        <div className="container-x grid gap-5 py-14 md:py-20 lg:grid-cols-2">
          <figure className="border border-line bg-white p-7 md:p-9">
            <div aria-hidden="true" className="mb-6 h-1 w-12 bg-orange" />
            <p className="eyebrow">Vision</p>
            <blockquote className="mt-4 font-display text-[1.7rem] leading-snug text-ink">
              “{content["vision"]?.body ?? "Vision statement pending publication."}”
            </blockquote>
          </figure>
          <figure className="border border-line bg-white p-7 md:p-9">
            <div aria-hidden="true" className="mb-6 h-1 w-12 bg-blue" />
            <p className="eyebrow">Mission</p>
            <div className="mt-4 space-y-4">
              {paragraphs(
                content["mission"]?.body ?? "Mission statement pending publication.",
              ).map((paragraph) => (
                <blockquote
                  key={paragraph.slice(0, 40)}
                  className="font-display text-lg leading-relaxed text-ink"
                >
                  “{paragraph}”
                </blockquote>
              ))}
            </div>
          </figure>
        </div>
      </section>

      <section className="container-x py-14 md:py-20" aria-labelledby="management-heading">
        <div id="management-heading">
          <SectionHeading
            eyebrow="Management team"
            title="Named leadership from the company profile."
            description="Bios are reproduced from the profile. Titles, portraits and additional credentials were not supplied, so neutral initials are used until authentic photographs and titles are provided."
          />
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {team.length ? (
            team.map((member) => (
              <article key={member.id} className="border border-line bg-white p-6">
                <div
                  aria-hidden="true"
                  className="grid h-14 w-14 place-items-center rounded-full border border-line bg-paper-deep font-display text-lg text-ink"
                >
                  {initials(member.name)}
                </div>
                <h3 className="mt-5 text-xl text-ink">{member.name}</h3>
                {member.role && (
                  <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-orange-dark">
                    {member.role}
                  </p>
                )}
                <p className="mt-3 text-sm leading-6 text-muted">{member.bio}</p>
              </article>
            ))
          ) : (
            <p className="border border-line bg-white p-6 text-sm text-muted">
              Management profiles are being reviewed.
            </p>
          )}
        </div>
        <p className="mt-5 text-xs text-muted">
          Profiles: {site.sourceLabel}. Portraits were not included in the source material.
        </p>
      </section>

      <section className="border-t border-line bg-ink text-white">
        <div className="container-x py-14 md:py-20">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="eyebrow eyebrow-inverse">Project management & workforce</p>
              <h2 className="mt-3 text-3xl leading-tight sm:text-4xl">
                Coordinators, procurement and an in-house drawing facility.
              </h2>
              <div className="prose-site mt-7">
                {paragraphs(management || "Team information pending publication.").map(
                  (paragraph) => (
                    <p key={paragraph.slice(0, 48)} className="text-white/65">
                      {paragraph}
                    </p>
                  ),
                )}
              </div>
              <p className="mt-6 text-xs leading-5 text-white/60">
                Workforce and staffing counts are profile-era figures, dated 6 November
                2026. They are not presented as current headcount.
              </p>
            </div>

            <div className="lg:col-span-5">
              <dl className="grid gap-px overflow-hidden border border-white/15 bg-white/15">
                {metrics.map((metric) => (
                  <div key={metric.id} className="bg-ink p-5">
                    <dt className="text-sm font-semibold text-white/75">{metric.label}</dt>
                    <dd className="mt-2 font-display text-3xl text-white">{metric.value}</dd>
                    {metric.note && (
                      <p className="mt-2 text-xs leading-5 text-white/60">{metric.note}</p>
                    )}
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-xs leading-5 text-white/60">
                Source: {site.sourceLabel}. Figures are editable in the admin area and
                should be refreshed by EEPL.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-x flex flex-col gap-5 py-12 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-2xl text-sm leading-6 text-muted">
          Want to understand how these commitments show up on site? Read the HSE and
          quality policies, or review projects by service.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/hse" className="btn-outline">
            HSE policy
          </Link>
          <Link href="/quality" className="btn-outline">
            Quality policy
          </Link>
          <Link href="/contact" className="btn-primary">
            Start an enquiry
          </Link>
        </div>
      </section>
    </>
  );
}
