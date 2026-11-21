import { ConfirmSubmitButton } from "@/components/admin/confirm-submit";
import { requirePermission } from "@/lib/admin-access";
import { prisma } from "@/lib/db";
import { VERIFICATION_STATUSES, VERIFICATION_STATUS_LABELS } from "@/lib/constants";
import {
  addAccomplishmentAction,
  deleteAccomplishmentAction,
  updateAccomplishmentAction,
} from "@/lib/actions/content";

export const dynamic = "force-dynamic";

export default async function AccomplishmentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("company.manage");
  const notices = await searchParams;
  const items = await prisma.accomplishment.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Content</p>
        <h1 className="mt-2 text-3xl">Accomplishments</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          Milestones and recognition from the company record. Keep verification notes for any
          claim that needs substantiation.
        </p>
      </div>
      {notices.error && (
        <div role="alert" className="border border-[#a5261b]/30 bg-[#fbeae8] p-3 text-sm text-[#7a1c14]">{String(notices.error)}</div>
      )}
      {notices.saved && (
        <div role="status" className="border border-green/30 bg-green-soft p-3 text-sm text-[#31592d]">{String(notices.saved)}</div>
      )}

      <section className="border border-line bg-white">
        <div className="divide-y divide-line/70">
          {items.map((item) => (
            <details key={item.id} className="group">
              <summary className="flex cursor-pointer list-none flex-wrap items-center gap-2 px-5 py-3 text-sm hover:bg-paper [&::-webkit-details-marker]:hidden">
                <span className="min-w-0 flex-1">
                  <span className="font-semibold text-ink">{item.title}</span>
                  <span className="ml-2 text-xs text-muted">{item.year ?? "No year"}</span>
                </span>
                <span className="text-[0.6rem] uppercase tracking-[0.08em] text-muted">
                  {VERIFICATION_STATUS_LABELS[item.verificationStatus as keyof typeof VERIFICATION_STATUS_LABELS] ?? item.verificationStatus}
                </span>
                {!item.published && <span className="text-[0.6rem] uppercase text-muted">Draft</span>}
                <span aria-hidden="true" className="text-muted group-open:rotate-45">+</span>
              </summary>
              <div className="border-t border-line bg-paper/60 p-5">
                <form action={updateAccomplishmentAction} className="grid gap-3 md:grid-cols-12">
                  <input type="hidden" name="id" value={item.id} />
                  <div className="md:col-span-8">
                    <label className="field-label text-xs" htmlFor={`title-${item.id}`}>Title *</label>
                    <input id={`title-${item.id}`} name="title" required maxLength={200} defaultValue={item.title} className="field" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="field-label text-xs" htmlFor={`year-${item.id}`}>Year</label>
                    <input id={`year-${item.id}`} name="year" maxLength={60} defaultValue={item.year ?? ""} className="field" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="field-label text-xs" htmlFor={`order-${item.id}`}>Order</label>
                    <input id={`order-${item.id}`} name="sortOrder" type="number" min={0} defaultValue={item.sortOrder} className="field" />
                  </div>
                  <div className="md:col-span-12">
                    <label className="field-label text-xs" htmlFor={`description-${item.id}`}>Description *</label>
                    <textarea id={`description-${item.id}`} name="description" rows={3} required maxLength={2000} defaultValue={item.description} className="field resize-y" />
                  </div>
                  <div className="md:col-span-5">
                    <label className="field-label text-xs" htmlFor={`verification-${item.id}`}>Verification</label>
                    <select id={`verification-${item.id}`} name="verificationStatus" defaultValue={item.verificationStatus} className="field">
                      {VERIFICATION_STATUSES.map((status) => (
                        <option key={status} value={status}>{VERIFICATION_STATUS_LABELS[status]}</option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-7">
                    <label className="field-label text-xs" htmlFor={`notes-${item.id}`}>Verification notes</label>
                    <input id={`notes-${item.id}`} name="verificationNotes" maxLength={1000} defaultValue={item.verificationNotes ?? ""} className="field" />
                  </div>
                  <div className="flex flex-wrap items-center gap-4 md:col-span-12">
                    <label className="flex min-h-11 items-center gap-2 text-sm">
                      <input type="checkbox" name="published" defaultChecked={item.published} className="h-4 w-4" />
                      Published
                    </label>
                    <button type="submit" className="btn-dark text-xs">Save</button>
                  </div>
                </form>
                <form action={deleteAccomplishmentAction} className="mt-2 border-t border-line pt-3">
                  <input type="hidden" name="id" value={item.id} />
                  <ConfirmSubmitButton message={`Delete “${item.title}”?`} className="text-xs font-semibold text-[#7a1c14] underline underline-offset-2">
                    Delete accomplishment
                  </ConfirmSubmitButton>
                </form>
              </div>
            </details>
          ))}
          {!items.length && <p className="p-5 text-sm text-muted">No accomplishments recorded.</p>}
        </div>
        <details className="border-t border-line">
          <summary className="cursor-pointer px-5 py-3 text-xs font-semibold text-orange-dark">+ Add accomplishment</summary>
          <form action={addAccomplishmentAction} className="grid gap-3 bg-paper/60 p-5 md:grid-cols-12">
            <div className="md:col-span-8">
              <label className="field-label text-xs" htmlFor="new-accomplishment-title">Title *</label>
              <input id="new-accomplishment-title" name="title" required maxLength={200} className="field" />
            </div>
            <div className="md:col-span-2">
              <label className="field-label text-xs" htmlFor="new-accomplishment-year">Year</label>
              <input id="new-accomplishment-year" name="year" maxLength={60} className="field" />
            </div>
            <div className="md:col-span-2">
              <label className="field-label text-xs" htmlFor="new-accomplishment-order">Order</label>
              <input id="new-accomplishment-order" name="sortOrder" type="number" min={0} defaultValue={items.length + 1} className="field" />
            </div>
            <div className="md:col-span-12">
              <label className="field-label text-xs" htmlFor="new-accomplishment-description">Description *</label>
              <textarea id="new-accomplishment-description" name="description" rows={3} required maxLength={2000} className="field resize-y" />
            </div>
            <div className="md:col-span-5">
              <label className="field-label text-xs" htmlFor="new-accomplishment-verification">Verification</label>
              <select id="new-accomplishment-verification" name="verificationStatus" defaultValue="SOURCE_ONLY" className="field">
                {VERIFICATION_STATUSES.map((status) => (
                  <option key={status} value={status}>{VERIFICATION_STATUS_LABELS[status]}</option>
                ))}
              </select>
            </div>
            <div className="md:col-span-7">
              <label className="field-label text-xs" htmlFor="new-accomplishment-notes">Verification notes</label>
              <input id="new-accomplishment-notes" name="verificationNotes" maxLength={1000} className="field" />
            </div>
            <div className="flex flex-wrap items-center gap-4 md:col-span-12">
              <label className="flex min-h-11 items-center gap-2 text-sm">
                <input type="checkbox" name="published" defaultChecked className="h-4 w-4" />
                Published
              </label>
              <button type="submit" className="btn-primary">Add accomplishment</button>
            </div>
          </form>
        </details>
      </section>
    </div>
  );
}
