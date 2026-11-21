import type { Metadata } from "next";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { PageHero } from "@/components/page-hero";
import { PageSections } from "@/components/page-sections";
import { getLivePageBySlug } from "@/lib/cms";
import { prisma } from "@/lib/db";
import { absoluteUrl } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 300;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = await getLivePageBySlug(slug);
  if (!page) return { title: "Page not found" };
  return {
    title: page.seoTitle || page.title,
    description: page.seoDescription || page.excerpt || undefined,
    alternates: { canonical: absoluteUrl(`/${page.slug}`) },
    openGraph: {
      title: page.seoTitle || page.title,
      description: page.seoDescription || page.excerpt || undefined,
      images: page.ogImageUrl ? [{ url: page.ogImageUrl }] : undefined,
    },
  };
}

export default async function DynamicPage({ params }: Props) {
  const { slug } = await params;
  const page = await getLivePageBySlug(slug);
  if (!page) {
    const redirectRule = await prisma.redirect.findFirst({
      where: { fromPath: `/${slug}`, active: true },
    });
    if (redirectRule) {
      if (redirectRule.statusCode === 301) permanentRedirect(redirectRule.toPath);
      redirect(redirectRule.toPath);
    }
    notFound();
  }

  const startsWithHero = page.sections[0]?.type === "HERO";

  return (
    <>
      {!startsWithHero && (
        <PageHero eyebrow="EEPL" title={page.title} intro={page.excerpt ?? ""} />
      )}
      <PageSections sections={page.sections} />
    </>
  );
}
