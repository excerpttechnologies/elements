import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmSubmitButton } from "@/components/admin/confirm-submit";
import { ProjectForm } from "@/components/admin/project-form";
import { StatusBadge, VerificationBadge } from "@/components/status-badge";
import { requirePermission } from "@/lib/admin-access";
import { prisma } from "@/lib/db";
import {
  attachProjectMediaAction,
  deleteProjectAction,
  detachProjectMediaAction,
  updateProjectMediaAction,
} from "@/lib/actions/projects";
import { formatDateTime, formatProfileDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function EditProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("projects.manage");
  const { id } = await params;
  const notices = await searchParams;

  const [project, services, mediaAssets] = await Promise.all([
    prisma.project.findUnique({
      where: { id },
      include: {
        services: { include: { service: true } },
        media: { include: { media: true }, orderBy: { sortOrder: "asc" } },
        createdBy: { select: { email: true } },
        updatedBy: { select: { email: true } },
      },
    }),
    prisma.service.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true },
    }),
    prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" }, take: 100 }),
  ]);

  if (!project) notFound();

  const attachedIds = new Set(project.media.map((entry) => entry.mediaId));
  const availableMedia = mediaAssets.filter((asset) => !attachedIds.has(asset.id));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">
            <Link href="/admin/projects" className="hover:text-ink">
              Projects
            </Link>{" "}
            / Edit
          </p>
          <h1 className="mt-2 text-3xl">{project.name}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <StatusBadge status={project.status} />
            <VerificationBadge status={project.verificationStatus} />
            {project.published ? (
              <span className="text-xs text-green">Published</span>
            ) : (
              <span className="text-xs text-muted">Draft — not public</span>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/preview/project/${project.id}`}
            target="_blank"
            rel="noreferrer"
            className="btn-outline"
          >
            Preview draft
          </Link>
          {project.published && (
            <Link
              href={`/projects/${project.slug}`}
              target="_blank"
              rel="noreferrer"
              className="btn-dark"
            >
              View live ↗
            </Link>
          )}
          <Link href="/admin/projects" className="btn-outline">
            All projects
          </Link>
        </div>
      </div>

      {notices.saved && (
        <div role="status" className="border border-green/30 bg-green-soft p-3 text-sm text-[#31592d]">
          Changes saved and public pages revalidated.
        </div>
      )}
      {notices.error && (
        <div role="alert" className="border border-[#a5261b]/30 bg-[#fbeae8] p-3 text-sm text-[#7a1c14]">
          {String(notices.error)}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <ProjectForm
            mode="edit"
            services={services}
            values={{
              id: project.id,
              name: project.name,
              slug: project.slug,
              location: project.location ?? "",
              projectType: project.projectType ?? "",
              clientName: project.clientName ?? "",
              status: project.status,
              description: project.description ?? "",
              seoTitle: project.seoTitle ?? "",
              seoDescription: project.seoDescription ?? "",
              featured: project.featured,
              published: project.published,
              sourceDate: project.sourceDate
                ? project.sourceDate.toISOString().slice(0, 10)
                : "",
              verificationStatus: project.verificationStatus,
              verificationNotes: project.verificationNotes ?? "",
              sortOrder: project.sortOrder,
              serviceIds: project.services.map((entry) => entry.serviceId),
            }}
          />
        </div>

        <aside className="space-y-5 xl:col-span-4">
          <section className="border border-line bg-white p-5">
            <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">
              Record metadata
            </h2>
            <dl className="mt-4 space-y-3 text-xs">
              <div>
                <dt className="font-semibold text-ink">Source services wording</dt>
                <dd className="mt-0.5 text-muted">{project.sourceServices ?? "—"}</dd>
              </div>
              <div>
                <dt className="font-semibold text-ink">Source date</dt>
                <dd className="mt-0.5 text-muted">
                  {formatProfileDate(project.sourceDate) ?? "Not set"}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-ink">Created</dt>
                <dd className="mt-0.5 text-muted">
                  {formatDateTime(project.createdAt)} · {project.createdBy?.email ?? "seed"}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-ink">Last updated</dt>
                <dd className="mt-0.5 text-muted">
                  {formatDateTime(project.updatedAt)} · {project.updatedBy?.email ?? "seed"}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-ink">Public URL</dt>
                <dd className="mt-0.5 break-all text-muted">/projects/{project.slug}</dd>
              </div>
            </dl>
          </section>

          <section className="border border-line bg-white p-5">
            <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">
              Gallery
            </h2>
            <p className="mt-2 text-xs leading-5 text-muted">
              Upload images in{" "}
              <Link href="/admin/media" className="underline underline-offset-2">
                Media
              </Link>{" "}
              or attach existing assets. Order controls the main image (lowest first).
            </p>

            <ul className="mt-4 space-y-4">
              {project.media.map((entry) => (
                <li key={entry.id} className="border border-line p-3">
                  <div className="flex gap-3">
                    <div className="relative h-16 w-20 shrink-0 overflow-hidden bg-paper-deep">
                      <Image
                        src={entry.media.url}
                        alt=""
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-ink">
                        {entry.media.storageKey}
                      </p>
                      <p className="mt-1 line-clamp-2 text-[0.68rem] leading-4 text-muted">
                        {entry.media.alt}
                      </p>
                    </div>
                  </div>

                  <form action={updateProjectMediaAction} className="mt-3 space-y-2">
                    <input type="hidden" name="projectMediaId" value={entry.id} />
                    <label htmlFor={`caption-${entry.id}`} className="sr-only">
                      Caption
                    </label>
                    <input
                      id={`caption-${entry.id}`}
                      name="caption"
                      defaultValue={entry.caption ?? ""}
                      placeholder="Caption"
                      maxLength={240}
                      className="field text-xs"
                    />
                    <div className="flex items-end gap-2">
                      <div className="w-20">
                        <label htmlFor={`order-${entry.id}`} className="sr-only">
                          Sort order
                        </label>
                        <input
                          id={`order-${entry.id}`}
                          name="sortOrder"
                          type="number"
                          min={0}
                          defaultValue={entry.sortOrder}
                          className="field text-xs"
                        />
                      </div>
                      <button type="submit" className="btn-outline px-3 py-2 text-xs">
                        Save
                      </button>
                    </div>
                  </form>

                  <form action={detachProjectMediaAction} className="mt-2">
                    <input type="hidden" name="projectMediaId" value={entry.id} />
                    <ConfirmSubmitButton
                      message="Remove this image from the project gallery? The media asset itself will be kept."
                      className="text-xs font-semibold text-[#a5261b] underline underline-offset-4"
                    >
                      Remove from gallery
                    </ConfirmSubmitButton>
                  </form>
                </li>
              ))}
              {!project.media.length && (
                <li className="text-xs text-muted">No images attached yet.</li>
              )}
            </ul>

            {availableMedia.length > 0 && (
              <form action={attachProjectMediaAction} className="mt-4 space-y-2 border-t border-line pt-4">
                <input type="hidden" name="projectId" value={project.id} />
                <label htmlFor="attach-media" className="field-label text-xs">
                  Attach an existing image
                </label>
                <select id="attach-media" name="mediaId" required className="field text-xs">
                  <option value="">Choose an asset</option>
                  {availableMedia.map((asset) => (
                    <option key={asset.id} value={asset.id}>
                      {asset.storageKey} — {asset.alt.slice(0, 60)}
                    </option>
                  ))}
                </select>
                <input
                  name="caption"
                  placeholder="Caption (optional)"
                  maxLength={240}
                  className="field text-xs"
                />
                <button type="submit" className="btn-dark w-full">
                  Attach image
                </button>
              </form>
            )}
          </section>

          <section className="border border-[#a5261b]/25 bg-[#fbeae8] p-5">
            <h2 className="text-sm font-semibold text-[#7a1c14]">Danger zone</h2>
            <p className="mt-2 text-xs leading-5 text-[#7a1c14]/80">
              Deleting removes the project and its gallery links. Media assets remain in the
              library. Prefer setting the status to Archived when you only want to hide it.
            </p>
            <form action={deleteProjectAction} className="mt-3">
              <input type="hidden" name="id" value={project.id} />
              <ConfirmSubmitButton
                message={`Permanently delete “${project.name}”? This cannot be undone.`}
                className="btn border border-[#a5261b] bg-transparent px-4 py-2 text-[#a5261b] hover:bg-[#a5261b] hover:text-white"
              >
                Delete project
              </ConfirmSubmitButton>
            </form>
          </section>
        </aside>
      </div>
    </div>
  );
}
