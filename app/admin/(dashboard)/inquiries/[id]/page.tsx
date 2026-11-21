import Link from "next/link";
import { notFound } from "next/navigation";
import { InquiryStatusBadge } from "@/components/inquiry-status-badge";
import { requirePermission } from "@/lib/admin-access";
import { prisma } from "@/lib/db";
import { addInquiryNoteAction, updateInquiryAction } from "@/lib/actions/inquiries";
import { INQUIRY_STATUSES, INQUIRY_STATUS_LABELS } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

const priorities = [
  ["LOW", "Low"],
  ["NORMAL", "Normal"],
  ["HIGH", "High"],
  ["URGENT", "Urgent"],
] as const;

function localDateTime(value: Date | null) {
  if (!value) return "";
  return new Date(value.getTime() - value.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

export default async function AdminInquiryDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("inquiries.manage");
  const { id } = await params;
  const notices = await searchParams;
  const [inquiry, staff, projects] = await Promise.all([
    prisma.inquiry.findUnique({
      where: { id },
      include: {
        assignedTo: { select: { id: true, email: true, name: true } },
        project: { select: { id: true, name: true, slug: true } },
        activities: {
          orderBy: { createdAt: "desc" },
          include: { actor: { select: { email: true } } },
        },
      },
    }),
    prisma.adminUser.findMany({
      where: { active: true },
      orderBy: { email: "asc" },
      select: { id: true, email: true, name: true },
    }),
    prisma.project.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
      take: 500,
    }),
  ]);
  if (!inquiry) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">
            <Link href="/admin/inquiries" className="hover:text-ink">Inquiries</Link> / Detail
          </p>
          <h1 className="mt-2 text-3xl">{inquiry.name}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted">
            <InquiryStatusBadge status={inquiry.status} />
            <span className="font-semibold uppercase tracking-[0.08em]">{inquiry.priority} priority</span>
            <span>Received {formatDateTime(inquiry.createdAt)}</span>
            <span>Ref {inquiry.reference || inquiry.id.slice(-8).toUpperCase()}</span>
          </div>
        </div>
        <Link href="/admin/inquiries" className="btn-outline">Back to inbox</Link>
      </div>

      {notices.saved && (
        <div role="status" className="border border-green/30 bg-green-soft p-3 text-sm text-[#31592d]">
          Inquiry updated. The change was added to its activity history.
        </div>
      )}
      {notices.error && (
        <div role="alert" className="border border-[#a5261b]/30 bg-[#fbeae8] p-3 text-sm text-[#7a1c14]">
          {String(notices.error)}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-12">
        <div className="space-y-5 xl:col-span-7">
          <section className="border border-line bg-white">
            <div className="border-b border-line px-5 py-4">
              <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">Enquiry</h2>
            </div>
            <dl className="grid gap-px bg-line sm:grid-cols-2">
              {[
                ["Type", inquiry.inquiryType],
                ["Company", inquiry.company ?? "—"],
                ["Email", inquiry.email],
                ["Phone", inquiry.phone ?? "—"],
                ["Project / location", inquiry.projectLocation ?? "—"],
                ["Category", inquiry.category ?? "—"],
                ["Linked project", inquiry.project?.name ?? "—"],
                ["Follow-up", inquiry.followUpAt ? formatDateTime(inquiry.followUpAt) : "—"],
                ["Assigned to", inquiry.assignedTo?.email ?? "Unassigned"],
                ["Consent recorded", formatDateTime(inquiry.consentAt)],
              ].map(([label, value]) => (
                <div key={label} className="bg-white px-5 py-3">
                  <dt className="text-[0.65rem] font-semibold uppercase tracking-[0.1em] text-muted">{label}</dt>
                  <dd className="mt-1 break-words text-sm text-ink">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="border-t border-line p-5">
              <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">Message</h3>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-ink-muted">{inquiry.message}</p>
            </div>
          </section>

          <section className="border border-line bg-white">
            <div className="border-b border-line px-5 py-4">
              <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">Triage & ownership</h2>
            </div>
            <form action={updateInquiryAction} className="grid gap-4 p-5 md:grid-cols-12">
              <input type="hidden" name="id" value={inquiry.id} />
              <div className="md:col-span-4">
                <label htmlFor="inquiry-status" className="field-label">Status</label>
                <select id="inquiry-status" name="status" defaultValue={inquiry.status} className="field">
                  {INQUIRY_STATUSES.map((status) => (
                    <option key={status} value={status}>{INQUIRY_STATUS_LABELS[status]}</option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-4">
                <label htmlFor="inquiry-priority" className="field-label">Priority</label>
                <select id="inquiry-priority" name="priority" defaultValue={inquiry.priority} className="field">
                  {priorities.map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-4">
                <label htmlFor="inquiry-category" className="field-label">Category</label>
                <input id="inquiry-category" name="category" maxLength={80} defaultValue={inquiry.category ?? ""} className="field" placeholder="Tender, vendor, career…" />
              </div>
              <div className="md:col-span-6">
                <label htmlFor="inquiry-assignee" className="field-label">Assigned staff member</label>
                <select id="inquiry-assignee" name="assignedToId" defaultValue={inquiry.assignedToId ?? ""} className="field">
                  <option value="">Unassigned</option>
                  {staff.map((member) => (
                    <option key={member.id} value={member.id}>{member.name || member.email}</option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-6">
                <label htmlFor="inquiry-project" className="field-label">Linked project</label>
                <select id="inquiry-project" name="projectId" defaultValue={inquiry.projectId ?? ""} className="field">
                  <option value="">No linked project</option>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>{project.name}</option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-4">
                <label htmlFor="inquiry-follow-up" className="field-label">Follow-up</label>
                <input id="inquiry-follow-up" name="followUpAt" type="datetime-local" defaultValue={localDateTime(inquiry.followUpAt)} className="field" />
              </div>
              <div className="md:col-span-4">
                <label htmlFor="inquiry-reference" className="field-label">Reference</label>
                <input id="inquiry-reference" name="reference" maxLength={80} defaultValue={inquiry.reference ?? ""} className="field" />
              </div>
              <div className="md:col-span-4">
                <label className="field-label">Email delivery</label>
                <p className="field bg-paper text-xs uppercase tracking-[0.08em] text-muted">
                  {inquiry.notificationStatus.replace(/_/g, " ")}
                </p>
              </div>
              <div className="md:col-span-12">
                <label htmlFor="inquiry-notes" className="field-label">Internal notes</label>
                <textarea id="inquiry-notes" name="internalNotes" rows={5} defaultValue={inquiry.internalNotes ?? ""} maxLength={4000} className="field resize-y" placeholder="Private notes — not visible to the enquirer." />
              </div>
              <div className="md:col-span-12">
                <button type="submit" className="btn-primary">Save inquiry</button>
              </div>
            </form>
          </section>

          <section className="border border-line bg-white">
            <div className="border-b border-line px-5 py-4">
              <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">Activity history</h2>
            </div>
            <form action={addInquiryNoteAction} className="border-b border-line p-5">
              <input type="hidden" name="id" value={inquiry.id} />
              <label htmlFor="inquiry-note" className="field-label">Add an internal note</label>
              <textarea id="inquiry-note" name="detail" rows={2} maxLength={2000} required className="field resize-y" placeholder="Called the enquirer; requested drawings…" />
              <button type="submit" className="btn-dark mt-2 text-xs">Add note</button>
            </form>
            <ol className="divide-y divide-line/70">
              {inquiry.activities.map((activity) => (
                <li key={activity.id} className="px-5 py-3 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-ink">{activity.type.toLowerCase().replace(/_/g, " ")}</span>
                    <span className="text-xs text-muted">
                      {activity.actor?.email || activity.actorEmail || "system"} · {formatDateTime(activity.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 whitespace-pre-wrap text-xs leading-5 text-muted">{activity.detail}</p>
                </li>
              ))}
              {!inquiry.activities.length && (
                <li className="px-5 py-4 text-sm text-muted">No activity recorded yet.</li>
              )}
            </ol>
          </section>
        </div>

        <aside className="space-y-5 xl:col-span-5">
          <section className="border border-line bg-white p-5">
            <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">Contact actions</h2>
            <div className="mt-4 space-y-2 text-sm">
              <a href={`mailto:${inquiry.email}?subject=${encodeURIComponent("Re: your enquiry to Elements Electromech Pvt. Ltd.")}`} className="btn-dark w-full">
                Reply by email
              </a>
              {inquiry.phone && (
                <a href={`tel:${inquiry.phone.replace(/[^+\d]/g, "")}`} className="btn-outline w-full">
                  Call {inquiry.phone}
                </a>
              )}
            </div>
            <p className="mt-4 text-xs leading-5 text-muted">
              Replies are sent from the staff member&apos;s own email account. No email is sent automatically from this screen.
            </p>
          </section>
          <section className="border border-line bg-white p-5">
            <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">Record metadata</h2>
            <dl className="mt-4 space-y-3 text-xs">
              <div><dt className="font-semibold text-ink">Created</dt><dd className="mt-0.5 text-muted">{formatDateTime(inquiry.createdAt)}</dd></div>
              <div><dt className="font-semibold text-ink">Last updated</dt><dd className="mt-0.5 text-muted">{formatDateTime(inquiry.updatedAt)}</dd></div>
              <div><dt className="font-semibold text-ink">Notification</dt><dd className="mt-0.5 uppercase text-muted">{inquiry.notificationStatus.replace(/_/g, " ")}</dd></div>
            </dl>
          </section>
          <p className="border border-line bg-paper p-4 text-xs leading-5 text-muted">
            This record contains personal data. Use it only to respond to the enquiry and follow EEPL&apos;s retention policy. Do not export or forward it beyond authorised staff.
          </p>
        </aside>
      </div>
    </div>
  );
}
