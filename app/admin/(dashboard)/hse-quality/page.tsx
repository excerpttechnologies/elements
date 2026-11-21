import Link from "next/link";
import { ConfirmSubmitButton } from "@/components/admin/confirm-submit";
import { requirePermission } from "@/lib/admin-access";
import { prisma } from "@/lib/db";
import {
  addPolicyCommitmentAction,
  deletePolicyCommitmentAction,
  updatePolicyCommitmentAction,
} from "@/lib/actions/content";

export const dynamic = "force-dynamic";

export default async function HseQualityPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("company.manage");
  const notices = await searchParams;
  const policies = await prisma.policyCommitment.findMany({
    orderBy: [{ policy: "asc" }, { sortOrder: "asc" }],
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Content</p>
          <h1 className="mt-2 text-3xl">HSE & quality</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            Separate health, safety and environment commitments from quality commitments.
            Keep certification and compliance wording exactly as substantiated.
          </p>
        </div>
        <Link href="/admin/company#metrics" className="btn-outline">Company figures</Link>
      </div>
      {notices.error && (
        <div role="alert" className="border border-[#a5261b]/30 bg-[#fbeae8] p-3 text-sm text-[#7a1c14]">{String(notices.error)}</div>
      )}
      {notices.saved && (
        <div role="status" className="border border-green/30 bg-green-soft p-3 text-sm text-[#31592d]">{String(notices.saved)}</div>
      )}

      {(["HSE", "QUALITY"] as const).map((policy) => {
        const rows = policies.filter((item) => item.policy === policy);
        return (
          <section key={policy} className="border border-line bg-white">
            <div className="border-b border-line px-5 py-4">
              <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">
                {policy === "HSE" ? "Health, safety & environment" : "Quality"}
              </h2>
              <p className="mt-1 text-xs text-muted">
                {rows.filter((item) => item.published).length} published commitment
                {rows.filter((item) => item.published).length === 1 ? "" : "s"}
              </p>
            </div>
            <div className="divide-y divide-line/70">
              {rows.map((item) => (
                <details key={item.id} className="group">
                  <summary className="cursor-pointer list-none px-5 py-3 text-sm hover:bg-paper [&::-webkit-details-marker]:hidden">
                    <span className="font-mono text-xs text-muted">{String(item.sortOrder).padStart(2, "0")}</span>{" "}
                    {item.text.slice(0, 140)}{item.text.length > 140 ? "…" : ""}
                    {!item.published && <span className="ml-2 text-[0.6rem] uppercase text-muted">Draft</span>}
                  </summary>
                  <div className="border-t border-line bg-paper/60 p-5">
                    <form action={updatePolicyCommitmentAction} className="space-y-3">
                      <input type="hidden" name="id" value={item.id} />
                      <textarea name="text" rows={3} required maxLength={1000} defaultValue={item.text} className="field resize-y" aria-label="Commitment text" />
                      <div className="flex flex-wrap items-end gap-3">
                        <div className="w-24">
                          <label className="field-label text-xs" htmlFor={`order-${item.id}`}>Order</label>
                          <input id={`order-${item.id}`} name="sortOrder" type="number" min={0} defaultValue={item.sortOrder} className="field" />
                        </div>
                        <label className="flex min-h-11 items-center gap-2 text-sm">
                          <input type="checkbox" name="published" defaultChecked={item.published} className="h-4 w-4" />
                          Published
                        </label>
                        <button type="submit" className="btn-dark text-xs">Save</button>
                      </div>
                    </form>
                    <form action={deletePolicyCommitmentAction} className="mt-2">
                      <input type="hidden" name="id" value={item.id} />
                      <ConfirmSubmitButton message="Delete this policy commitment?" className="text-xs font-semibold text-[#7a1c14] underline underline-offset-2">
                        Delete commitment
                      </ConfirmSubmitButton>
                    </form>
                  </div>
                </details>
              ))}
              {!rows.length && <p className="p-5 text-sm text-muted">No commitments recorded for this policy.</p>}
            </div>
            <details className="border-t border-line">
              <summary className="cursor-pointer px-5 py-3 text-xs font-semibold text-orange-dark">
                + Add {policy === "HSE" ? "HSE" : "quality"} commitment
              </summary>
              <form action={addPolicyCommitmentAction} className="space-y-3 bg-paper/60 p-5">
                <input type="hidden" name="policy" value={policy} />
                <textarea name="text" rows={2} required maxLength={1000} placeholder="Commitment text" className="field resize-y" />
                <div className="flex flex-wrap items-end gap-3">
                  <div className="w-24">
                    <label className="field-label text-xs" htmlFor={`new-order-${policy}`}>Order</label>
                    <input id={`new-order-${policy}`} name="sortOrder" type="number" min={0} defaultValue={rows.length + 1} className="field" />
                  </div>
                  <label className="flex min-h-11 items-center gap-2 text-sm">
                    <input type="checkbox" name="published" defaultChecked className="h-4 w-4" />
                    Published
                  </label>
                  <button type="submit" className="btn-primary">Add commitment</button>
                </div>
              </form>
            </details>
          </section>
        );
      })}
    </div>
  );
}
