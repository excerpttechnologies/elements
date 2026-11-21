"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionState } from "@/lib/action-state";
import { requirePermission } from "@/lib/admin-access";
import { recordAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { checkbox, parseNumber, slugify } from "@/lib/format";
import { fieldErrors, projectInputSchema } from "@/lib/validation";
import { can } from "@/lib/permissions";

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function revalidateProject(slug: string) {
  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath(`/projects/${slug}`);
  revalidatePath("/services");
  revalidatePath("/admin");
  revalidatePath("/admin/projects");
}

async function readProjectForm(formData: FormData) {
  const name = text(formData, "name");
  const raw = {
    name,
    slug: text(formData, "slug") || slugify(name),
    location: text(formData, "location"),
    projectType: text(formData, "projectType"),
    clientName: text(formData, "clientName"),
    status: text(formData, "status"),
    description: text(formData, "description"),
    seoTitle: text(formData, "seoTitle"),
    seoDescription: text(formData, "seoDescription"),
    featured: checkbox(formData.get("featured")),
    published: checkbox(formData.get("published")),
    sourceDate: text(formData, "sourceDate"),
    verificationStatus: text(formData, "verificationStatus"),
    verificationNotes: text(formData, "verificationNotes"),
    sortOrder: parseNumber(formData.get("sortOrder")),
    serviceIds: formData.getAll("serviceIds").map(String),
  };
  return projectInputSchema.safeParse(raw);
}

export async function createProjectAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requirePermission("projects.manage");
  const parsed = await readProjectForm(formData);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Please correct the highlighted fields.",
      errors: fieldErrors(parsed.error),
    };
  }

  const data = parsed.data;
  const canPublish = can(user.permissions, "projects.publish");
  const duplicate = await prisma.project.findUnique({ where: { slug: data.slug } });
  if (duplicate) {
    return {
      ok: false,
      message: "That URL slug is already in use.",
      errors: { slug: "Choose a different slug" },
    };
  }

  const services = await prisma.service.findMany({
    where: { id: { in: data.serviceIds } },
    select: { id: true },
  });

  const project = await prisma.project.create({
    data: {
      slug: data.slug,
      name: data.name,
      location: data.location ?? null,
      projectType: data.projectType ?? null,
      clientName: data.clientName ?? null,
      status: data.status,
      description: data.description ?? null,
      seoTitle: data.seoTitle ?? null,
      seoDescription: data.seoDescription ?? null,
      featured: data.featured,
      published: data.published && canPublish,
      sourceDate: data.sourceDate
        ? new Date(`${data.sourceDate}T00:00:00.000Z`)
        : null,
      verificationStatus: data.verificationStatus,
      verificationNotes: data.verificationNotes ?? null,
      sortOrder: data.sortOrder,
      createdById: user.id,
      updatedById: user.id,
      services: {
        create: services.map((service, index) => ({
          serviceId: service.id,
          sortOrder: index,
        })),
      },
    },
  });

  await recordAudit(user, "create", "project", project.id, `Created ${project.name}`);
  revalidateProject(project.slug);
  redirect(`/admin/projects/${project.id}?saved=created`);
}

export async function updateProjectAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requirePermission("projects.manage");
  const id = text(formData, "id");
  if (!id) return { ok: false, message: "Project reference is missing." };

  const existing = await prisma.project.findUnique({ where: { id } });
  if (!existing) return { ok: false, message: "Project not found." };

  const parsed = await readProjectForm(formData);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Please correct the highlighted fields.",
      errors: fieldErrors(parsed.error),
    };
  }

  const data = parsed.data;
  const canPublish = can(user.permissions, "projects.publish");
  const published = canPublish
    ? data.published
    : existing.published && data.published;
  const duplicate = await prisma.project.findFirst({
    where: { slug: data.slug, id: { not: id } },
  });
  if (duplicate) {
    return {
      ok: false,
      message: "That URL slug is already in use.",
      errors: { slug: "Choose a different slug" },
    };
  }

  const services = await prisma.service.findMany({
    where: { id: { in: data.serviceIds } },
    select: { id: true },
  });

  await prisma.$transaction([
    prisma.projectService.deleteMany({ where: { projectId: id } }),
    prisma.project.update({
      where: { id },
      data: {
        slug: data.slug,
        name: data.name,
        location: data.location ?? null,
        projectType: data.projectType ?? null,
        clientName: data.clientName ?? null,
        status: data.status,
        description: data.description ?? null,
        seoTitle: data.seoTitle ?? null,
        seoDescription: data.seoDescription ?? null,
        featured: data.featured,
        published,
        sourceDate: data.sourceDate
          ? new Date(`${data.sourceDate}T00:00:00.000Z`)
          : null,
        verificationStatus: data.verificationStatus,
        verificationNotes: data.verificationNotes ?? null,
        sortOrder: data.sortOrder,
        updatedById: user.id,
        services: {
          create: services.map((service, index) => ({
            serviceId: service.id,
            sortOrder: index,
          })),
        },
      },
    }),
  ]);

  await recordAudit(user, "update", "project", id, `Updated ${data.name}`);
  revalidateProject(existing.slug);
  if (existing.slug !== data.slug) revalidateProject(data.slug);
  redirect(`/admin/projects/${id}?saved=updated`);
}

export async function deleteProjectAction(formData: FormData) {
  const user = await requirePermission("projects.manage");
  const id = text(formData, "id");
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) redirect("/admin/projects?error=Project%20not%20found");

  await prisma.project.delete({ where: { id } });
  await recordAudit(user, "delete", "project", id, `Deleted ${project.name}`);
  revalidateProject(project.slug);
  redirect("/admin/projects?deleted=1");
}

export async function duplicateProjectAction(formData: FormData) {
  const user = await requirePermission("projects.manage");
  const id = text(formData, "id");
  const project = await prisma.project.findUnique({
    where: { id },
    include: { services: true, media: true },
  });
  if (!project) redirect("/admin/projects?error=Project%20not%20found");

  let slug = `${project.slug}-copy`;
  let attempt = 2;
  while (await prisma.project.findUnique({ where: { slug } })) {
    slug = `${project.slug}-copy-${attempt++}`;
  }

  const copy = await prisma.project.create({
    data: {
      slug,
      name: `${project.name} (copy)`,
      location: project.location,
      projectType: project.projectType,
      clientName: project.clientName,
      sourceServices: project.sourceServices,
      status: "ARCHIVED",
      description: project.description,
      featured: false,
      published: false,
      sourceDate: project.sourceDate,
      verificationStatus: project.verificationStatus,
      verificationNotes: project.verificationNotes,
      seoTitle: project.seoTitle,
      seoDescription: project.seoDescription,
      sortOrder: project.sortOrder,
      createdById: user.id,
      updatedById: user.id,
      services: {
        create: project.services.map((entry) => ({
          serviceId: entry.serviceId,
          sortOrder: entry.sortOrder,
        })),
      },
      media: {
        create: project.media.map((entry) => ({
          mediaId: entry.mediaId,
          caption: entry.caption,
          sortOrder: entry.sortOrder,
        })),
      },
    },
  });
  await recordAudit(user, "duplicate", "project", copy.id, `Duplicated ${project.name}`);
  revalidateProject(copy.slug);
  redirect(`/admin/projects/${copy.id}?saved=duplicated`);
}

export async function archiveProjectAction(formData: FormData) {
  const user = await requirePermission("projects.manage");
  const id = text(formData, "id");
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) redirect("/admin/projects?error=Project%20not%20found");
  await prisma.project.update({
    where: { id },
    data: { status: "ARCHIVED", published: false, updatedById: user.id },
  });
  await recordAudit(user, "archive", "project", id, project.name);
  revalidateProject(project.slug);
  redirect("/admin/projects?saved=archived");
}

export async function attachProjectMediaAction(formData: FormData) {
  const user = await requirePermission("projects.manage");
  const projectId = text(formData, "projectId");
  const mediaId = text(formData, "mediaId");
  const caption = text(formData, "caption") || null;

  if (!projectId || !mediaId) {
    redirect(`/admin/projects/${projectId || ""}?error=Choose%20an%20image`);
  }

  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) redirect("/admin/projects?error=Project%20not%20found");

  const count = await prisma.projectMedia.count({ where: { projectId } });
  await prisma.projectMedia.upsert({
    where: { projectId_mediaId: { projectId, mediaId } },
    create: { projectId, mediaId, caption, sortOrder: count },
    update: { caption },
  });

  await recordAudit(user, "attach-media", "project", projectId, `Attached media ${mediaId}`);
  revalidateProject(project.slug);
  redirect(`/admin/projects/${projectId}?saved=media`);
}

export async function updateProjectMediaAction(formData: FormData) {
  const user = await requirePermission("projects.manage");
  const id = text(formData, "projectMediaId");
  const caption = text(formData, "caption") || null;
  const sortOrder = parseNumber(formData.get("sortOrder"));

  const entry = await prisma.projectMedia.findUnique({
    where: { id },
    include: { project: true },
  });
  if (!entry) redirect("/admin/projects?error=Gallery%20entry%20not%20found");

  await prisma.projectMedia.update({
    where: { id },
    data: { caption, sortOrder },
  });
  await recordAudit(user, "update-media", "project", entry.projectId, "Updated gallery entry");
  revalidateProject(entry.project.slug);
  redirect(`/admin/projects/${entry.projectId}?saved=media`);
}

export async function detachProjectMediaAction(formData: FormData) {
  const user = await requirePermission("projects.manage");
  const id = text(formData, "projectMediaId");

  const entry = await prisma.projectMedia.findUnique({
    where: { id },
    include: { project: true },
  });
  if (!entry) redirect("/admin/projects?error=Gallery%20entry%20not%20found");

  await prisma.projectMedia.delete({ where: { id } });
  await recordAudit(user, "detach-media", "project", entry.projectId, "Removed gallery image");
  revalidateProject(entry.project.slug);
  redirect(`/admin/projects/${entry.projectId}?saved=media`);
}
