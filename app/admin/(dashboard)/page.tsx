import Link from "next/link";
import { prisma } from "@/lib/db";
import {
  INQUIRY_STATUS_LABELS,
  PROJECT_STATUS_LABELS,
  PROJECT_STATUSES,
  type InquiryStatus,
  type ProjectStatus,
} from "@/lib/constants";
import { formatDateTime } from "@/lib/format";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

const statusTone: Record<string, string> = {
  NEW: "bg-[#fbf0d7] text-[#79530d] border-amber/50",
  IN_PROGRESS: "bg-[#e6eff5] text-[#245a7d] border-blue/30",
  RESPONDED: "bg-green-soft text-[#31592d] border-green/30",
  CLOSED: "bg-paper-deep text-muted border-line",
  SPAM: "bg-[#fbeae8] text-[#7a1c14] border-[#a5261b]/30",
};

export default async function AdminDashboardPage() {
  const [
    projectStatusGroups,
    inquiryStatusGroups,
    publishedServices,
    publishedPages,
    pendingPages,
    publishedProjects,
    needsReview,
    mediaCount,
    recentInquiries,
    recentAudit,
  ] = await Promise.all([
    prisma.project.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.inquiry.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.service.count({ where: { published: true } }),
    prisma.page.count({ where: { status: "PUBLISHED" } }),
    prisma.page.count({ where: { status: "PENDING_REVIEW" } }),
    prisma.project.count({
      where: { published: true, status: { not: "ARCHIVED" } },
    }),
    prisma.project.count({ where: { verificationStatus: "NEEDS_REVIEW" } }),
    prisma.mediaAsset.count(),
    prisma.inquiry.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      select: {
        id: true,
        name: true,
        company: true,
        inquiryType: true,
        status: true,
        createdAt: true,
      },
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      select: {
        id: true,
        action: true,
        entityType: true,
        detail: true,
        actorEmail: true,
        createdAt: true,
      },
    }),
  ]);

  const projectsByStatus = Object.fromEntries(
    projectStatusGroups.map((group) => [group.status, group._count._all]),
  ) as Record<ProjectStatus, number | undefined>;
  const inquiriesByStatus = Object.fromEntries(
    inquiryStatusGroups.map((group) => [group.status, group._count._all]),
  ) as Record<InquiryStatus, number | undefined>;

  const totalProjects = projectStatusGroups.reduce(
    (sum, group) => sum + group._count._all,
    0,
  );
  const totalInquiries = inquiryStatusGroups.reduce(
    (sum, group) => sum + group._count._all,
    0,
  );

  const cards = [
    {
      label: "Published projects",
      value: publishedProjects,
      detail: `${totalProjects} total records · ${projectsByStatus.ONGOING ?? 0} listed ongoing`,
      href: "/admin/projects",
    },
    {
      label: "New inquiries",
      value: inquiriesByStatus.NEW ?? 0,
      detail: `${totalInquiries} total inquiries`,
      href: "/admin/inquiries?status=NEW",
    },
    {
      label: "Needs company review",
      value: needsReview,
      detail: "Ongoing project statuses and profile-era flags",
      href: "/admin/projects?review=1",
    },
    {
      label: "Published content",
      value: publishedServices + publishedPages,
      detail: `${publishedServices} services · ${publishedPages} pages · ${pendingPages} awaiting review · ${mediaCount} media assets`,
      href: "/admin/pages",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1 className="mt-2 text-3xl">Content overview</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            Counts are queried from the database. Public pages show published records only;
            draft and archived items remain available here.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/projects/new" className="btn-primary">
            New project
          </Link>
          <Link href="/admin/services/new" className="btn-outline">
            New service
          </Link>
        </div>
      </div>

      <div className="border border-line bg-white p-4">
        <div className="flex flex-col gap-2 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p className="font-semibold text-ink">
            Profile-era content is live and labelled as source-dated.
          </p>
          <p className="text-xs text-muted">{site.sourceLabel}</p>
        </div>
        <p className="mt-2 text-xs leading-5 text-muted">
          Review ongoing project statuses, spelling discrepancies and workforce figures
          before using this site as current company information. Add verified contact
          details in{" "}
          <Link href="/admin/company#settings" className="underline underline-offset-2">
            Company content
          </Link>
          .
        </p>
      </div>

      <section aria-labelledby="stats-heading">
        <h2 id="stats-heading" className="sr-only">
          Key counts
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((card) => (
            <Link
              key={card.label}
              href={card.href}
              className="group border border-line bg-white p-5 transition-colors hover:border-orange"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
                {card.label}
              </p>
              <p className="mt-3 font-display text-4xl text-ink">{card.value}</p>
              <p className="mt-2 text-xs leading-5 text-muted">{card.detail}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-ink group-hover:text-orange-dark">
                Open <span aria-hidden="true">→</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-12">
        <section className="border border-line bg-white xl:col-span-7" aria-labelledby="recent-heading">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 id="recent-heading" className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">
              Recent inquiries
            </h2>
            <Link href="/admin/inquiries" className="text-xs font-semibold text-ink underline underline-offset-4">
              Inbox
            </Link>
          </div>
          {recentInquiries.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="border-b border-line text-xs uppercase tracking-[0.08em] text-muted">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Name</th>
                    <th className="px-5 py-3 font-semibold">Type</th>
                    <th className="px-5 py-3 font-semibold">Received</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/70">
                  {recentInquiries.map((inquiry) => (
                    <tr key={inquiry.id} className="hover:bg-paper">
                      <td className="px-5 py-3">
                        <Link
                          href={`/admin/inquiries/${inquiry.id}`}
                          className="font-semibold text-ink hover:text-orange-dark"
                        >
                          {inquiry.name}
                        </Link>
                        <span className="block text-xs text-muted">{inquiry.company ?? "—"}</span>
                      </td>
                      <td className="px-5 py-3 text-xs text-muted">{inquiry.inquiryType}</td>
                      <td className="px-5 py-3 text-xs text-muted">
                        {formatDateTime(inquiry.createdAt)}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.08em] ${
                            statusTone[inquiry.status] ?? "border-line bg-paper text-muted"
                          }`}
                        >
                          {INQUIRY_STATUS_LABELS[inquiry.status as InquiryStatus] ?? inquiry.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="p-5 text-sm text-muted">
              No inquiries yet. New enquiries from the contact form will appear here.
            </p>
          )}
        </section>

        <section className="border border-line bg-white xl:col-span-5" aria-labelledby="status-heading">
          <div className="border-b border-line px-5 py-4">
            <h2 id="status-heading" className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">
              Projects by status
            </h2>
          </div>
          <ul className="divide-y divide-line/70">
            {PROJECT_STATUSES.map((status) => (
              <li key={status} className="flex items-center justify-between px-5 py-3 text-sm">
                <span className="text-ink-muted">{PROJECT_STATUS_LABELS[status]}</span>
                <span className="font-semibold text-ink">{projectsByStatus[status] ?? 0}</span>
              </li>
            ))}
          </ul>
          <div className="border-t border-line px-5 py-4">
            <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">
              Inquiries by status
            </h2>
            <ul className="mt-2 grid grid-cols-2 gap-2 text-xs text-muted">
              {(Object.keys(INQUIRY_STATUS_LABELS) as InquiryStatus[]).map((status) => (
                <li key={status} className="flex justify-between">
                  <span>{INQUIRY_STATUS_LABELS[status]}</span>
                  <span className="font-semibold text-ink">{inquiriesByStatus[status] ?? 0}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      <section className="border border-line bg-white" aria-labelledby="audit-heading">
        <div className="border-b border-line px-5 py-4">
          <h2 id="audit-heading" className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">
            Recent administration activity
          </h2>
        </div>
        {recentAudit.length ? (
          <ul className="divide-y divide-line/70">
            {recentAudit.map((entry) => (
              <li key={entry.id} className="flex flex-col gap-1 px-5 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
                <span className="text-ink-muted">
                  <span className="font-semibold text-ink">{entry.action}</span>{" "}
                  {entry.entityType}
                  {entry.detail ? ` — ${entry.detail}` : ""}
                </span>
                <span className="text-xs text-muted">
                  {entry.actorEmail ?? "system"} · {formatDateTime(entry.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="p-5 text-sm text-muted">No administrative changes recorded yet.</p>
        )}
      </section>
    </div>
  );
}
