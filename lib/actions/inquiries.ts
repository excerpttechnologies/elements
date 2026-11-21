"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requirePermission } from "@/lib/admin-access";
import { recordAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { fieldErrors, inquiryStatusSchema } from "@/lib/validation";

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function revalidateInquiry(id: string) {
  revalidatePath("/admin");
  revalidatePath("/admin/inquiries");
  revalidatePath(`/admin/inquiries/${id}`);
}

async function logActivity(
  inquiryId: string,
  actor: { id: string; email: string },
  type: string,
  detail: string,
) {
  await prisma.inquiryActivity.create({
    data: { inquiryId, actorId: actor.id, actorEmail: actor.email, type, detail },
  });
}

export async function updateInquiryAction(formData: FormData) {
  const user = await requirePermission("inquiries.manage");
  const id = text(formData, "id");
  const existing = await prisma.inquiry.findUnique({ where: { id } });
  if (!existing) redirect("/admin/inquiries?error=Inquiry%20not%20found");

  const parsed = inquiryStatusSchema.safeParse({
    status: text(formData, "status"),
    internalNotes: String(formData.get("internalNotes") ?? ""),
  });
  if (!parsed.success) {
    const errors = fieldErrors(parsed.error);
    redirect(
      `/admin/inquiries/${id}?error=${encodeURIComponent(errors.status ?? "Check the form")}`,
    );
  }

  const priority = ["LOW", "NORMAL", "HIGH", "URGENT"].includes(text(formData, "priority"))
    ? text(formData, "priority")
    : existing.priority;
  const category = text(formData, "category") || null;
  const reference = text(formData, "reference") || null;
  const assignedToId = text(formData, "assignedToId") || null;
  const projectId = text(formData, "projectId") || null;
  const followUpRaw = text(formData, "followUpAt");
  const followUpAt = followUpRaw ? new Date(followUpRaw) : null;
  if (followUpAt && Number.isNaN(followUpAt.getTime())) {
    redirect(`/admin/inquiries/${id}?error=Invalid%20follow-up%20date`);
  }

  const assignee = assignedToId
    ? await prisma.adminUser.findFirst({ where: { id: assignedToId, active: true } })
    : null;
  if (assignedToId && !assignee) {
    redirect(`/admin/inquiries/${id}?error=Assignee%20not%20found`);
  }
  const project = projectId
    ? await prisma.project.findUnique({ where: { id: projectId } })
    : null;
  if (projectId && !project) {
    redirect(`/admin/inquiries/${id}?error=Project%20not%20found`);
  }

  await prisma.inquiry.update({
    where: { id },
    data: {
      status: parsed.data.status,
      internalNotes: parsed.data.internalNotes || null,
      priority,
      category,
      reference,
      assignedToId: assignee?.id ?? null,
      projectId: project?.id ?? null,
      followUpAt,
    },
  });

  if (existing.status !== parsed.data.status) {
    await logActivity(
      id,
      user,
      "STATUS",
      `${existing.status} → ${parsed.data.status}`,
    );
  }
  if (existing.assignedToId !== (assignee?.id ?? null)) {
    await logActivity(
      id,
      user,
      "ASSIGNMENT",
      assignee ? `Assigned to ${assignee.email}` : "Unassigned",
    );
  }
  if (
    existing.followUpAt?.toISOString() !== followUpAt?.toISOString() &&
    followUpAt
  ) {
    await logActivity(
      id,
      user,
      "FOLLOW_UP",
      `Follow-up set for ${followUpAt.toISOString()}`,
    );
  }
  if ((existing.internalNotes ?? "") !== (parsed.data.internalNotes ?? "")) {
    await logActivity(id, user, "NOTE", "Internal notes updated");
  }

  await recordAudit(
    user,
    "update-status",
    "inquiry",
    id,
    `${parsed.data.status} — ${existing.name}`,
  );
  revalidateInquiry(id);
  redirect(`/admin/inquiries/${id}?saved=1`);
}

export async function addInquiryNoteAction(formData: FormData) {
  const user = await requirePermission("inquiries.manage");
  const id = text(formData, "id");
  const detail = text(formData, "detail");
  if (detail.length < 2 || detail.length > 2000) {
    redirect(`/admin/inquiries/${id}?error=Enter%20a%20note`);
  }
  const inquiry = await prisma.inquiry.findUnique({ where: { id } });
  if (!inquiry) redirect("/admin/inquiries?error=Inquiry%20not%20found");

  await logActivity(id, user, "NOTE", detail);
  await recordAudit(user, "note", "inquiry", id, detail.slice(0, 300));
  revalidateInquiry(id);
  redirect(`/admin/inquiries/${id}?saved=note`);
}

export async function bulkAssignInquiryAction(formData: FormData) {
  const user = await requirePermission("inquiries.manage");
  const ids = formData.getAll("ids").map(String).filter(Boolean);
  const assignedToId = text(formData, "assignedToId") || null;
  if (!ids.length) redirect("/admin/inquiries?error=Select%20at%20least%20one%20inquiry");

  const assignee = assignedToId
    ? await prisma.adminUser.findFirst({ where: { id: assignedToId, active: true } })
    : null;
  if (assignedToId && !assignee) {
    redirect("/admin/inquiries?error=Assignee%20not%20found");
  }

  await prisma.inquiry.updateMany({
    where: { id: { in: ids } },
    data: { assignedToId: assignee?.id ?? null },
  });
  for (const id of ids) {
    await logActivity(
      id,
      user,
      "ASSIGNMENT",
      assignee ? `Assigned to ${assignee.email}` : "Unassigned",
    );
  }
  await recordAudit(user, "bulk-assign", "inquiry", ids.join(","), `${ids.length} inquiries`);
  revalidateInquiry("");
  revalidatePath("/admin/inquiries");
  redirect("/admin/inquiries?saved=assigned");
}
