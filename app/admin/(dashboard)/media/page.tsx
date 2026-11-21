import Image from "next/image";
import Link from "next/link";
import { ConfirmSubmitButton } from "@/components/admin/confirm-submit";
import { requirePermission } from "@/lib/admin-access";
import { prisma } from "@/lib/db";
import {
  deleteMediaAction,
  replaceMediaAction,
  updateMediaAltAction,
  uploadMediaAction,
} from "@/lib/actions/media";
import { attachProjectMediaAction } from "@/lib/actions/projects";
import { ALLOWED_IMAGE_TYPES, MAX_UPLOAD_BYTES } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("media.manage");
  const notices = await searchParams;
  const q = String(notices.q ?? "").trim();
  const folder = String(notices.folder ?? "").trim();
  const type = String(notices.type ?? "").trim();
  const [assets, projects, folders] = await Promise.all([
    prisma.mediaAsset.findMany({
      where: {
        ...(folder ? { folder } : {}),
        ...(type ? { mimeType: { startsWith: type } } : {}),
        ...(q
          ? {
              OR: [
                { alt: { contains: q } },
                { caption: { contains: q } },
                { storageKey: { contains: q } },
                { folder: { contains: q } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 200,
      include: {
        _count: { select: { projectMedia: true, clientLogos: true, portraits: true } },
        projectMedia: {
          include: { project: { select: { name: true, slug: true } } },
          take: 3,
        },
      },
    }),
    prisma.project.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.mediaAsset.groupBy({ by: ["folder"], orderBy: { folder: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Media</p>
        <h1 className="mt-2 text-3xl">Image library</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
          Uploaded images are stored through the configured storage adapter. Source images
          supplied with the project profile are kept read-only. Alt text is required and is
          used for screen readers and project cards.
        </p>
      </div>

      {notices.saved && (
        <div role="status" className="border border-green/30 bg-green-soft p-3 text-sm text-[#31592d]">
          {notices.saved === "alt"
            ? "Image details saved."
            : notices.saved === "replaced"
              ? "Image replaced. Existing database references now point to the new file."
              : "Image uploaded."}
        </div>
      )}
      {notices.deleted && (
        <div role="status" className="border border-green/30 bg-green-soft p-3 text-sm text-[#31592d]">
          Image deleted.
        </div>
      )}
      {notices.error && (
        <div role="alert" className="border border-[#a5261b]/30 bg-[#fbeae8] p-3 text-sm text-[#7a1c14]">
          {String(notices.error)}
        </div>
      )}

      <section className="border border-line bg-white">
        <div className="border-b border-line px-5 py-4">
          <h2 className="text-lg">Upload an image</h2>
          <p className="mt-1 text-xs text-muted">
            {ALLOWED_IMAGE_TYPES.join(", ")} · maximum{" "}
            {Math.round(MAX_UPLOAD_BYTES / 1024 / 1024)} MB. The file signature is checked on
            the server.
          </p>
        </div>
        <form action={uploadMediaAction} className="grid gap-4 p-5 md:grid-cols-12">
          <div className="md:col-span-4">
            <label htmlFor="media-file" className="field-label">
              Image file *
            </label>
            <input
              id="media-file"
              name="file"
              type="file"
              required
              accept={ALLOWED_IMAGE_TYPES.join(",")}
              className="field file:mr-3 file:border-0 file:bg-paper-deep file:px-3 file:py-1 file:text-xs file:font-semibold"
            />
          </div>
          <div className="md:col-span-4">
            <label htmlFor="media-alt" className="field-label">
              Alt text *
            </label>
            <input
              id="media-alt"
              name="alt"
              required
              minLength={3}
              maxLength={300}
              className="field"
              placeholder="Describe what the image shows"
            />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="media-project" className="field-label">
              Attach to project
            </label>
            <select id="media-project" name="projectId" className="field">
              <option value="">No project</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <label htmlFor="media-folder" className="field-label">
              Collection / folder
            </label>
            <input
              id="media-folder"
              name="folder"
              maxLength={60}
              defaultValue="General"
              list="media-folders"
              className="field"
            />
            <datalist id="media-folders">
              {folders.map((entry) => (
                <option key={entry.folder} value={entry.folder} />
              ))}
            </datalist>
          </div>
          <div className="md:col-span-9">
            <label htmlFor="media-caption" className="field-label">
              Gallery caption (optional)
            </label>
            <input
              id="media-caption"
              name="caption"
              maxLength={240}
              className="field"
              placeholder="Caption shown with the project image"
            />
          </div>
          <div className="flex items-end md:col-span-3">
            <button type="submit" className="btn-primary w-full">
              Upload image
            </button>
          </div>
        </form>
      </section>

      <form method="get" className="flex flex-col gap-3 border border-line bg-white p-4 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="media-search" className="field-label">Search</label>
          <input
            id="media-search"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Alt text, caption or filename"
            className="field"
          />
        </div>
        <div className="sm:w-48">
          <label htmlFor="media-folder-filter" className="field-label">Collection</label>
          <select id="media-folder-filter" name="folder" defaultValue={folder} className="field">
            <option value="">All collections</option>
            {folders.map((entry) => (
              <option key={entry.folder} value={entry.folder}>{entry.folder}</option>
            ))}
          </select>
        </div>
        <div className="sm:w-40">
          <label htmlFor="media-type-filter" className="field-label">File type</label>
          <select id="media-type-filter" name="type" defaultValue={type} className="field">
            <option value="">All</option>
            <option value="image/jpeg">JPEG</option>
            <option value="image/png">PNG</option>
            <option value="image/webp">WebP</option>
            <option value="image/avif">AVIF</option>
          </select>
        </div>
        <button type="submit" className="btn-dark">Filter</button>
        {(q || folder || type) && <Link href="/admin/media" className="btn-outline">Reset</Link>}
      </form>

      <div className="flex items-center justify-between">
        <p className="text-xs text-muted">
          {assets.length} image asset(s) shown · {folders.length} collection(s)
        </p>
        <Link href="/admin/projects" className="text-link">
          Attach from project editor <span aria-hidden="true">→</span>
        </Link>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {assets.map((asset) => {
          const usage =
            asset._count.projectMedia + asset._count.clientLogos + asset._count.portraits;
          const seeded = asset.storageKey.startsWith("seed/");
          return (
            <li key={asset.id} className="border border-line bg-white">
              <div className="relative aspect-[4/3] bg-paper-deep">
                <Image
                  src={asset.url}
                  alt={asset.alt}
                  fill
                  sizes="(min-width: 1280px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover"
                />
                {seeded && (
                  <span className="absolute left-2 top-2 border border-white/30 bg-ink/85 px-2 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.1em] text-white">
                    Source image
                  </span>
                )}
              </div>
              <div className="p-4">
                <p className="truncate font-mono text-[0.68rem] text-muted">{asset.storageKey}</p>
                <p className="mt-1 text-[0.68rem] text-muted">
                  {asset.width && asset.height ? `${asset.width}×${asset.height} · ` : ""}
                  {Math.round(asset.size / 1024)} KB · {formatDateTime(asset.createdAt)}
                </p>

                {asset.projectMedia.length > 0 && (
                  <p className="mt-2 text-xs text-ink-muted">
                    Linked to:{" "}
                    {asset.projectMedia.map((entry) => entry.project.name).join(", ")}
                    {asset._count.projectMedia > 3 ? "…" : ""}
                  </p>
                )}
                {(asset._count.clientLogos > 0 || asset._count.portraits > 0) && (
                  <p className="mt-1 text-xs text-muted">
                    Also used as an approved logo or team portrait.
                  </p>
                )}

                <form action={updateMediaAltAction} className="mt-3 space-y-2">
                  <input type="hidden" name="id" value={asset.id} />
                  <label htmlFor={`alt-${asset.id}`} className="field-label text-xs">
                    Alt text
                  </label>
                  <textarea
                    id={`alt-${asset.id}`}
                    name="alt"
                    rows={2}
                    required
                    minLength={3}
                    maxLength={300}
                    defaultValue={asset.alt}
                    className="field resize-y text-xs"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label htmlFor={`caption-${asset.id}`} className="field-label text-xs">Caption</label>
                      <input
                        id={`caption-${asset.id}`}
                        name="caption"
                        maxLength={240}
                        defaultValue={asset.caption ?? ""}
                        className="field text-xs"
                      />
                    </div>
                    <div>
                      <label htmlFor={`media-folder-${asset.id}`} className="field-label text-xs">Collection</label>
                      <input
                        id={`media-folder-${asset.id}`}
                        name="folder"
                        maxLength={60}
                        defaultValue={asset.folder}
                        list="media-folders"
                        className="field text-xs"
                      />
                    </div>
                  </div>
                  <button type="submit" className="btn-outline px-3 py-2 text-xs">
                    Save details
                  </button>
                </form>

                <details className="mt-3 border-t border-line pt-3">
                  <summary className="cursor-pointer text-xs font-semibold text-orange-dark">
                    Replace image file
                  </summary>
                  <form action={replaceMediaAction} className="mt-2 space-y-2">
                    <input type="hidden" name="id" value={asset.id} />
                    <input
                      name="file"
                      type="file"
                      required
                      accept={ALLOWED_IMAGE_TYPES.join(",")}
                      className="field text-xs file:mr-2 file:border-0 file:bg-paper-deep file:px-2 file:py-1 file:text-[0.65rem]"
                    />
                    <p className="text-[0.65rem] leading-4 text-muted">
                      Replacements keep database relationships, but page sections that use the
                      old URL directly may need to be updated.
                    </p>
                    <button type="submit" className="btn-dark w-full text-xs">Replace file</button>
                  </form>
                </details>

                {projects.length > 0 && (
                  <details className="mt-3 border-t border-line pt-3">
                    <summary className="cursor-pointer text-xs font-semibold text-orange-dark">
                      Attach to a project
                    </summary>
                    <form action={attachProjectMediaAction} className="mt-2 space-y-2">
                      <input type="hidden" name="mediaId" value={asset.id} />
                      <label htmlFor={`attach-${asset.id}`} className="sr-only">
                        Project
                      </label>
                      <select
                        id={`attach-${asset.id}`}
                        name="projectId"
                        required
                        className="field text-xs"
                      >
                        <option value="">Choose a project</option>
                        {projects.map((project) => (
                          <option key={project.id} value={project.id}>
                            {project.name}
                          </option>
                        ))}
                      </select>
                      <input
                        name="caption"
                        maxLength={240}
                        placeholder="Caption (optional)"
                        className="field text-xs"
                      />
                      <button type="submit" className="btn-dark w-full text-xs">
                        Attach
                      </button>
                    </form>
                  </details>
                )}

                <div className="mt-3 border-t border-line pt-3">
                  {seeded ? (
                    <p className="text-[0.68rem] leading-4 text-muted">
                      Supplied with the company profile. Kept with the application to preserve
                      image provenance.
                    </p>
                  ) : usage > 0 ? (
                    <p className="text-[0.68rem] leading-4 text-muted">
                      In use ({usage} reference{usage === 1 ? "" : "s"}). Detach before
                      deleting.
                    </p>
                  ) : (
                    <form action={deleteMediaAction}>
                      <input type="hidden" name="id" value={asset.id} />
                      <ConfirmSubmitButton
                        message="Delete this image permanently?"
                        className="text-xs font-semibold text-[#a5261b] underline underline-offset-4"
                      >
                        Delete image
                      </ConfirmSubmitButton>
                    </form>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {!assets.length && (
        <p className="border border-line bg-white p-6 text-sm text-muted">
          No images in the library yet.
        </p>
      )}
    </div>
  );
}
