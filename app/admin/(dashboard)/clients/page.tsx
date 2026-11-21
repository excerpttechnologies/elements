import { ConfirmSubmitButton } from "@/components/admin/confirm-submit";
import { requirePermission } from "@/lib/admin-access";
import { prisma } from "@/lib/db";
import {
  addClientAction,
  deleteClientAction,
  updateClientAction,
} from "@/lib/actions/content";

export const dynamic = "force-dynamic";

export default async function ClientsAdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("clients.manage");
  const notices = await searchParams;
  const [clients, media] = await Promise.all([
    prisma.client.findMany({
      include: { logo: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
    prisma.mediaAsset.findMany({
      where: { mimeType: { startsWith: "image/" } },
      orderBy: { createdAt: "desc" },
      take: 100,
      select: { id: true, alt: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Content</p>
        <h1 className="mt-2 text-3xl">Clients & associations</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          Names are shown typographically unless an authorised logo asset has been uploaded.
          Do not upload third-party marks without permission.
        </p>
      </div>
      {notices.error && (
        <div role="alert" className="border border-[#a5261b]/30 bg-[#fbeae8] p-3 text-sm text-[#7a1c14]">{String(notices.error)}</div>
      )}
      {notices.saved && (
        <div role="status" className="border border-green/30 bg-green-soft p-3 text-sm text-[#31592d]">{String(notices.saved)}</div>
      )}

      <section className="border border-line bg-white">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">Client records</h2>
          <span className="text-xs text-muted">{clients.filter((client) => client.visible).length} visible · {clients.length} total</span>
        </div>
        <div className="divide-y divide-line/70">
          {clients.map((client) => (
            <details key={client.id} className="group">
              <summary className="flex cursor-pointer list-none items-center gap-3 px-5 py-3 text-sm hover:bg-paper [&::-webkit-details-marker]:hidden">
                <span className="min-w-0 flex-1 font-semibold text-ink">{client.name}</span>
                <span className="text-xs text-muted">{client.logo ? "Logo approved" : "Name only"}</span>
                {!client.visible && <span className="text-[0.6rem] uppercase text-muted">Hidden</span>}
                <span aria-hidden="true" className="text-muted group-open:rotate-45">+</span>
              </summary>
              <div className="border-t border-line bg-paper/60 p-5">
                <form action={updateClientAction} className="grid gap-3 md:grid-cols-12">
                  <input type="hidden" name="id" value={client.id} />
                  <div className="md:col-span-5">
                    <label className="field-label text-xs" htmlFor={`name-${client.id}`}>Name *</label>
                    <input id={`name-${client.id}`} name="name" required maxLength={160} defaultValue={client.name} className="field" />
                  </div>
                  <div className="md:col-span-5">
                    <label className="field-label text-xs" htmlFor={`logo-${client.id}`}>Logo asset</label>
                    <select id={`logo-${client.id}`} name="logoMediaId" defaultValue={client.logoMediaId ?? ""} className="field">
                      <option value="">No logo — typographic name</option>
                      {media.map((asset) => (
                        <option key={asset.id} value={asset.id}>{asset.alt.slice(0, 80)}</option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="field-label text-xs" htmlFor={`order-${client.id}`}>Order</label>
                    <input id={`order-${client.id}`} name="sortOrder" type="number" min={0} defaultValue={client.sortOrder} className="field" />
                  </div>
                  <div className="md:col-span-12">
                    <label className="field-label text-xs" htmlFor={`notes-${client.id}`}>Source notes</label>
                    <input id={`notes-${client.id}`} name="sourceNotes" maxLength={500} defaultValue={client.sourceNotes ?? ""} className="field" />
                  </div>
                  <div className="flex flex-wrap items-center gap-4 md:col-span-12">
                    <label className="flex min-h-11 items-center gap-2 text-sm">
                      <input type="checkbox" name="visible" defaultChecked={client.visible} className="h-4 w-4" />
                      Visible publicly
                    </label>
                    <button type="submit" className="btn-dark text-xs">Save client</button>
                  </div>
                </form>
                <form action={deleteClientAction} className="mt-2 border-t border-line pt-3">
                  <input type="hidden" name="id" value={client.id} />
                  <ConfirmSubmitButton message={`Delete the client entry “${client.name}”? This does not delete any logo asset.`} className="text-xs font-semibold text-[#7a1c14] underline underline-offset-2">
                    Delete client
                  </ConfirmSubmitButton>
                </form>
              </div>
            </details>
          ))}
          {!clients.length && <p className="p-5 text-sm text-muted">No clients recorded.</p>}
        </div>
        <details className="border-t border-line">
          <summary className="cursor-pointer px-5 py-3 text-xs font-semibold text-orange-dark">+ Add client</summary>
          <form action={addClientAction} className="grid gap-3 bg-paper/60 p-5 md:grid-cols-12">
            <div className="md:col-span-5">
              <label className="field-label text-xs" htmlFor="new-client-name">Name *</label>
              <input id="new-client-name" name="name" required maxLength={160} className="field" />
            </div>
            <div className="md:col-span-5">
              <label className="field-label text-xs" htmlFor="new-client-logo">Logo asset</label>
              <select id="new-client-logo" name="logoMediaId" className="field">
                <option value="">No logo</option>
                {media.map((asset) => (
                  <option key={asset.id} value={asset.id}>{asset.alt.slice(0, 80)}</option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="field-label text-xs" htmlFor="new-client-order">Order</label>
              <input id="new-client-order" name="sortOrder" type="number" min={0} defaultValue={clients.length + 1} className="field" />
            </div>
            <div className="md:col-span-12">
              <label className="field-label text-xs" htmlFor="new-client-notes">Source notes</label>
              <input id="new-client-notes" name="sourceNotes" maxLength={500} className="field" />
            </div>
            <div className="flex flex-wrap items-center gap-4 md:col-span-12">
              <label className="flex min-h-11 items-center gap-2 text-sm">
                <input type="checkbox" name="visible" defaultChecked className="h-4 w-4" />
                Visible publicly
              </label>
              <button type="submit" className="btn-primary">Add client</button>
            </div>
          </form>
        </details>
      </section>
    </div>
  );
}
