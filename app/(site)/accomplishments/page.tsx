import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { SourceNote } from "@/components/source-note";
import { VerificationBadge } from "@/components/status-badge";
import { getAccomplishments, getPageContent } from "@/lib/content";
import { absoluteUrl, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Accomplishments",
  description:
    "Recognitions and delivery milestones reproduced from EEPL's company profile, dated 6 November 2026 and subject to verification.",
  alternates: { canonical: absoluteUrl("/accomplishments") },
};

export const revalidate = 300;

export default async function AccomplishmentsPage() {
  const [accomplishments, content] = await Promise.all([
    getAccomplishments(),
    getPageContent(),
  ]);

  return (
    <>
      <PageHero
        eyebrow="Accomplishments"
        title="Recognitions and milestones, as recorded."
        intro="The company profile lists safety recognitions and delivery milestones. They are reproduced with their original context and marked as profile-era claims."
        aside={
          <SourceNote>
            No certificate graphics have been generated. EEPL should attach authentic
            certificate assets and confirm each claim before using this page in a bid.
          </SourceNote>
        }
      />

      <section className="container-x py-14 md:py-20">
        <ol className="border-t border-line">
          {accomplishments.map((item, index) => (
            <li
              key={item.id}
              className="grid gap-4 border-b border-line py-7 md:grid-cols-12 md:gap-8"
            >
              <div className="md:col-span-2">
                <span className="font-mono text-xs text-muted">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {item.year && (
                  <p className="mt-2 text-xs font-semibold text-orange-dark">{item.year}</p>
                )}
              </div>
              <div className="md:col-span-7">
                <h2 className="text-xl leading-snug text-ink md:text-2xl">{item.title}</h2>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
                  {item.description}
                </p>
                {item.verificationNotes && (
                  <p className="mt-3 text-xs leading-5 text-muted/80">
                    {item.verificationNotes}
                  </p>
                )}
              </div>
              <div className="flex items-start md:col-span-3 md:justify-end">
                <VerificationBadge status={item.verificationStatus} />
              </div>
            </li>
          ))}
        </ol>

        {!accomplishments.length && (
          <p className="border border-line bg-white p-6 text-sm text-muted">
            Accomplishments are being verified and are not currently published.
          </p>
        )}

        <div className="mt-8 grid gap-8 border border-line bg-white p-6 md:grid-cols-12 md:p-8">
          <div className="md:col-span-8">
            <p className="text-sm leading-6 text-muted">
              {content["accomplishments.note"]?.body}
            </p>
            <p className="mt-3 text-xs leading-5 text-muted">
              Source: {site.sourceLabel}. The final row of asterisks in the supplied source
              was omitted because it has no explained meaning.
            </p>
          </div>
          <div className="md:col-span-4 md:text-right">
            <Link href="/contact" className="btn-primary">
              Discuss a project
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
