import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { SourceNote } from "@/components/source-note";
import { paragraphs } from "@/lib/format";
import { site } from "@/lib/site";

export function PolicyPage({
  eyebrow,
  title,
  intro,
  commitments,
  accent,
  certificationNote,
  crossLink,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  commitments: Array<{ id: string; text: string }>;
  accent: "amber" | "blue";
  certificationNote: string;
  crossLink: { href: string; label: string };
}) {
  return (
    <>
      <PageHero
        eyebrow={eyebrow}
        title={title}
        intro="Policy language reproduced from the company profile, with the commitments stated as commitments rather than certifications."
        aside={
          <div className="space-y-4 text-sm">
            <p className="text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-muted">
              Source
            </p>
            <p className="text-ink">{site.sourceLabel}</p>
            <SourceNote>{certificationNote}</SourceNote>
          </div>
        }
      />

      <div className="container-x py-14 md:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="eyebrow">Policy statement</p>
            <div className="prose-site mt-4">
              {paragraphs(intro || "Policy text pending publication.").map((paragraph) => (
                <p key={paragraph.slice(0, 48)}>{paragraph}</p>
              ))}
            </div>

            <h2 className="mt-10 text-2xl">Commitments</h2>
            <ol className="mt-5 border-t border-line">
              {commitments.map((commitment, index) => (
                <li
                  key={commitment.id}
                  className="flex gap-4 border-b border-line py-5"
                >
                  <span className="font-mono text-xs text-muted">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-sm leading-6 text-ink-muted">{commitment.text}</span>
                </li>
              ))}
            </ol>
            {!commitments.length && (
              <p className="mt-5 border border-line bg-white p-6 text-sm text-muted">
                Policy commitments are being reviewed.
              </p>
            )}

            <p className="mt-6 max-w-2xl text-xs leading-5 text-muted">
              Policy text is source-dated and editable by EEPL in the admin area. It should
              be reviewed by the company before being relied on in a tender or contract
              document.
            </p>
          </div>

          <aside className="lg:col-span-5">
            <div
              className={`border p-6 md:p-7 ${
                accent === "amber"
                  ? "border-amber/50 bg-[#fbf0d7]"
                  : "border-blue/25 bg-[#e6eff5]"
              }`}
            >
              <h2 className="text-lg text-ink">What this page does not claim</h2>
              <p className="mt-3 text-sm leading-6 text-ink-muted">{certificationNote}</p>
            </div>

            <div className="mt-4 border border-line bg-white p-6">
              <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-muted">
                Continue
              </h2>
              <div className="mt-4 flex flex-col gap-2">
                <Link href={crossLink.href} className="text-link justify-between">
                  {crossLink.label} <span aria-hidden="true">→</span>
                </Link>
                <Link href="/projects" className="text-link justify-between">
                  Project catalogue <span aria-hidden="true">→</span>
                </Link>
                <Link href="/contact" className="btn-primary mt-3">
                  Ask a project question
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
