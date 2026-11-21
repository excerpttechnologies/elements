import Link from "next/link";
import { ConfirmSubmitButton } from "@/components/admin/confirm-submit";
import { requirePermission } from "@/lib/admin-access";
import { prisma } from "@/lib/db";
import { deleteServiceAction } from "@/lib/actions/services";
import { formatDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminServicesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("services.manage");
  const notices = await searchParams;
  const services = await prisma.service.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { projects: true } } },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Services</p>
          <h1 className="mt-2 text-3xl">Service lines</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Control ordering, copy and publication. Deleting a service that is linked to
            projects is blocked; unpublish it instead.
          </p>
        </div>
        <Link href="/admin/services/new" className="btn-primary">
          New service
        </Link>
      </div>

      {notices.deleted && (
        <div role="status" className="border border-green/30 bg-green-soft p-3 text-sm text-[#31592d]">
          Service deleted.
        </div>
      )}
      {notices.error && (
        <div role="alert" className="border border-[#a5261b]/30 bg-[#fbeae8] p-3 text-sm text-[#7a1c14]">
          {String(notices.error)}
        </div>
      )}

      <div className="overflow-x-auto border border-line bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-line bg-paper-warm text-xs uppercase tracking-[0.08em] text-muted">
            <tr>
              <th className="px-4 py-3 font-semibold">Service</th>
              <th className="px-4 py-3 font-semibold">Slug</th>
              <th className="px-4 py-3 font-semibold">Projects</th>
              <th className="px-4 py-3 font-semibold">Order</th>
              <th className="px-4 py-3 font-semibold">State</th>
              <th className="px-4 py-3 font-semibold">Updated</th>
              <th className="px-4 py-3 font-semibold">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/70">
            {services.map((service) => (
              <tr key={service.id} className="align-top hover:bg-paper">
                <td className="px-4 py-3">
                  <Link
                    href={`/admin/services/${service.id}`}
                    className="font-semibold text-ink hover:text-orange-dark"
                  >
                    {service.name}
                  </Link>
                  <span className="mt-1 block max-w-md text-xs text-muted">
                    {service.summary.slice(0, 90)}
                    {service.summary.length > 90 ? "…" : ""}
                  </span>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-muted">{service.slug}</td>
                <td className="px-4 py-3 text-xs text-muted">{service._count.projects}</td>
                <td className="px-4 py-3 text-xs text-muted">{service.sortOrder}</td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex border px-2 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.08em] ${
                      service.published
                        ? "border-green/30 bg-green-soft text-[#31592d]"
                        : "border-line bg-paper text-muted"
                    }`}
                  >
                    {service.published ? "Published" : "Draft"}
                  </span>
                  {service.featured && (
                    <span className="ml-1 inline-flex border border-amber/50 bg-[#fbf0d7] px-2 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.08em] text-[#79530d]">
                      Featured
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-xs text-muted">
                  {formatDateTime(service.updatedAt)}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-3">
                    <Link
                      href={`/admin/services/${service.id}`}
                      className="text-xs font-semibold text-ink underline underline-offset-4"
                    >
                      Edit
                    </Link>
                    <form action={deleteServiceAction}>
                      <input type="hidden" name="id" value={service.id} />
                      <ConfirmSubmitButton
                        message={`Delete “${service.name}”? This is only possible when no projects are linked.`}
                        className="text-xs font-semibold text-[#a5261b] underline underline-offset-4"
                      >
                        Delete
                      </ConfirmSubmitButton>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!services.length && <p className="p-6 text-sm text-muted">No services yet.</p>}
      </div>
    </div>
  );
}
