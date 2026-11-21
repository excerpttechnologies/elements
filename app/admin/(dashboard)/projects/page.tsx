import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { requirePermission } from "@/lib/admin-access";
import { prisma } from "@/lib/db";
import { PROJECT_STATUSES, PROJECT_STATUS_LABELS } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";
import { StatusBadge, VerificationBadge } from "@/components/status-badge";
import { ConfirmSubmitButton } from "@/components/admin/confirm-submit";
import { archiveProjectAction, duplicateProjectAction } from "@/lib/actions/projects";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("projects.manage");
  const params = await searchParams;
  const q = String(params.q ?? "").trim();
  const status = String(params.status ?? "");
  const review = params.review === "1";

  const where: Prisma.ProjectWhereInput = {};
  if (q) {
    where.OR = [
      { name: { contains: q } },
      { clientName: { contains: q } },
      { location: { contains: q } },
      { slug: { contains: q } },
    ];
  }
  if (PROJECT_STATUSES.includes(status as never)) where.status = status;
  if (review) where.verificationStatus = "NEEDS_REVIEW";

  const projects = await prisma.project.findMany({
    where,
    orderBy: [{ updatedAt: "desc" }],
    take: 200,
    include: {
      services: { include: { service: true } },
      _count: { select: { media: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Projects</p>
          <h1 className="mt-2 text-3xl">Project records</h1>
          <p className="mt-2 text-sm text-muted">
            Create, edit, archive or delete catalogue records. Public pages fetch published
            records only.
          </p>
        </div>
        <Link href="/admin/projects/new" className="btn-primary">
          New project
        </Link>
      </div>

      {params.deleted && (
        <div role="status" className="border border-green/30 bg-green-soft p-3 text-sm text-[#31592d]">
          Project deleted.
        </div>
      )}
      {params.saved === "archived" && (
        <div role="status" className="border border-green/30 bg-green-soft p-3 text-sm text-[#31592d]">
          Project archived and removed from public views.
        </div>
      )}
      {params.error && (
        <div role="alert" className="border border-[#a5261b]/30 bg-[#fbeae8] p-3 text-sm text-[#7a1c14]">
          {String(params.error)}
        </div>
      )}

      <form method="get" className="flex flex-wrap items-end gap-3 border border-line bg-white p-4">
        <div className="min-w-56 flex-1">
          <label htmlFor="admin-project-search" className="field-label">
            Search
          </label>
          <input
            id="admin-project-search"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Name, client, location or slug"
            className="field"
          />
        </div>
        <div className="w-48">
          <label htmlFor="admin-project-status" className="field-label">
            Status
          </label>
          <select id="admin-project-status" name="status" defaultValue={status} className="field">
            <option value="">All</option>
            {PROJECT_STATUSES.map((value) => (
              <option key={value} value={value}>
                {PROJECT_STATUS_LABELS[value]}
              </option>
            ))}
          </select>
        </div>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" name="review" value="1" defaultChecked={review} className="h-4 w-4" />
          Needs review only
        </label>
        <button type="submit" className="btn-dark">
          Filter
        </button>
        <Link href="/admin/projects" className="text-link px-2">
          Reset
        </Link>
      </form>

      <p className="text-xs text-muted">
        Showing {projects.length} record{projects.length === 1 ? "" : "s"}
        {projects.length === 200 ? " (limit 200)" : ""}.
      </p>

      <div className="overflow-x-auto border border-line bg-white">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="border-b border-line bg-paper-warm text-xs uppercase tracking-[0.08em] text-muted">
            <tr>
              <th className="px-4 py-3 font-semibold">Project</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Services</th>
              <th className="px-4 py-3 font-semibold">Client</th>
              <th className="px-4 py-3 font-semibold">Verification</th>
              <th className="px-4 py-3 font-semibold">Updated</th>
              <th className="px-4 py-3 font-semibold">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/70">
            {projects.map((project) => (
              <tr key={project.id} className="align-top hover:bg-paper">
                <td className="px-4 py-3">
                  <Link
                    href={`/admin/projects/${project.id}`}
                    className="font-semibold text-ink hover:text-orange-dark"
                  >
                    {project.name}
                  </Link>
                  <span className="block text-xs text-muted">
                    {project.location ?? "No location"} · {project._count.media} image
                    {project._count.media === 1 ? "" : "s"}
                  </span>
                  {!project.published && (
                    <span className="mt-1 inline-block border border-line bg-paper px-1.5 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.08em] text-muted">
                      Draft
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={project.status} />
                </td>
                <td className="max-w-52 px-4 py-3 text-xs text-muted">
                  {project.services.length
                    ? project.services.map(({ service }) => service.name).join(", ")
                    : project.sourceServices ?? "—"}
                </td>
                <td className="px-4 py-3 text-xs text-muted">{project.clientName ?? "—"}</td>
                <td className="px-4 py-3">
                  <VerificationBadge status={project.verificationStatus} />
                </td>
                <td className="px-4 py-3 text-xs text-muted">
                  {formatDateTime(project.updatedAt)}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <Link
                      href={`/admin/projects/${project.id}`}
                      className="text-xs font-semibold text-ink underline underline-offset-4"
                    >
                      Edit
                    </Link>
                    <form action={duplicateProjectAction}>
                      <input type="hidden" name="id" value={project.id} />
                      <button type="submit" className="text-xs font-semibold text-muted underline underline-offset-4 hover:text-ink">
                        Duplicate
                      </button>
                    </form>
                    {project.status !== "ARCHIVED" && (
                      <form action={archiveProjectAction}>
                        <input type="hidden" name="id" value={project.id} />
                        <ConfirmSubmitButton
                          message={`Archive “${project.name}”? It will be unpublished but retained.`}
                          className="text-xs font-semibold text-[#7a1c14] underline underline-offset-4"
                        >
                          Archive
                        </ConfirmSubmitButton>
                      </form>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!projects.length && (
          <p className="p-6 text-sm text-muted">
            No projects match this view. Clear the filters or create a project.
          </p>
        )}
      </div>
    </div>
  );
}
