import Link from "next/link";
import { PageForm } from "@/components/admin/page-form";
import { requirePermission } from "@/lib/admin-access";

export const dynamic = "force-dynamic";

export default async function NewPage() {
  await requirePermission("pages.manage");
  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/pages" className="text-xs font-semibold text-muted hover:text-ink">
          ← Pages
        </Link>
        <p className="eyebrow mt-3">Website CMS</p>
        <h1 className="mt-2 text-3xl">New page</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          Create the page shell and SEO settings first. Sections are added from the page
          editor, which starts in draft and is not public until published.
        </p>
      </div>
      <PageForm
        mode="create"
        values={{
          title: "",
          slug: "",
          excerpt: "",
          seoTitle: "",
          seoDescription: "",
          ogImageUrl: "",
        }}
      />
    </div>
  );
}
