import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { SourceNote } from "@/components/source-note";
import { getPageContent, getServices } from "@/lib/content";
import { absoluteUrl, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Services",
  description:
    "EEPL service lines: plumbing and PHE, fire protection and fire fighting, fire alarm, voice evacuation and swimming pool works.",
  alternates: { canonical: absoluteUrl("/services") },
};

export const revalidate = 300;

export default async function ServicesPage() {
  const [services, content] = await Promise.all([getServices(), getPageContent()]);

  return (
    <>
      <PageHero
        eyebrow="Services"
        title="MEP service lines, described without overreach."
        intro="The company profile names five service areas. Each is presented separately here so project scope is never inferred from a general capability."
        aside={
          <SourceNote>
            Service descriptions are based on the {site.sourceLabel.toLowerCase()}. No
            code-compliance guarantee, certification or technical scope beyond the source
            is claimed.
          </SourceNote>
        }
      />

      <section className="container-x py-14 md:py-20">
        <div className="border-t border-line">
          {services.map((service, index) => (
            <article
              key={service.id}
              className="grid gap-5 border-b border-line py-8 md:grid-cols-12 md:gap-8"
            >
              <div className="md:col-span-1">
                <span className="font-mono text-xs text-muted">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <div className="md:col-span-7">
                <h2 className="text-2xl text-ink md:text-3xl">{service.name}</h2>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
                  {service.summary}
                </p>
                <div className="prose-site mt-5 max-w-2xl">
                  {service.body
                    .split(/\n{2,}/)
                    .slice(0, 2)
                    .map((paragraph) => (
                      <p key={paragraph.slice(0, 40)} className="text-sm leading-6">
                        {paragraph}
                      </p>
                    ))}
                </div>
              </div>
              <div className="flex items-start md:col-span-4 md:justify-end">
                <Link href={`/services/${service.slug}`} className="btn-outline">
                  Explore {service.name}
                </Link>
              </div>
            </article>
          ))}
        </div>

        {!services.length && (
          <p className="border border-line bg-white p-6 text-sm text-muted">
            Service information is being updated. Please check back shortly.
          </p>
        )}

        <div className="mt-10 grid gap-8 border border-line bg-white p-6 md:grid-cols-12 md:p-8">
          <div className="md:col-span-7">
            <p className="eyebrow">Scope discipline</p>
            <h2 className="mt-3 text-2xl">One company, distinct scopes.</h2>
            <p className="mt-3 text-sm leading-6 text-muted">
              Plumbing/PHE, fire protection/fire fighting, fire alarm, voice evacuation and
              swimming pool works are kept separate throughout the site. A project is
              tagged with a service only where the company profile lists that service.
            </p>
            <p className="mt-3 text-sm leading-6 text-muted">
              {content["projects.note"]?.body}
            </p>
          </div>
          <div className="md:col-span-5 md:border-l md:border-line md:pl-8">
            <p className="text-sm font-semibold text-ink">Considering a project?</p>
            <p className="mt-2 text-sm leading-6 text-muted">
              Tell us the location, project type and the services you need priced or
              coordinated.
            </p>
            <Link href="/contact" className="btn-primary mt-5">
              Start an enquiry
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
