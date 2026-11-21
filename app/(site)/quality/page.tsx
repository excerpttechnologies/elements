import type { Metadata } from "next";
import { PolicyPage } from "@/components/policy-page";
import { getPageContent, getPolicyCommitments } from "@/lib/content";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Quality policy",
  description:
    "EEPL's quality policy commitments and its stated goal of ISO-compliant management-system requirements. No ISO certification is claimed.",
  alternates: { canonical: absoluteUrl("/quality") },
};

export const revalidate = 300;

export default async function QualityPage() {
  const [content, commitments] = await Promise.all([
    getPageContent(),
    getPolicyCommitments("QUALITY"),
  ]);

  return (
    <PolicyPage
      eyebrow="Quality"
      title="Quality policy"
      intro={content["quality.intro"]?.body ?? ""}
      commitments={commitments}
      accent="blue"
      certificationNote="The quality policy states a goal of meeting ISO-compliant management-system requirements. EEPL has not supplied an ISO certificate number or certificate asset. This website does not claim ISO certification."
      crossLink={{ href: "/hse", label: "Read the HSE policy" }}
    />
  );
}
