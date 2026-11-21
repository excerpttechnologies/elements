import type { Metadata } from "next";
import { PolicyPage } from "@/components/policy-page";
import { getPageContent, getPolicyCommitments } from "@/lib/content";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "HSE policy",
  description:
    "EEPL's health, safety and environment commitments as stated in the company profile of 6 November 2026.",
  alternates: { canonical: absoluteUrl("/hse") },
};

export const revalidate = 300;

export default async function HsePage() {
  const [content, commitments] = await Promise.all([
    getPageContent(),
    getPolicyCommitments("HSE"),
  ]);

  return (
    <PolicyPage
      eyebrow="Health, safety & environment"
      title="HSE policy"
      intro={content["hse.intro"]?.body ?? ""}
      commitments={commitments}
      accent="amber"
      certificationNote="The HSE policy describes commitments and goals. It is not evidence of a specific third-party certification, which has not been supplied."
      crossLink={{ href: "/quality", label: "Read the quality policy" }}
    />
  );
}
