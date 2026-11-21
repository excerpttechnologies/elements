import Link from "next/link";
import { requirePermission } from "@/lib/admin-access";
import { prisma } from "@/lib/db";
import {
  PAGE_STATUSES,
  PAGE_STATUS_LABELS,
  PAGE_STATUS_STYLES,
  isPageStatus,
} from "@/lib/cms";
import { formatDateTime } from "@/lib/format";
import { ConfirmSubmitButton } from "@/components/admin/confirm-submit";
import { deletePageAction, duplicatePageAction } from "@/lib/actions/cms";

export const dynamic = "force-dynamic";

type SearchParams = {
  q?: string;
  status?: string;
  saved?: string;
  deleted?: string;
  error?: string;
};

export default async function AdminPagesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await requirePermission("pages.manage");
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const status = params.status && isPageStatus(params.status) ? params.status : undefined;

  const where = {
    ...(status ? { status } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q } },
            { slug: { contains: q } },
            { excerpt: { contains: q } },
          ],
        }
      : {}),
  };

  const [pages, total, published, drafts, home] = await Promise.all([
    prisma.page.findMany({
      where,
      include: { sections: { select: { id: true } } },
      orderBy: [{ isHome: "desc" }, { updatedAt: "desc" }],
    }),
    prisma.page.count(),
    prisma.page.count({ where: { status: "PUBLISHED" } }),
    prisma.page.count({ where: { status: "DRAFT" } }),
    prisma.page.findFirst({ where: { isHome: true }, select: { id: true, title: true } }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Website CMS</p>
          <h1 className="mt-2 text-3xl">Pages</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            Compose pages from validated sections, manage SEO, and move content through
            review, approval, publishing and scheduling.
          </p>
        </div>
        <Link href="/admin/pages/new" className="btn-primary">
          New page
        </Link>
      </div>

      {params.error && (
        <div role="alert" className="border border-[#a5261b]/30 bg-[#fbeae8] p-3 text-sm text-[#7a1c14]">
          {params.error}
        </div>
      )}
      {(params.saved || params.deleted) && (
        <div role="status" className="border border-green/30 bg-green-soft p-3 text-sm text-[#31592d]">
          {params.deleted ? "Page deleted." : "Changes saved."}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="border border-line bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">All pages</p>
          <p className="mt-2 font-display text-3xl">{total}</p>
        </div>
        <div className="border border-line bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Published</p>
          <p className="mt-2 font-display text-3xl">{published}</p>
        </div>
        <div className="border border-line bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Drafts</p>
          <p className="mt-2 font-display text-3xl">{drafts}</p>
        </div>
      </div>

      <section className="border border-line bg-white">
        <form className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label htmlFor="pages-search" className="field-label">Search</label>
            <input
              id="pages-search"
              name="q"
              type="search"
              defaultValue={q}
              placeholder="Title, slug or summary"
              className="field"
            />
          </div>
          <div className="sm:w-52">
            <label htmlFor="pages-status" className="field-label">Status</label>
            <select id="pages-status" name="status" defaultValue={status ?? ""} className="field">
              <option value="">All statuses</option>
              {PAGE_STATUSES.map((entry) => (
                <option key={entry} value={entry}>{PAGE_STATUS_LABELS[entry]}</option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn-dark">Filter</button>
          {(q || status) && <Link href="/admin/pages" className="btn-outline">Reset</Link>}
        </form>

        {pages.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="border-b border-line bg-paper/60 text-[0.65rem] uppercase tracking-[0.1em] text-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Page</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Sections</th>
                  <th className="px-4 py-3 font-semibold">Updated</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/70">
                {pages.map((page) => (
                  <tr key={page.id} className="hover:bg-paper/50">
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/pages/${page.id}/edit`}
                        className="font-semibold text-ink hover:text-orange-dark"
                      >
                        {page.title}
                      </Link>
                      <span className="block font-mono text-[0.68rem] text-muted">
                        /{page.slug}
                      </span>
                      {page.isHome && (
                        <span className="mt-1 inline-flex border border-orange/30 bg-orange-soft px-1.5 py-0.5 text-[0.58rem] font-semibold uppercase tracking-[0.08em] text-orange-dark">
                          Homepage
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full border px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.08em] ${
                          PAGE_STATUS_STYLES[page.status as keyof typeof PAGE_STATUS_STYLES] ??
                          "border-line bg-paper text-muted"
                        }`}
                      >
                        {PAGE_STATUS_LABELS[page.status as keyof typeof PAGE_STATUS_LABELS] ??
                          page.status}
                      </span>
                      {page.scheduledAt && (
                        <span className="mt-1 block text-[0.62rem] text-muted">
                          {formatDateTime(page.scheduledAt)}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted">{page.sections.length}</td>
                    <td className="px-4 py-3 text-xs text-muted">{formatDateTime(page.updatedAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <Link
                          href={`/preview/${page.id}`}
                          target="_blank"
                          className="border border-line bg-white px-2 py-1 text-[0.68rem] font-semibold text-ink hover:border-orange"
                        >
                          Preview
                        </Link>
                        <form action={duplicatePageAction}>
                          <input type="hidden" name="id" value={page.id} />
                          <button
                            type="submit"
                            className="border border-line bg-white px-2 py-1 text-[0.68rem] font-semibold text-ink hover:border-orange"
                          >
                            Duplicate
                          </button>
                        </form>
                        {!page.isHome && (
                          <form action={deletePageAction}>
                            <input type="hidden" name="id" value={page.id} />
                            <ConfirmSubmitButton
                              message={`Delete the page “${page.title}”? This cannot be undone.`}
                              className="px-2 py-1 text-[0.68rem] font-semibold text-[#7a1c14] underline underline-offset-2"
                            >
                              Delete
                            </ConfirmSubmitButton>
                          </form>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-sm text-muted">
            <p>No pages match this filter.</p>
            <Link href="/admin/pages/new" className="text-link mt-4">Create the first page</Link>
          </div>
        )}
      </section>

      {home && (
        <p className="text-xs text-muted">
          The homepage is “{home.title}”. Publish a page before assigning it as the homepage.
        </p>
      )}
    </div>
  );
}
