import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmSubmitButton } from "@/components/admin/confirm-submit";
import { ServiceForm } from "@/components/admin/service-form";
import { requirePermission } from "@/lib/admin-access";
import { prisma } from "@/lib/db";
import { deleteServiceAction } from "@/lib/actions/services";

export const dynamic = "force-dynamic";

export default async function EditServicePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("services.manage");
  const { id } = await params;
  const notices = await searchParams;

  const service = await prisma.service.findUnique({
    where: { id },
    include: { _count: { select: { projects: true } } },
  });
  if (!service) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">
            <Link href="/admin/services" className="hover:text-ink">
              Services
            </Link>{" "}
            / Edit
          </p>
          <h1 className="mt-2 text-3xl">{service.name}</h1>
          <p className="mt-2 text-xs text-muted">
            {service._count.projects} linked project
            {service._count.projects === 1 ? "" : "s"} · /services/{service.slug}
          </p>
        </div>
        <div className="flex gap-2">
          {service.published ? (
            <Link
              href={`/services/${service.slug}`}
              target="_blank"
              rel="noreferrer"
              className="btn-outline"
            >
              Preview ↗
            </Link>
          ) : (
            <span className="inline-flex min-h-11 items-center border border-line px-4 text-xs text-muted">
              Draft — no public preview
            </span>
          )}
          <Link href="/admin/services" className="btn-outline">
            All services
          </Link>
        </div>
      </div>

      {notices.saved && (
        <div role="status" className="border border-green/30 bg-green-soft p-3 text-sm text-[#31592d]">
          Service saved and public pages revalidated.
        </div>
      )}

      <ServiceForm
        mode="edit"
        values={{
          id: service.id,
          name: service.name,
          slug: service.slug,
          summary: service.summary,
          body: service.body,
          imageUrl: service.imageUrl ?? "",
          seoTitle: service.seoTitle ?? "",
          seoDescription: service.seoDescription ?? "",
          featured: service.featured,
          sortOrder: service.sortOrder,
          published: service.published,
        }}
      />

      <section className="border border-[#a5261b]/25 bg-[#fbeae8] p-5">
        <h2 className="text-sm font-semibold text-[#7a1c14]">Delete service</h2>
        <p className="mt-2 text-xs leading-5 text-[#7a1c14]/80">
          Deletion is blocked while projects reference this service. Unpublishing keeps the
          record and removes it from public pages.
        </p>
        <form action={deleteServiceAction} className="mt-3">
          <input type="hidden" name="id" value={service.id} />
          <ConfirmSubmitButton
            message={`Delete “${service.name}”? This cannot be undone.`}
            className="btn border border-[#a5261b] bg-transparent px-4 py-2 text-[#a5261b] hover:bg-[#a5261b] hover:text-white"
          >
            Delete service
          </ConfirmSubmitButton>
        </form>
      </section>
    </div>
  );
}
