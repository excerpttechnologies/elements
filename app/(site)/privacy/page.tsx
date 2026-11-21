import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { getPageContent } from "@/lib/content";
import { paragraphs } from "@/lib/format";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy notice",
  description:
    "How EEPL handles information submitted through the website enquiry form. Draft copy for company and legal review.",
  alternates: { canonical: absoluteUrl("/privacy") },
};

export const revalidate = 300;

export default async function PrivacyPage() {
  const content = await getPageContent();
  const body = content["privacy.body"]?.body ?? "";

  return (
    <>
      <PageHero
        eyebrow="Privacy"
        title="Privacy notice"
        intro="A plain-language description of the information collected by the enquiry form and how it is handled."
        aside={
          <div className="border border-amber/50 bg-[#fbf0d7] p-4 text-sm leading-6 text-ink-muted">
            <p className="font-semibold text-ink">Draft for legal review</p>
            <p className="mt-1">
              This notice is working copy prepared for the website. It is not legal advice
              and must be reviewed for the jurisdictions in which EEPL operates before launch.
            </p>
          </div>
        }
      />

      <article className="container-x py-14 md:py-20">
        <div className="prose-site max-w-3xl">
          {paragraphs(body || "Privacy notice pending publication.").map((paragraph) => {
            const [lead, ...rest] = paragraph.split(":");
            const isLead = rest.length > 0 && lead.length < 60;
            return isLead ? (
              <p key={paragraph.slice(0, 48)}>
                <strong>{lead}:</strong>
                {rest.join(":")}
              </p>
            ) : (
              <p key={paragraph.slice(0, 48)}>{paragraph}</p>
            );
          })}
        </div>
        <p className="mt-10 max-w-3xl border-t border-line pt-5 text-xs leading-5 text-muted">
          This notice is editable in the admin area. EEPL must add its verified legal
          entity details, retention period, contact route for data requests and any
          jurisdiction-specific rights before relying on it.
        </p>
      </article>
    </>
  );
}
