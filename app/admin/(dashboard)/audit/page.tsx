import Link from "next/link";
import { requirePermission } from "@/lib/admin-access";
import { prisma } from "@/lib/db";
import { formatDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("audit.view");
  const notices = await searchParams;
  const q = String(notices.q ?? "").trim();
  const entity = String(notices.entity ?? "").trim();
  const page = Math.max(1, Number(notices.page ?? 1) || 1);
  const take = 50;

  const where = {
    ...(entity ? { entityType: entity } : {}),
    ...(q
      ? {
          OR: [
            { action: { contains: q } },
            { actorEmail: { contains: q } },
            { detail: { contains: q } },
            { entityId: { contains: q } },
          ],
        }
      : {}),
  };

  const [entries, total, entityTypes] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * take,
      take,
    }),
    prisma.auditLog.count({ where }),
    prisma.auditLog.groupBy({ by: ["entityType"], _count: { _all: true } }),
  ]);

  const pages = Math.max(1, Math.ceil(total / take));
  const buildHref = (nextPage: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (entity) params.set("entity", entity);
    params.set("page", String(nextPage));
    return `/admin/audit?${params.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Operations</p>
        <h1 className="mt-2 text-3xl">Audit log</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          Immutable administration activity. Entries record the actor, action, entity and a
          concise detail string.
        </p>
      </div>

      <form className="flex flex-col gap-3 border border-line bg-white p-4 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="audit-q" className="field-label">Search</label>
          <input id="audit-q" name="q" type="search" defaultValue={q} placeholder="Actor, action or detail" className="field" />
        </div>
        <div className="sm:w-52">
          <label htmlFor="audit-entity" className="field-label">Entity</label>
          <select id="audit-entity" name="entity" defaultValue={entity} className="field">
            <option value="">All entities</option>
            {entityTypes.map((row) => (
              <option key={row.entityType} value={row.entityType}>
                {row.entityType} ({row._count._all})
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn-dark">Filter</button>
        {(q || entity) && <Link href="/admin/audit" className="btn-outline">Reset</Link>}
      </form>

      <div className="overflow-x-auto border border-line bg-white">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="border-b border-line bg-paper/60 text-[0.65rem] uppercase tracking-[0.1em] text-muted">
            <tr>
              <th className="px-4 py-3 font-semibold">When</th>
              <th className="px-4 py-3 font-semibold">Actor</th>
              <th className="px-4 py-3 font-semibold">Action</th>
              <th className="px-4 py-3 font-semibold">Entity</th>
              <th className="px-4 py-3 font-semibold">Detail</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/70">
            {entries.map((entry) => (
              <tr key={entry.id}>
                <td className="whitespace-nowrap px-4 py-3 text-xs text-muted">{formatDateTime(entry.createdAt)}</td>
                <td className="px-4 py-3 text-xs text-ink">{entry.actorEmail ?? "system"}</td>
                <td className="px-4 py-3">
                  <span className="border border-line bg-paper px-2 py-0.5 font-mono text-[0.62rem] uppercase text-ink-muted">
                    {entry.action}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-muted">
                  {entry.entityType}
                  <span className="block font-mono text-[0.6rem]">{entry.entityId.slice(0, 18)}</span>
                </td>
                <td className="px-4 py-3 text-xs text-ink-muted">{entry.detail ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!entries.length && <p className="p-5 text-sm text-muted">No audit entries match this filter.</p>}
      </div>

      <div className="flex items-center justify-between gap-3 text-xs text-muted">
        <span>{total} entries · page {page} of {pages}</span>
        <div className="flex gap-2">
          {page > 1 && <Link href={buildHref(page - 1)} className="btn-outline text-xs">Previous</Link>}
          {page < pages && <Link href={buildHref(page + 1)} className="btn-outline text-xs">Next</Link>}
        </div>
      </div>
    </div>
  );
}
