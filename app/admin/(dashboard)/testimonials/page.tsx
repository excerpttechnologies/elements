import { requirePermission } from "@/lib/admin-access";
import { prisma } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { ConfirmSubmitButton } from "@/components/admin/confirm-submit";
import {
  createTestimonialAction,
  deleteTestimonialAction,
  setTestimonialStateAction,
  updateTestimonialAction,
} from "@/lib/actions/testimonials";

export const dynamic = "force-dynamic";

export default async function TestimonialsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("pages.manage");
  const notices = await searchParams;
  const testimonials = await prisma.testimonial.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Content</p>
        <h1 className="mt-2 text-3xl">Testimonials</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          Only genuine, client-approved quotations may be entered. A testimonial is never
          public until it is both approved and published.
        </p>
      </div>

      {notices.error && (
        <div role="alert" className="border border-[#a5261b]/30 bg-[#fbeae8] p-3 text-sm text-[#7a1c14]">
          {String(notices.error)}
        </div>
      )}
      {(notices.saved || notices.deleted) && (
        <div role="status" className="border border-green/30 bg-green-soft p-3 text-sm text-[#31592d]">
          {notices.deleted ? "Testimonial deleted." : "Testimonial saved."}
        </div>
      )}

      <section className="border border-line bg-white">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">
            {testimonials.length} record{testimonials.length === 1 ? "" : "s"}
          </h2>
          <p className="text-xs text-muted">
            {testimonials.filter((item) => item.published && item.approved).length} public
          </p>
        </div>
        {testimonials.length ? (
          <div className="divide-y divide-line/70">
            {testimonials.map((item) => (
              <details key={item.id} className="group">
                <summary className="flex cursor-pointer list-none flex-wrap items-center gap-2 px-5 py-3 text-sm hover:bg-paper [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0 flex-1">
                    <span className="font-semibold text-ink">“{item.quote.slice(0, 120)}…”</span>
                    <span className="mt-0.5 block text-xs text-muted">
                      {item.author}{item.company ? `, ${item.company}` : ""}
                    </span>
                  </span>
                  <span className={`rounded-full border px-2 py-0.5 text-[0.58rem] font-semibold uppercase tracking-[0.08em] ${
                    item.published && item.approved
                      ? "border-green/30 bg-green-soft text-[#31592d]"
                      : item.approved
                        ? "border-amber/50 bg-[#fbf0d7] text-[#79530d]"
                        : "border-line bg-paper text-muted"
                  }`}>
                    {item.published && item.approved ? "Published" : item.approved ? "Approved" : "Unapproved"}
                  </span>
                  <span aria-hidden="true" className="text-muted group-open:rotate-45">+</span>
                </summary>
                <div className="border-t border-line bg-paper/60 p-5">
                  <form action={updateTestimonialAction} className="grid gap-3 md:grid-cols-12">
                    <input type="hidden" name="id" value={item.id} />
                    <div className="md:col-span-12">
                      <label className="field-label text-xs" htmlFor={`quote-${item.id}`}>Exact approved quote *</label>
                      <textarea
                        id={`quote-${item.id}`}
                        name="quote"
                        rows={4}
                        required
                        maxLength={2000}
                        defaultValue={item.quote}
                        className="field resize-y"
                      />
                    </div>
                    <div className="md:col-span-4">
                      <label className="field-label text-xs" htmlFor={`author-${item.id}`}>Author *</label>
                      <input id={`author-${item.id}`} name="author" required maxLength={120} defaultValue={item.author} className="field" />
                    </div>
                    <div className="md:col-span-4">
                      <label className="field-label text-xs" htmlFor={`role-${item.id}`}>Role</label>
                      <input id={`role-${item.id}`} name="role" maxLength={120} defaultValue={item.role ?? ""} className="field" />
                    </div>
                    <div className="md:col-span-3">
                      <label className="field-label text-xs" htmlFor={`company-${item.id}`}>Company</label>
                      <input id={`company-${item.id}`} name="company" maxLength={160} defaultValue={item.company ?? ""} className="field" />
                    </div>
                    <div className="md:col-span-1">
                      <label className="field-label text-xs" htmlFor={`order-${item.id}`}>Order</label>
                      <input id={`order-${item.id}`} name="sortOrder" type="number" min={0} defaultValue={item.sortOrder} className="field px-2" />
                    </div>
                    <div className="md:col-span-12 flex flex-wrap gap-2">
                      <button type="submit" className="btn-dark text-xs">Save</button>
                      {!item.approved && (
                        <button type="submit" formAction={setTestimonialStateAction} name="mode" value="approve" className="btn-outline text-xs">
                          Approve
                        </button>
                      )}
                      {item.approved && !item.published && (
                        <button type="submit" formAction={setTestimonialStateAction} name="mode" value="publish" className="btn-primary text-xs">
                          Publish
                        </button>
                      )}
                      {item.published && (
                        <button type="submit" formAction={setTestimonialStateAction} name="mode" value="unpublish" className="btn-outline text-xs">
                          Unpublish
                        </button>
                      )}
                      {item.approved && (
                        <button type="submit" formAction={setTestimonialStateAction} name="mode" value="unapprove" className="text-xs font-semibold text-[#7a1c14] underline underline-offset-2">
                          Withdraw approval
                        </button>
                      )}
                    </div>
                  </form>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs text-muted">
                    <span>Updated {formatDateTime(item.updatedAt)}</span>
                    <form action={deleteTestimonialAction}>
                      <input type="hidden" name="id" value={item.id} />
                      <ConfirmSubmitButton message="Delete this testimonial permanently?" className="font-semibold text-[#7a1c14] underline underline-offset-2">
                        Delete
                      </ConfirmSubmitButton>
                    </form>
                  </div>
                </div>
              </details>
            ))}
          </div>
        ) : (
          <p className="p-5 text-sm text-muted">
            No testimonials recorded. Do not add invented quotations; add only approved client
            feedback.
          </p>
        )}
        <details className="border-t border-line">
          <summary className="cursor-pointer px-5 py-3 text-xs font-semibold text-orange-dark">
            + Add approved testimonial
          </summary>
          <form action={createTestimonialAction} className="grid gap-3 bg-paper/60 p-5 md:grid-cols-12">
            <div className="md:col-span-12">
              <label className="field-label text-xs" htmlFor="testimonial-quote">Exact quote *</label>
              <textarea id="testimonial-quote" name="quote" rows={4} required maxLength={2000} className="field resize-y" />
            </div>
            <div className="md:col-span-4">
              <label className="field-label text-xs" htmlFor="testimonial-author">Author *</label>
              <input id="testimonial-author" name="author" required maxLength={120} className="field" />
            </div>
            <div className="md:col-span-4">
              <label className="field-label text-xs" htmlFor="testimonial-role">Role</label>
              <input id="testimonial-role" name="role" maxLength={120} className="field" />
            </div>
            <div className="md:col-span-3">
              <label className="field-label text-xs" htmlFor="testimonial-company">Company</label>
              <input id="testimonial-company" name="company" maxLength={160} className="field" />
            </div>
            <div className="md:col-span-1">
              <label className="field-label text-xs" htmlFor="testimonial-order">Order</label>
              <input id="testimonial-order" name="sortOrder" type="number" min={0} defaultValue={testimonials.length + 1} className="field px-2" />
            </div>
            <div className="md:col-span-12">
              <button type="submit" className="btn-primary">Add as unapproved draft</button>
            </div>
          </form>
        </details>
      </section>
    </div>
  );
}
