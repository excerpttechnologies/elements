"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requirePermission } from "@/lib/admin-access";
import { recordAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { checkbox } from "@/lib/format";

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

const schema = z.object({
  fromPath: z
    .string()
    .trim()
    .min(2)
    .max(300)
    .regex(/^\/[a-z0-9\-/]*$/, "Use a site path beginning with /"),
  toPath: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .refine(
      (value) =>
        value.startsWith("/") || value.startsWith("https://") || value.startsWith("http://"),
      "Use a site path or full http(s) URL",
    ),
  statusCode: z.coerce.number().int().refine((value) => value === 301 || value === 302),
  active: z.boolean(),
});

function parse(formData: FormData) {
  return schema.safeParse({
    fromPath: text(formData, "fromPath"),
    toPath: text(formData, "toPath"),
    statusCode: text(formData, "statusCode"),
    active: checkbox(formData.get("active")),
  });
}

function fail(message: string): never {
  redirect(`/admin/redirects?error=${encodeURIComponent(message)}`);
}

export async function saveRedirectAction(formData: FormData) {
  const user = await requirePermission("navigation.manage");
  const id = text(formData, "id");
  const parsed = parse(formData);
  if (!parsed.success) fail(parsed.error.issues[0]?.message ?? "Check the redirect");
  const duplicate = await prisma.redirect.findFirst({
    where: { fromPath: parsed.data.fromPath, id: { not: id || undefined } },
  });
  if (duplicate) fail("A redirect already exists for that path");

  if (id) {
    await prisma.redirect.update({ where: { id }, data: parsed.data });
    await recordAudit(user, "update", "redirect", id, parsed.data.fromPath);
  } else {
    const row = await prisma.redirect.create({ data: parsed.data });
    await recordAudit(user, "create", "redirect", row.id, row.fromPath);
  }
  revalidatePath("/", "layout");
  revalidatePath("/admin/redirects");
  redirect("/admin/redirects?saved=1");
}

export async function deleteRedirectAction(formData: FormData) {
  const user = await requirePermission("navigation.manage");
  const id = text(formData, "id");
  const row = await prisma.redirect.delete({ where: { id } });
  await recordAudit(user, "delete", "redirect", id, row.fromPath);
  revalidatePath("/", "layout");
  revalidatePath("/admin/redirects");
  redirect("/admin/redirects?deleted=1");
}
