"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionState } from "@/lib/action-state";
import { requirePermission } from "@/lib/admin-access";
import { recordAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { checkbox, parseNumber } from "@/lib/format";

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function validHref(value: string) {
  return (
    (value.startsWith("/") && !value.startsWith("//")) ||
    value.startsWith("https://") ||
    value.startsWith("mailto:") ||
    value.startsWith("tel:")
  );
}

function revalidateNavigation() {
  revalidatePath("/", "layout");
  revalidatePath("/admin/navigation");
}

export async function saveNavigationAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requirePermission("navigation.manage");
  const id = text(formData, "id");
  const menu = text(formData, "menu");
  const label = text(formData, "label");
  const href = text(formData, "href");
  const external = checkbox(formData.get("external"));
  const visible = checkbox(formData.get("visible"));
  const sortOrder = parseNumber(formData.get("sortOrder"));

  if (!["HEADER", "FOOTER"].includes(menu)) {
    return { ok: false, message: "Choose the header or footer menu." };
  }
  if (label.length < 2 || label.length > 80) {
    return { ok: false, message: "Enter a label between 2 and 80 characters." };
  }
  if (!validHref(href)) {
    return {
      ok: false,
      message: "Enter a site path starting with /, or an https, mailto or tel link.",
    };
  }

  if (id) {
    const existing = await prisma.navigationItem.findUnique({ where: { id } });
    if (!existing) return { ok: false, message: "Navigation item not found." };
    await prisma.navigationItem.update({
      where: { id },
      data: { menu, label, href, external, visible, sortOrder },
    });
    await recordAudit(user, "update", "navigation", id, label);
  } else {
    const item = await prisma.navigationItem.create({
      data: { menu, label, href, external, visible, sortOrder },
    });
    await recordAudit(user, "create", "navigation", item.id, label);
  }
  revalidateNavigation();
  redirect("/admin/navigation?saved=1");
}

export async function deleteNavigationAction(formData: FormData) {
  const user = await requirePermission("navigation.manage");
  const id = text(formData, "id");
  const item = await prisma.navigationItem.findUnique({ where: { id } });
  if (!item) redirect("/admin/navigation?error=Item%20not%20found");
  await prisma.navigationItem.delete({ where: { id } });
  await recordAudit(user, "delete", "navigation", id, item.label);
  revalidateNavigation();
  redirect("/admin/navigation?deleted=1");
}

export async function moveNavigationAction(formData: FormData) {
  const user = await requirePermission("navigation.manage");
  const id = text(formData, "id");
  const direction = text(formData, "direction") === "up" ? -1 : 1;
  const item = await prisma.navigationItem.findUnique({ where: { id } });
  if (!item) redirect("/admin/navigation?error=Item%20not%20found");
  const items = await prisma.navigationItem.findMany({
    where: { menu: item.menu },
    orderBy: [{ sortOrder: "asc" }, { label: "asc" }],
  });
  const index = items.findIndex((entry) => entry.id === id);
  const target = index + direction;
  if (target >= 0 && target < items.length) {
    const reordered = [...items];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    await prisma.$transaction(
      reordered.map((entry, position) =>
        prisma.navigationItem.update({
          where: { id: entry.id },
          data: { sortOrder: position },
        }),
      ),
    );
    await recordAudit(user, "reorder", "navigation", id, item.label);
    revalidateNavigation();
  }
  redirect("/admin/navigation?saved=order");
}
