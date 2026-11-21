import Link from "next/link";
import { ConfirmSubmitButton } from "@/components/admin/confirm-submit";
import { requirePermission } from "@/lib/admin-access";
import { prisma } from "@/lib/db";
import { deleteRedirectAction, saveRedirectAction } from "@/lib/actions/redirects";

export const dynamic = "force-dynamic";

export default async function RedirectsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("navigation.manage");
  const notices = await searchParams;
  const redirects = await prisma.redirect.findMany({ orderBy: { fromPath: "asc" } });

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/navigation" className="text-xs font-semibold text-muted hover:text-ink">
          ← Navigation
        </Link>
        <h1 className="mt-3 text-3xl">Redirects</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          Send retired URLs to their replacement. Active redirects are checked when a dynamic
          page slug does not resolve.
        </p>
      </div>

      {notices.error && (
        <div role="alert" className="border border-[#a5261b]/30 bg-[#fbeae8] p-3 text-sm text-[#7a1c14]">
          {String(notices.error)}
        </div>
      )}
      {(notices.saved || notices.deleted) && (
        <div role="status" className="border border-green/30 bg-green-soft p-3 text-sm text-[#31592d]">
          Redirects updated.
        </div>
      )}

      <section className="border border-line bg-white">
        {redirects.length ? (
          <div className="divide-y divide-line/70">
            {redirects.map((redirect) => (
              <details key={redirect.id} className="group">
                <summary className="flex cursor-pointer list-none flex-wrap items-center gap-2 px-5 py-3 text-sm hover:bg-paper [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0 flex-1">
                    <span className="font-mono text-xs font-semibold text-ink">{redirect.fromPath}</span>
                    <span className="mx-2 text-muted">→</span>
                    <span className="font-mono text-xs text-muted">{redirect.toPath}</span>
                  </span>
                  <span className="rounded-full border border-line bg-paper px-2 py-0.5 text-[0.58rem] font-semibold uppercase text-muted">
                    {redirect.statusCode} · {redirect.active ? "Active" : "Inactive"}
                  </span>
                  <span aria-hidden="true" className="text-muted group-open:rotate-45">+</span>
                </summary>
                <div className="border-t border-line bg-paper/60 p-5">
                  <form action={saveRedirectAction} className="grid gap-3 md:grid-cols-12">
                    <input type="hidden" name="id" value={redirect.id} />
                    <div className="md:col-span-4">
                      <label className="field-label text-xs" htmlFor={`from-${redirect.id}`}>From path *</label>
                      <input id={`from-${redirect.id}`} name="fromPath" required defaultValue={redirect.fromPath} className="field font-mono text-xs" />
                    </div>
                    <div className="md:col-span-5">
                      <label className="field-label text-xs" htmlFor={`to-${redirect.id}`}>To path *</label>
                      <input id={`to-${redirect.id}`} name="toPath" required defaultValue={redirect.toPath} className="field font-mono text-xs" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="field-label text-xs" htmlFor={`status-${redirect.id}`}>Status</label>
                      <select id={`status-${redirect.id}`} name="statusCode" defaultValue={String(redirect.statusCode)} className="field">
                        <option value="301">301 permanent</option>
                        <option value="302">302 temporary</option>
                      </select>
                    </div>
                    <div className="flex items-end pb-2 md:col-span-1">
                      <label className="flex items-center gap-2 text-xs">
                        <input type="checkbox" name="active" defaultChecked={redirect.active} className="h-4 w-4" />
                        Active
                      </label>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 md:col-span-12">
                      <button type="submit" className="btn-dark text-xs">Save redirect</button>
                    </div>
                  </form>
                  <form action={deleteRedirectAction} className="mt-3 border-t border-line pt-3">
                    <input type="hidden" name="id" value={redirect.id} />
                    <ConfirmSubmitButton message={`Delete the redirect for ${redirect.fromPath}?`} className="text-xs font-semibold text-[#7a1c14] underline underline-offset-2">
                      Delete redirect
                    </ConfirmSubmitButton>
                  </form>
                </div>
              </details>
            ))}
          </div>
        ) : (
          <p className="p-5 text-sm text-muted">No redirects configured.</p>
        )}
        <details className="border-t border-line">
          <summary className="cursor-pointer px-5 py-3 text-xs font-semibold text-orange-dark">
            + Add redirect
          </summary>
          <form action={saveRedirectAction} className="grid gap-3 bg-paper/60 p-5 md:grid-cols-12">
            <div className="md:col-span-4">
              <label className="field-label text-xs" htmlFor="new-from">From path *</label>
              <input id="new-from" name="fromPath" required placeholder="/old-page" className="field font-mono text-xs" />
            </div>
            <div className="md:col-span-5">
              <label className="field-label text-xs" htmlFor="new-to">To path *</label>
              <input id="new-to" name="toPath" required placeholder="/new-page" className="field font-mono text-xs" />
            </div>
            <div className="md:col-span-2">
              <label className="field-label text-xs" htmlFor="new-status">Status</label>
              <select id="new-status" name="statusCode" defaultValue="301" className="field">
                <option value="301">301 permanent</option>
                <option value="302">302 temporary</option>
              </select>
            </div>
            <div className="flex items-end pb-2 md:col-span-1">
              <label className="flex items-center gap-2 text-xs">
                <input type="checkbox" name="active" defaultChecked className="h-4 w-4" />
                Active
              </label>
            </div>
            <div className="md:col-span-12">
              <button type="submit" className="btn-primary">Add redirect</button>
            </div>
          </form>
        </details>
      </section>
    </div>
  );
}
