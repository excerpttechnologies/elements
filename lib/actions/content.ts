"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requirePermission } from "@/lib/admin-access";
import { recordAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { checkbox, parseNumber } from "@/lib/format";
import { VERIFICATION_STATUSES } from "@/lib/constants";

const BASE = "/admin/company";

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function fail(message: string, anchor = ""): never {
  redirect(`${BASE}?error=${encodeURIComponent(message)}${anchor}`);
}

function done(message: string, anchor = ""): never {
  redirect(`${BASE}?saved=${encodeURIComponent(message)}${anchor}`);
}

function revalidateAll() {
  revalidatePath("/", "layout");
}

function mediaIdOrNull(value: string) {
  return value.length ? value : null;
}

function formatError(error: z.ZodError) {
  return error.issues[0]?.message ?? "Please check the form and try again.";
}

export async function updateSettingsAction(formData: FormData) {
  const user = await requirePermission("company.manage");

  const parsed = z
    .object({
      email: z.string().trim().max(200).email("Enter a valid email or leave it blank").or(z.literal("")),
      phone: z.string().trim().max(40),
      address: z.string().trim().max(400),
      profileLocations: z.string().trim().min(2).max(160),
      responseNote: z.string().trim().max(600),
      responseTime: z.string().trim().max(300),
    })
    .safeParse({
      email: text(formData, "email"),
      phone: text(formData, "phone"),
      address: text(formData, "address"),
      profileLocations: text(formData, "profileLocations"),
      responseNote: text(formData, "responseNote"),
      responseTime: text(formData, "responseTime"),
    });

  if (!parsed.success) fail(formatError(parsed.error), "#settings");

  const entries: Array<[string, string]> = [
    ["contact.email", parsed.data.email],
    ["contact.phone", parsed.data.phone],
    ["contact.address", parsed.data.address],
    ["org.profileLocations", parsed.data.profileLocations],
    ["contact.responseNote", parsed.data.responseNote],
    ["contact.responseTime", parsed.data.responseTime],
  ];

  for (const [key, value] of entries) {
    await prisma.siteSetting.upsert({
      where: { key },
      create: { key, value },
      update: { value },
    });
  }

  await recordAudit(user, "update", "settings", "site", "Updated contact and location settings");
  revalidateAll();
  done("Contact settings saved.", "#settings");
}

export async function updatePageContentAction(formData: FormData) {
  const user = await requirePermission("company.manage");
  const id = text(formData, "id");
  const parsed = z
    .object({
      title: z.string().trim().max(200),
      body: z.string().trim().min(1, "Page copy cannot be empty").max(20000),
      published: z.boolean(),
    })
    .safeParse({
      title: text(formData, "title"),
      body: text(formData, "body"),
      published: checkbox(formData.get("published")),
    });

  if (!parsed.success) fail(formatError(parsed.error), "#page-copy");

  const row = await prisma.pageContent.update({
    where: { id },
    data: {
      title: parsed.data.title || null,
      body: parsed.data.body,
      published: parsed.data.published,
      updatedById: user.id,
    },
  });

  await recordAudit(user, "update", "page-content", id, `Updated ${row.key}`);
  revalidateAll();
  done(`Saved “${row.key}”.`, "#page-copy");
}

export async function addPolicyCommitmentAction(formData: FormData) {
  const user = await requirePermission("company.manage");
  const parsed = z
    .object({
      policy: z.enum(["HSE", "QUALITY"]),
      text: z.string().trim().min(5, "Add the commitment text").max(1000),
      sortOrder: z.coerce.number().int().min(0).max(9999),
      published: z.boolean(),
    })
    .safeParse({
      policy: text(formData, "policy"),
      text: text(formData, "text"),
      sortOrder: parseNumber(formData.get("sortOrder")),
      published: checkbox(formData.get("published")),
    });

  if (!parsed.success) fail(formatError(parsed.error), "#policies");

  const row = await prisma.policyCommitment.create({ data: parsed.data });
  await recordAudit(user, "create", "policy", row.id, `Added ${parsed.data.policy} commitment`);
  revalidateAll();
  done("Policy commitment added.", "#policies");
}

export async function updatePolicyCommitmentAction(formData: FormData) {
  const user = await requirePermission("company.manage");
  const id = text(formData, "id");
  const parsed = z
    .object({
      text: z.string().trim().min(5, "Add the commitment text").max(1000),
      sortOrder: z.coerce.number().int().min(0).max(9999),
      published: z.boolean(),
    })
    .safeParse({
      text: text(formData, "text"),
      sortOrder: parseNumber(formData.get("sortOrder")),
      published: checkbox(formData.get("published")),
    });

  if (!parsed.success) fail(formatError(parsed.error), "#policies");

  const row = await prisma.policyCommitment.update({ where: { id }, data: parsed.data });
  await recordAudit(user, "update", "policy", id, `Updated ${row.policy} commitment`);
  revalidateAll();
  done("Policy commitment saved.", "#policies");
}

export async function deletePolicyCommitmentAction(formData: FormData) {
  const user = await requirePermission("company.manage");
  const id = text(formData, "id");
  const row = await prisma.policyCommitment.delete({ where: { id } });
  await recordAudit(user, "delete", "policy", id, `Deleted ${row.policy} commitment`);
  revalidateAll();
  done("Policy commitment removed.", "#policies");
}

const metricSchema = z.object({
  label: z.string().trim().min(2, "Add a label").max(160),
  value: z.string().trim().min(1, "Add a value").max(60),
  note: z.string().trim().max(400),
  sourceDate: z.string().trim().max(10),
  sortOrder: z.coerce.number().int().min(0).max(9999),
  published: z.boolean(),
});

function metricFrom(formData: FormData) {
  return metricSchema.safeParse({
    label: text(formData, "label"),
    value: text(formData, "value"),
    note: text(formData, "note"),
    sourceDate: text(formData, "sourceDate"),
    sortOrder: parseNumber(formData.get("sortOrder")),
    published: checkbox(formData.get("published")),
  });
}

export async function addMetricAction(formData: FormData) {
  const user = await requirePermission("company.manage");
  const parsed = metricFrom(formData);
  if (!parsed.success) fail(formatError(parsed.error), "#metrics");

  const row = await prisma.companyMetric.create({
    data: {
      ...parsed.data,
      note: parsed.data.note || null,
      sourceDate: parsed.data.sourceDate
        ? new Date(`${parsed.data.sourceDate}T00:00:00.000Z`)
        : null,
    },
  });
  await recordAudit(user, "create", "metric", row.id, `Added ${row.label}`);
  revalidateAll();
  done("Figure added.", "#metrics");
}

export async function updateMetricAction(formData: FormData) {
  const user = await requirePermission("company.manage");
  const id = text(formData, "id");
  const parsed = metricFrom(formData);
  if (!parsed.success) fail(formatError(parsed.error), "#metrics");

  await prisma.companyMetric.update({
    where: { id },
    data: {
      ...parsed.data,
      note: parsed.data.note || null,
      sourceDate: parsed.data.sourceDate
        ? new Date(`${parsed.data.sourceDate}T00:00:00.000Z`)
        : null,
    },
  });
  await recordAudit(user, "update", "metric", id, `Updated ${parsed.data.label}`);
  revalidateAll();
  done("Figure saved.", "#metrics");
}

export async function deleteMetricAction(formData: FormData) {
  const user = await requirePermission("company.manage");
  const id = text(formData, "id");
  const row = await prisma.companyMetric.delete({ where: { id } });
  await recordAudit(user, "delete", "metric", id, `Deleted ${row.label}`);
  revalidateAll();
  done("Figure removed.", "#metrics");
}

const clientSchema = z.object({
  name: z.string().trim().min(2, "Add a client name").max(160),
  logoMediaId: z.string().trim().max(60),
  visible: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(9999),
  sourceNotes: z.string().trim().max(500),
});

function clientFrom(formData: FormData) {
  return clientSchema.safeParse({
    name: text(formData, "name"),
    logoMediaId: text(formData, "logoMediaId"),
    visible: checkbox(formData.get("visible")),
    sortOrder: parseNumber(formData.get("sortOrder")),
    sourceNotes: text(formData, "sourceNotes"),
  });
}

export async function addClientAction(formData: FormData) {
  const user = await requirePermission("company.manage");
  const parsed = clientFrom(formData);
  if (!parsed.success) fail(formatError(parsed.error), "#clients");

  const logoMediaId = mediaIdOrNull(parsed.data.logoMediaId);
  if (logoMediaId) {
    const logo = await prisma.mediaAsset.findUnique({ where: { id: logoMediaId } });
    if (!logo) fail("Choose a valid logo asset.", "#clients");
  }

  const row = await prisma.client.create({
    data: {
      name: parsed.data.name,
      logoMediaId,
      visible: parsed.data.visible,
      sortOrder: parsed.data.sortOrder,
      sourceNotes: parsed.data.sourceNotes || null,
    },
  });
  await recordAudit(user, "create", "client", row.id, `Added ${row.name}`);
  revalidateAll();
  done("Client entry added.", "#clients");
}

export async function updateClientAction(formData: FormData) {
  const user = await requirePermission("company.manage");
  const id = text(formData, "id");
  const parsed = clientFrom(formData);
  if (!parsed.success) fail(formatError(parsed.error), "#clients");

  const logoMediaId = mediaIdOrNull(parsed.data.logoMediaId);
  await prisma.client.update({
    where: { id },
    data: {
      name: parsed.data.name,
      logoMediaId,
      visible: parsed.data.visible,
      sortOrder: parsed.data.sortOrder,
      sourceNotes: parsed.data.sourceNotes || null,
    },
  });
  await recordAudit(user, "update", "client", id, `Updated ${parsed.data.name}`);
  revalidateAll();
  done("Client entry saved.", "#clients");
}

export async function deleteClientAction(formData: FormData) {
  const user = await requirePermission("company.manage");
  const id = text(formData, "id");
  const row = await prisma.client.delete({ where: { id } });
  await recordAudit(user, "delete", "client", id, `Deleted ${row.name}`);
  revalidateAll();
  done("Client entry removed.", "#clients");
}

const teamSchema = z.object({
  name: z.string().trim().min(2, "Add a name").max(160),
  role: z.string().trim().max(120),
  bio: z.string().trim().min(10, "Add the profile text").max(3000),
  portraitMediaId: z.string().trim().max(60),
  sortOrder: z.coerce.number().int().min(0).max(9999),
  published: z.boolean(),
});

function teamFrom(formData: FormData) {
  return teamSchema.safeParse({
    name: text(formData, "name"),
    role: text(formData, "role"),
    bio: text(formData, "bio"),
    portraitMediaId: text(formData, "portraitMediaId"),
    sortOrder: parseNumber(formData.get("sortOrder")),
    published: checkbox(formData.get("published")),
  });
}

export async function addTeamMemberAction(formData: FormData) {
  const user = await requirePermission("company.manage");
  const parsed = teamFrom(formData);
  if (!parsed.success) fail(formatError(parsed.error), "#team");

  const row = await prisma.teamMember.create({
    data: {
      name: parsed.data.name,
      role: parsed.data.role || null,
      bio: parsed.data.bio,
      portraitMediaId: mediaIdOrNull(parsed.data.portraitMediaId),
      sortOrder: parsed.data.sortOrder,
      published: parsed.data.published,
    },
  });
  await recordAudit(user, "create", "team", row.id, `Added ${row.name}`);
  revalidateAll();
  done("Team profile added.", "#team");
}

export async function updateTeamMemberAction(formData: FormData) {
  const user = await requirePermission("company.manage");
  const id = text(formData, "id");
  const parsed = teamFrom(formData);
  if (!parsed.success) fail(formatError(parsed.error), "#team");

  await prisma.teamMember.update({
    where: { id },
    data: {
      name: parsed.data.name,
      role: parsed.data.role || null,
      bio: parsed.data.bio,
      portraitMediaId: mediaIdOrNull(parsed.data.portraitMediaId),
      sortOrder: parsed.data.sortOrder,
      published: parsed.data.published,
    },
  });
  await recordAudit(user, "update", "team", id, `Updated ${parsed.data.name}`);
  revalidateAll();
  done("Team profile saved.", "#team");
}

export async function deleteTeamMemberAction(formData: FormData) {
  const user = await requirePermission("company.manage");
  const id = text(formData, "id");
  const row = await prisma.teamMember.delete({ where: { id } });
  await recordAudit(user, "delete", "team", id, `Deleted ${row.name}`);
  revalidateAll();
  done("Team profile removed.", "#team");
}

const accomplishmentSchema = z.object({
  title: z.string().trim().min(2, "Add a title").max(200),
  description: z.string().trim().min(10, "Add the source description").max(2000),
  year: z.string().trim().max(60),
  published: z.boolean(),
  verificationStatus: z.enum(VERIFICATION_STATUSES),
  verificationNotes: z.string().trim().max(1000),
  sortOrder: z.coerce.number().int().min(0).max(9999),
});

function accomplishmentFrom(formData: FormData) {
  return accomplishmentSchema.safeParse({
    title: text(formData, "title"),
    description: text(formData, "description"),
    year: text(formData, "year"),
    published: checkbox(formData.get("published")),
    verificationStatus: text(formData, "verificationStatus"),
    verificationNotes: text(formData, "verificationNotes"),
    sortOrder: parseNumber(formData.get("sortOrder")),
  });
}

export async function addAccomplishmentAction(formData: FormData) {
  const user = await requirePermission("company.manage");
  const parsed = accomplishmentFrom(formData);
  if (!parsed.success) fail(formatError(parsed.error), "#accomplishments");

  const row = await prisma.accomplishment.create({
    data: {
      ...parsed.data,
      year: parsed.data.year || null,
      verificationNotes: parsed.data.verificationNotes || null,
    },
  });
  await recordAudit(user, "create", "accomplishment", row.id, `Added ${row.title}`);
  revalidateAll();
  done("Accomplishment added.", "#accomplishments");
}

export async function updateAccomplishmentAction(formData: FormData) {
  const user = await requirePermission("company.manage");
  const id = text(formData, "id");
  const parsed = accomplishmentFrom(formData);
  if (!parsed.success) fail(formatError(parsed.error), "#accomplishments");

  await prisma.accomplishment.update({
    where: { id },
    data: {
      ...parsed.data,
      year: parsed.data.year || null,
      verificationNotes: parsed.data.verificationNotes || null,
    },
  });
  await recordAudit(user, "update", "accomplishment", id, `Updated ${parsed.data.title}`);
  revalidateAll();
  done("Accomplishment saved.", "#accomplishments");
}

export async function deleteAccomplishmentAction(formData: FormData) {
  const user = await requirePermission("company.manage");
  const id = text(formData, "id");
  const row = await prisma.accomplishment.delete({ where: { id } });
  await recordAudit(user, "delete", "accomplishment", id, `Deleted ${row.title}`);
  revalidateAll();
  done("Accomplishment removed.", "#accomplishments");
}
