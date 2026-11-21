import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/page-hero";
import { PageSections } from "@/components/page-sections";
import { requirePermission } from "@/lib/admin-access";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Page preview",
  robots: { index: false, follow: false, nocache: true },
};

export default async function PreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePermission("pages.manage");
  const { id } = await params;
  const page = await prisma.page.findUnique({
    where: { id },
    include: { sections: { orderBy: { sortOrder: "asc" } } },
  });
  if (!page) notFound();

  const visibleSections = page.sections.filter((section) => section.visible);
  const startsWithHero = visibleSections[0]?.type === "HERO";

  return (
    <>
      <div className="bg-amber px-4 py-2 text-center text-xs font-semibold text-ink">
        Preview — this page is not public. Title: {page.title} · Status:{" "}
        {page.status.replace(/_/g, " ").toLowerCase()}
        {" · "}
        <Link href={`/admin/pages/${page.id}/edit`} className="underline underline-offset-2">
          Return to editor
        </Link>
      </div>
      {!startsWithHero && (
        <PageHero eyebrow="Preview" title={page.title} intro={page.excerpt ?? ""} />
      )}
      <PageSections sections={visibleSections} preview />
    </>
  );
}
