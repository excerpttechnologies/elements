import Link from "next/link";
import { requirePermission } from "@/lib/admin-access";
import { prisma } from "@/lib/db";
import { INQUIRY_STATUSES, INQUIRY_STATUS_LABELS, PROJECT_STATUSES, PROJECT_STATUS_LABELS } from "@/lib/constants";
import { PAGE_STATUSES, PAGE_STATUS_LABELS } from "@/lib/cms";
import { formatDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

function Bar({ value, max }: { value: number; max: number }) {
  const width = max ? Math.round((value / max) * 100) : 0;
  return (
    <span className="block h-2 w-full bg-paper-deep" aria-hidden="true">
      <span className="block h-2 bg-orange" style={{ width: `${Math.max(value ? 4 : 0, width)}%` }} />
    </span>
  );
}

export default async function ReportsPage() {
  await requirePermission("reports.view");

  const since = new Date(Date.now() - 29 * 24 * 60 * 60 * 1000);
  const [
    projectsByStatus,
    inquiriesByStatus,
    pagesByStatus,
    mediaByType,
    inquiryCount,
    recentInquiries,
    recentPages,
    logins,
  ] = await Promise.all([
    prisma.project.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.inquiry.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.page.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.mediaAsset.groupBy({ by: ["mimeType"], _count: { _all: true } }),
    prisma.inquiry.count({ where: { createdAt: { gte: since } } }),
    prisma.inquiry.findMany({
      where: { createdAt: { gte: since } },
      select: { createdAt: true, status: true, priority: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.page.findMany({
      select: { status: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
      take: 5,
    }),
    prisma.loginHistory.count({ where: { createdAt: { gte: since }, success: true } }),
  ]);

  const statusMap = (groups: Array<{ status: string; _count: { _all: number } }>) =>
    Object.fromEntries(groups.map((group) => [group.status, group._count._all])) as Record<string, number>;

  const projectMap = statusMap(projectsByStatus);
  const inquiryMap = statusMap(inquiriesByStatus);
  const pageMap = statusMap(pagesByStatus);
  const maxProject = Math.max(1, ...Object.values(projectMap));
  const maxInquiry = Math.max(1, ...Object.values(inquiryMap));
  const weekBuckets = Array.from({ length: 4 }, (_, index) => {
    const end = new Date(Date.now() - index * 7 * 24 * 60 * 60 * 1000);
    const start = new Date(end.getTime() - 7 * 24 * 60 * 60 * 1000);
    return {
      label: index === 0 ? "This week" : `${index + 1} weeks ago`,
      value: recentInquiries.filter((item) => item.createdAt > start && item.createdAt <= end).length,
    };
  }).reverse();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Operations</p>
          <h1 className="mt-2 text-3xl">Reports</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            Live database counts for content, projects and enquiries. No sample or derived
            analytics are shown.
          </p>
        </div>
        <Link href="/api/admin/inquiries/export" className="btn-outline">
          Export inquiries CSV
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Inquiries in 30 days", value: inquiryCount },
          { label: "Successful sign-ins", value: logins },
          { label: "Published pages", value: pageMap.PUBLISHED ?? 0 },
          { label: "Media assets", value: mediaByType.reduce((sum, row) => sum + row._count._all, 0) },
        ].map((card) => (
          <div key={card.label} className="border border-line bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">{card.label}</p>
            <p className="mt-2 font-display text-4xl">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="border border-line bg-white">
          <div className="border-b border-line px-5 py-4">
            <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">Projects by status</h2>
          </div>
          <ul className="space-y-3 p-5">
            {PROJECT_STATUSES.map((status) => (
              <li key={status}>
                <div className="flex justify-between text-xs">
                  <span className="text-ink-muted">{PROJECT_STATUS_LABELS[status]}</span>
                  <span className="font-semibold">{projectMap[status] ?? 0}</span>
                </div>
                <Bar value={projectMap[status] ?? 0} max={maxProject} />
              </li>
            ))}
          </ul>
        </section>

        <section className="border border-line bg-white">
          <div className="border-b border-line px-5 py-4">
            <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">Inquiries by status</h2>
          </div>
          <ul className="space-y-3 p-5">
            {INQUIRY_STATUSES.map((status) => (
              <li key={status}>
                <div className="flex justify-between text-xs">
                  <span className="text-ink-muted">{INQUIRY_STATUS_LABELS[status]}</span>
                  <span className="font-semibold">{inquiryMap[status] ?? 0}</span>
                </div>
                <Bar value={inquiryMap[status] ?? 0} max={maxInquiry} />
              </li>
            ))}
          </ul>
        </section>

        <section className="border border-line bg-white">
          <div className="border-b border-line px-5 py-4">
            <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">Content pipeline</h2>
          </div>
          <ul className="divide-y divide-line/70">
            {PAGE_STATUSES.map((status) => (
              <li key={status} className="flex justify-between px-5 py-3 text-sm">
                <span className="text-ink-muted">{PAGE_STATUS_LABELS[status]}</span>
                <span className="font-semibold">{pageMap[status] ?? 0}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="border border-line bg-white">
          <div className="border-b border-line px-5 py-4">
            <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">Inquiry volume · 4 weeks</h2>
          </div>
          <ul className="space-y-3 p-5">
            {weekBuckets.map((bucket) => (
              <li key={bucket.label}>
                <div className="flex justify-between text-xs">
                  <span className="text-ink-muted">{bucket.label}</span>
                  <span className="font-semibold">{bucket.value}</span>
                </div>
                <Bar value={bucket.value} max={Math.max(1, ...weekBuckets.map((item) => item.value))} />
              </li>
            ))}
          </ul>
          <div className="border-t border-line px-5 py-4 text-xs text-muted">
            <h3 className="font-semibold uppercase tracking-[0.1em]">Media by type</h3>
            <ul className="mt-2 space-y-1">
              {mediaByType.map((row) => (
                <li key={row.mimeType} className="flex justify-between gap-3">
                  <span className="truncate">{row.mimeType}</span>
                  <span className="font-semibold">{row._count._all}</span>
                </li>
              ))}
              {!mediaByType.length && <li>No media uploaded.</li>}
            </ul>
          </div>
        </section>
      </div>

      <section className="border border-line bg-white">
        <div className="border-b border-line px-5 py-4">
          <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">Recently edited pages</h2>
        </div>
        <ul className="divide-y divide-line/70">
          {recentPages.map((page, index) => (
            <li key={`${page.updatedAt.toISOString()}-${index}`} className="flex flex-wrap justify-between gap-2 px-5 py-3 text-xs">
              <span className="text-ink">{PAGE_STATUS_LABELS[page.status as keyof typeof PAGE_STATUS_LABELS] ?? page.status}</span>
              <span className="text-muted">{formatDateTime(page.updatedAt)}</span>
            </li>
          ))}
          {!recentPages.length && <li className="px-5 py-4 text-sm text-muted">No pages created yet.</li>}
        </ul>
      </section>
    </div>
  );
}
