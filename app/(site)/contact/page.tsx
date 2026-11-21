import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { InquiryForm } from "@/components/inquiry-form";
import { SourceNote } from "@/components/source-note";
import { getPageContent, getSiteSettings } from "@/lib/content";
import { absoluteUrl, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact & enquiries",
  description:
    "Send a project or business enquiry to Elements Electromech Pvt. Ltd. Verified public contact details have not yet been supplied.",
  alternates: { canonical: absoluteUrl("/contact") },
};

export const revalidate = 300;

export default async function ContactPage() {
  const [content, settings] = await Promise.all([
    getPageContent(),
    getSiteSettings(),
  ]);

  const email = settings["contact.email"]?.trim();
  const phone = settings["contact.phone"]?.trim();
  const address = settings["contact.address"]?.trim();
  const locations = settings["org.profileLocations"] || site.profileLocations.join("; ");
  const responseNote =
    settings["contact.responseNote"] ||
    "The team will respond using the details you submit.";
  const responseTime = settings["contact.responseTime"];

  return (
    <>
      <PageHero
        eyebrow="Contact & enquiries"
        title="Start a conversation about your project."
        intro={content["contact.intro"]?.body}
        aside={
          <div className="space-y-4 text-sm">
            <p className="text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-muted">
              Profile locations
            </p>
            <p className="text-ink">{locations}</p>
            <SourceNote>
              Locations are named in the company profile. Street addresses have not been
              supplied and are not invented here.
            </SourceNote>
          </div>
        }
      />

      <section className="container-x py-12 md:py-16">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <InquiryForm />
          </div>

          <aside className="lg:col-span-5">
            <div className="border border-line bg-paper-warm p-6">
              <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-muted">
                Direct contact
              </h2>
              {email || phone || address ? (
                <div className="mt-4 space-y-3 text-sm">
                  {email && (
                    <p>
                      <span className="block text-xs uppercase tracking-[0.1em] text-muted">
                        Email
                      </span>
                      <a href={`mailto:${email}`} className="break-all font-semibold text-ink">
                        {email}
                      </a>
                    </p>
                  )}
                  {phone && (
                    <p>
                      <span className="block text-xs uppercase tracking-[0.1em] text-muted">
                        Phone
                      </span>
                      <a
                        href={`tel:${phone.replace(/[^+\d]/g, "")}`}
                        className="font-semibold text-ink"
                      >
                        {phone}
                      </a>
                    </p>
                  )}
                  {address && (
                    <p>
                      <span className="block text-xs uppercase tracking-[0.1em] text-muted">
                        Address
                      </span>
                      <span className="whitespace-pre-line text-ink">{address}</span>
                    </p>
                  )}
                </div>
              ) : (
                <p className="mt-4 text-sm leading-6 text-ink-muted">
                  EEPL has not supplied verified phone, email or office address details for
                  publication. Please use the enquiry form; the team will respond using the
                  details you provide.
                </p>
              )}
              {responseNote && (
                <p className="mt-5 border-t border-line pt-4 text-xs leading-5 text-muted">
                  {responseNote}
                  {responseTime ? ` ${responseTime}` : ""}
                </p>
              )}
            </div>

            <div className="mt-4 border border-line bg-white p-6">
              <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-muted">
                What happens next
              </h2>
              <ol className="mt-4 space-y-3 text-sm leading-6 text-ink-muted">
                <li className="flex gap-3">
                  <span aria-hidden="true" className="font-mono text-xs text-muted">
                    01
                  </span>
                  Your enquiry is stored in EEPL&apos;s private admin inbox.
                </li>
                <li className="flex gap-3">
                  <span aria-hidden="true" className="font-mono text-xs text-muted">
                    02
                  </span>
                  The team reviews the project type, location and scope you describe.
                </li>
                <li className="flex gap-3">
                  <span aria-hidden="true" className="font-mono text-xs text-muted">
                    03
                  </span>
                  You are contacted using the email or phone number you supplied.
                </li>
              </ol>
              <p className="mt-4 text-xs leading-5 text-muted">
                Read the{" "}
                <Link href="/privacy" className="underline underline-offset-2">
                  privacy notice
                </Link>
                . It is a draft prepared for company and legal review.
              </p>
            </div>

            <p className="mt-4 text-xs leading-5 text-muted">
              {content["contact.note"]?.body}
            </p>
          </aside>
        </div>
      </section>
    </>
  );
}
