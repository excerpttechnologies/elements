import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { InquiryStatusBadge } from "@/components/inquiry-status-badge";
import { requirePermission } from "@/lib/admin-access";
import { prisma } from "@/lib/db";
import { INQUIRY_STATUSES, INQUIRY_STATUS_LABELS } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";
import { bulkAssignInquiryAction } from "@/lib/actions/inquiries";

export const dynamic = "force-dynamic";

const priorities = ["LOW", "NORMAL", "HIGH", "URGENT"] as const;

export default async function AdminInquiriesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requirePermission("inquiries.manage");
  const params = await searchParams;
  const q = String(params.q ?? "").trim();
  const status = String(params.status ?? "");
  const priority = String(params.priority ?? "");
  const assigned = String(params.assigned ?? "");

  const where: Prisma.InquiryWhereInput = {};
  if (q) {
    where.OR = [
      { name: { contains: q } },
      { email: { contains: q } },
      { company: { contains: q } },
      { message: { contains: q } },
      { projectLocation: { contains: q } },
      { reference: { contains: q } },
    ];
  }
  if (INQUIRY_STATUSES.includes(status as never)) where.status = status;
  if (priorities.includes(priority as (typeof priorities)[number])) {
    where.priority = priority;
  }
  if (assigned === "unassigned") where.assignedToId = null;
  else if (assigned) where.assignedToId = assigned;

  const [inquiries, staff] = await Promise.all([
    prisma.inquiry.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { assignedTo: { select: { email: true, name: true } } },
    }),
    prisma.adminUser.findMany({
      where: { active: true },
      orderBy: { email: "asc" },
      select: { id: true, email: true, name: true },
    }),
  ]);

  const exportParams = new URLSearchParams();
  if (q) exportParams.set("q", q);
  if (status) exportParams.set("status", status);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Operations</p>
          <h1 className="mt-2 text-3xl">Inquiries & CRM</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Private to authorised staff. Status, assignment, follow-up and note changes are
            recorded in each enquiry&apos;s activity history and the audit log.
          </p>
        </div>
        {user.permissions.includes("inquiries.export") ? (
          <a
            href={`/api/admin/inquiries/export${
              exportParams.toString() ? `?${exportParams.toString()}` : ""
            }`}
            className="btn-outline"
          >
            Export CSV
          </a>
        ) : (
          <span className="text-xs text-muted">CSV export requires the export permission.</span>
        )}
      </div>

      <form method="get" className="flex flex-wrap items-end gap-3 border border-line bg-white p-4">
        <div className="min-w-52 flex-1">
          <label htmlFor="inquiry-search" className="field-label">Search</label>
          <input
            id="inquiry-search"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Name, email, company, reference or message"
            className="field"
          />
        </div>
        <div className="w-44">
          <label htmlFor="inquiry-status" className="field-label">Status</label>
          <select id="inquiry-status" name="status" defaultValue={status} className="field">
            <option value="">All</option>
            {INQUIRY_STATUSES.map((value) => (
              <option key={value} value={value}>{INQUIRY_STATUS_LABELS[value]}</option>
            ))}
          </select>
        </div>
        <div className="w-36">
          <label htmlFor="inquiry-priority-filter" className="field-label">Priority</label>
          <select id="inquiry-priority-filter" name="priority" defaultValue={priority} className="field">
            <option value="">All</option>
            {priorities.map((value) => (
              <option key={value} value={value}>{value}</option>
            ))}
          </select>
        </div>
        <div className="w-48">
          <label htmlFor="inquiry-assigned-filter" className="field-label">Assignee</label>
          <select id="inquiry-assigned-filter" name="assigned" defaultValue={assigned} className="field">
            <option value="">Everyone</option>
            <option value="unassigned">Unassigned</option>
            {staff.map((member) => (
              <option key={member.id} value={member.id}>{member.name || member.email}</option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn-dark">Filter</button>
        <Link href="/admin/inquiries" className="text-link px-2">Reset</Link>
      </form>

      <form action={bulkAssignInquiryAction} className="space-y-3">
        <div className="flex flex-wrap items-end gap-3 border border-line bg-paper p-3">
          <div className="w-64">
            <label htmlFor="bulk-assignee" className="field-label text-xs">Bulk assign selected</label>
            <select id="bulk-assignee" name="assignedToId" className="field">
              <option value="">Unassign selected</option>
              {staff.map((member) => (
                <option key={member.id} value={member.id}>{member.name || member.email}</option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn-dark text-xs">Apply assignment</button>
          <p className="text-xs text-muted">
            Showing {inquiries.length} inquir{inquiries.length === 1 ? "y" : "ies"}
            {inquiries.length === 100 ? " (limit 100 — refine the filters)" : ""}.
          </p>
        </div>

        <div className="overflow-x-auto border border-line bg-white">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="border-b border-line bg-paper-warm text-xs uppercase tracking-[0.08em] text-muted">
              <tr>
                <th className="px-3 py-3">
                  <span className="sr-only">Select</span>
                </th>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Priority</th>
                <th className="px-4 py-3 font-semibold">Assignee</th>
                <th className="px-4 py-3 font-semibold">Follow-up</th>
                <th className="px-4 py-3 font-semibold">Received</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/70">
              {inquiries.map((inquiry) => (
                <tr key={inquiry.id} className="align-top hover:bg-paper">
                  <td className="px-3 py-3">
                    <input
                      type="checkbox"
                      name="ids"
                      value={inquiry.id}
                      aria-label={`Select ${inquiry.name}`}
                      className="h-4 w-4 accent-[#d97424]"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/admin/inquiries/${inquiry.id}`} className="font-semibold text-ink hover:text-orange-dark">
                      {inquiry.name}
                    </Link>
                    <span className="block text-xs text-muted">{inquiry.company ?? inquiry.email}</span>
                    {inquiry.reference && <span className="block font-mono text-[0.6rem] text-muted">{inquiry.reference}</span>}
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold uppercase text-ink-muted">{inquiry.priority}</td>
                  <td className="px-4 py-3 text-xs text-muted">
                    {inquiry.assignedTo?.name || inquiry.assignedTo?.email || "Unassigned"}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">
                    {inquiry.followUpAt ? formatDateTime(inquiry.followUpAt) : "—"}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">{formatDateTime(inquiry.createdAt)}</td>
                  <td className="px-4 py-3"><InquiryStatusBadge status={inquiry.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!inquiries.length && (
            <p className="p-6 text-sm text-muted">
              No inquiries match this view. New enquiries from the contact form will appear here.
            </p>
          )}
        </div>
      </form>
    </div>
  );
}
