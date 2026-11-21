import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/admin-access";
import { prisma } from "@/lib/db";
import {
  PAGE_STATUS_LABELS,
  PAGE_STATUS_STYLES,
  isPageLive,
  type PageStatus,
} from "@/lib/cms";
import { formatDateTime } from "@/lib/format";
import {
  SECTION_DEFINITIONS,
  SECTION_TYPES,
  parseSectionSettings,
} from "@/lib/page-sections";
import { PageForm } from "@/components/admin/page-form";
import { SectionList } from "@/components/admin/section-list";
import {
  addSectionAction,
  schedulePageAction,
  setHomepageAction,
  setPageStatusAction,
} from "@/lib/actions/cms";

export const dynamic = "force-dynamic";

const flows: Record<
  PageStatus,
  Array<{ action: string; label: string; tone: "primary" | "outline" }>
> = {
  DRAFT: [
    { action: "submit", label: "Submit for review", tone: "primary" },
    { action: "publish", label: "Publish now", tone: "outline" },
  ],
  PENDING_REVIEW: [
    { action: "approve", label: "Approve", tone: "primary" },
    { action: "reject", label: "Return to draft", tone: "outline" },
  ],
  APPROVED: [
    { action: "publish", label: "Publish now", tone: "primary" },
    { action: "reject", label: "Return to draft", tone: "outline" },
  ],
  PUBLISHED: [
    { action: "unpublish", label: "Unpublish", tone: "outline" },
    { action: "archive", label: "Archive", tone: "outline" },
  ],
  SCHEDULED: [
    { action: "publish", label: "Publish now", tone: "primary" },
    { action: "unpublish", label: "Cancel schedule", tone: "outline" },
  ],
  ARCHIVED: [{ action: "submit", label: "Restore to draft", tone: "outline" }],
};

export default async function EditPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    saved?: string;
    error?: string;
    editSection?: string;
  }>;
}) {
  await requirePermission("pages.manage");
  const { id } = await params;
  const query = await searchParams;
  const page = await prisma.page.findUnique({
    where: { id },
    include: {
      sections: { orderBy: { sortOrder: "asc" } },
      createdBy: { select: { email: true } },
      updatedBy: { select: { email: true } },
    },
  });
  if (!page) notFound();

  const [revisions, media] = await Promise.all([
    prisma.contentRevision.findMany({
      where: { entityType: "page", entityId: id },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: {
        id: true,
        title: true,
        createdAt: true,
        createdBy: { select: { email: true } },
      },
    }),
    prisma.mediaAsset.findMany({
      where: { mimeType: { startsWith: "image/" } },
      orderBy: { createdAt: "desc" },
      take: 100,
      select: { url: true, alt: true, folder: true },
    }),
  ]);

  const status = page.status as PageStatus;
  const live = isPageLive(page.status, page.scheduledAt);
  const scheduledValue = page.scheduledAt
    ? new Date(page.scheduledAt.getTime() - page.scheduledAt.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16)
    : "";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <Link href="/admin/pages" className="text-xs font-semibold text-muted hover:text-ink">
            ← Pages
          </Link>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <h1 className="text-3xl">{page.title}</h1>
            <span
              className={`inline-flex rounded-full border px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.08em] ${
                PAGE_STATUS_STYLES[status] ?? "border-line bg-paper text-muted"
              }`}
            >
              {PAGE_STATUS_LABELS[status] ?? page.status}
            </span>
            {page.isHome && (
              <span className="inline-flex border border-orange/30 bg-orange-soft px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.08em] text-orange-dark">
                Homepage
              </span>
            )}
          </div>
          <p className="mt-2 font-mono text-xs text-muted">
            Public URL: {page.isHome ? "/" : `/${page.slug}`} · {page.sections.length} sections
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/preview/${page.id}`} target="_blank" className="btn-outline">
            Preview draft
          </Link>
          {live && (
            <Link
              href={page.isHome ? "/" : `/${page.slug}`}
              target="_blank"
              className="btn-dark"
            >
              View live ↗
            </Link>
          )}
        </div>
      </div>

      {query.error && (
        <div role="alert" className="border border-[#a5261b]/30 bg-[#fbeae8] p-3 text-sm text-[#7a1c14]">
          {query.error}
        </div>
      )}
      {query.saved && (
        <div role="status" className="border border-green/30 bg-green-soft p-3 text-sm text-[#31592d]">
          Saved: {query.saved.replace(/-/g, " ")}.
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-8">
          <PageForm
            mode="edit"
            values={{
              id: page.id,
              title: page.title,
              slug: page.slug,
              excerpt: page.excerpt ?? "",
              seoTitle: page.seoTitle ?? "",
              seoDescription: page.seoDescription ?? "",
              ogImageUrl: page.ogImageUrl ?? "",
            }}
          />

          <section className="border border-line bg-white">
            <SectionList
              pageId={page.id}
              editSectionId={query.editSection}
              media={media}
              sections={page.sections.map((section) => ({
                id: section.id,
                type: section.type,
                label:
                  section.label ??
                  SECTION_DEFINITIONS[section.type as keyof typeof SECTION_DEFINITIONS]
                    ?.label ??
                  section.type,
                visible: section.visible,
                settings: parseSectionSettings(section.type, section.settings),
              }))}
            />

            <form
              action={addSectionAction}
              className="flex flex-col gap-3 border-t border-line bg-paper/50 p-5 sm:flex-row sm:items-end"
            >
              <input type="hidden" name="pageId" value={page.id} />
              <div className="flex-1">
                <label htmlFor="new-section-type" className="field-label">
                  Add a section
                </label>
                <select id="new-section-type" name="type" className="field">
                  {SECTION_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {SECTION_DEFINITIONS[type].label} — {SECTION_DEFINITIONS[type].description}
                    </option>
                  ))}
                </select>
              </div>
              <button type="submit" className="btn-primary">Add section</button>
            </form>
          </section>
        </div>

        <aside className="space-y-6 xl:col-span-4">
          <section className="border border-line bg-white" aria-labelledby="workflow-heading">
            <div className="border-b border-line px-5 py-4">
              <h2 id="workflow-heading" className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">
                Publishing workflow
              </h2>
            </div>
            <div className="space-y-4 p-5">
              <dl className="space-y-2 text-xs text-muted">
                <div className="flex justify-between gap-3">
                  <dt>Last updated</dt>
                  <dd className="text-ink">{formatDateTime(page.updatedAt)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>Updated by</dt>
                  <dd className="truncate text-ink">{page.updatedBy?.email ?? "—"}</dd>
                </div>
                {page.publishedAt && (
                  <div className="flex justify-between gap-3">
                    <dt>Published</dt>
                    <dd className="text-ink">{formatDateTime(page.publishedAt)}</dd>
                  </div>
                )}
              </dl>

              <div className="flex flex-wrap gap-2">
                {flows[status]?.map((flow) => (
                  <form key={flow.action} action={setPageStatusAction}>
                    <input type="hidden" name="id" value={page.id} />
                    <input type="hidden" name="action" value={flow.action} />
                    <button
                      type="submit"
                      className={`px-3 py-2 text-xs font-semibold ${
                        flow.tone === "primary"
                          ? "bg-ink text-white hover:bg-ink-soft"
                          : "border border-line bg-white text-ink hover:border-ink"
                      }`}
                    >
                      {flow.label}
                    </button>
                  </form>
                ))}
              </div>

              <form action={schedulePageAction} className="border-t border-line pt-4">
                <input type="hidden" name="id" value={page.id} />
                <label htmlFor="scheduledAt" className="field-label">Schedule publication</label>
                <input
                  id="scheduledAt"
                  name="scheduledAt"
                  type="datetime-local"
                  defaultValue={scheduledValue}
                  className="field"
                />
                <button type="submit" className="btn-outline mt-2 w-full text-xs">
                  Save schedule
                </button>
                <p className="field-hint">
                  Scheduled pages become live automatically at the chosen time and can be
                  published manually beforehand.
                </p>
              </form>

              {!page.isHome && status === "PUBLISHED" && (
                <form action={setHomepageAction} className="border-t border-line pt-4">
                  <input type="hidden" name="id" value={page.id} />
                  <button type="submit" className="text-xs font-semibold text-ink underline underline-offset-4">
                    Make this the homepage
                  </button>
                </form>
              )}
            </div>
          </section>

          <section className="border border-line bg-white" aria-labelledby="revisions-heading">
            <div className="border-b border-line px-5 py-4">
              <h2 id="revisions-heading" className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">
                Recent revisions
              </h2>
            </div>
            {revisions.length ? (
              <ul className="divide-y divide-line/70">
                {revisions.map((revision) => (
                  <li key={revision.id} className="px-5 py-3 text-xs">
                    <p className="font-semibold text-ink">{revision.title ?? "Page snapshot"}</p>
                    <p className="mt-1 text-muted">
                      {formatDateTime(revision.createdAt)} · {revision.createdBy?.email ?? "system"}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="p-5 text-xs text-muted">
                A revision snapshot is stored before the next page or section change.
              </p>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
