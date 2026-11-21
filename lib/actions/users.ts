"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { z } from "zod";
import type { ActionState } from "@/lib/action-state";
import { requirePermission } from "@/lib/admin-access";
import { recordAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { checkbox } from "@/lib/format";
import {
  ALL_PERMISSIONS,
  isRoleKey,
  ROLE_KEYS,
  type Permission,
} from "@/lib/permissions";

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function selectedPermissions(formData: FormData): Permission[] {
  const values = formData.getAll("permissions").map(String);
  return ALL_PERMISSIONS.filter((permission) => values.includes(permission));
}

const emailSchema = z.string().trim().toLowerCase().email().max(200);

export async function createUserAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const actor = await requirePermission("users.manage");
  const name = text(formData, "name");
  const email = text(formData, "email").toLowerCase();
  const password = String(formData.get("password") ?? "");
  const role = text(formData, "role");
  const permissions = selectedPermissions(formData);

  const parsedEmail = emailSchema.safeParse(email);
  if (!parsedEmail.success) {
    return { ok: false, message: "Enter a valid email address.", errors: { email: "Invalid email" } };
  }
  if (!isRoleKey(role)) {
    return { ok: false, message: "Choose a valid role." };
  }
  if (password.length < 12) {
    return {
      ok: false,
      message: "Use a password of at least 12 characters.",
      errors: { password: "At least 12 characters" },
    };
  }
  const duplicate = await prisma.adminUser.findUnique({ where: { email } });
  if (duplicate) {
    return { ok: false, message: "An account already exists for that email." };
  }

  const user = await prisma.adminUser.create({
    data: {
      name: name || null,
      email,
      passwordHash: await bcrypt.hash(password, 12),
      role,
      permissions: permissions.length ? JSON.stringify(permissions) : null,
    },
  });
  await recordAudit(actor, "create", "user", user.id, `${email} (${role})`);
  revalidatePath("/admin/users");
  redirect("/admin/users?saved=created");
}

export async function updateUserAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const actor = await requirePermission("users.manage");
  const id = text(formData, "id");
  const name = text(formData, "name");
  const role = text(formData, "role");
  const active = checkbox(formData.get("active"));
  const permissions = selectedPermissions(formData);
  const user = await prisma.adminUser.findUnique({ where: { id } });
  if (!user) return { ok: false, message: "Account not found." };
  if (!isRoleKey(role)) return { ok: false, message: "Choose a valid role." };
  if (id === actor.id && !active) {
    return { ok: false, message: "You cannot deactivate your own account." };
  }
  if (id === actor.id && role !== user.role) {
    const remaining = await prisma.adminUser.count({
      where: { role: "SUPER_ADMIN", active: true, id: { not: id } },
    });
    if (user.role === "SUPER_ADMIN" && remaining === 0) {
      return { ok: false, message: "Keep at least one active Super Admin account." };
    }
  }

  await prisma.adminUser.update({
    where: { id },
    data: {
      name: name || null,
      role,
      active,
      permissions: permissions.length ? JSON.stringify(permissions) : null,
    },
  });
  await recordAudit(actor, "update", "user", id, `${user.email} (${role})`);
  revalidatePath("/admin/users");
  redirect("/admin/users?saved=updated");
}

export async function resetUserPasswordAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const actor = await requirePermission("users.manage");
  const id = text(formData, "id");
  const password = String(formData.get("password") ?? "");
  if (password.length < 12) {
    return {
      ok: false,
      message: "Use a password of at least 12 characters.",
      errors: { password: "At least 12 characters" },
    };
  }
  const user = await prisma.adminUser.findUnique({ where: { id } });
  if (!user) return { ok: false, message: "Account not found." };

  await prisma.adminUser.update({
    where: { id },
    data: { passwordHash: await bcrypt.hash(password, 12) },
  });
  await recordAudit(actor, "reset-password", "user", id, user.email);
  revalidatePath("/admin/users");
  redirect("/admin/users?saved=password");
}

export async function deleteUserAction(formData: FormData) {
  const actor = await requirePermission("users.manage");
  const id = text(formData, "id");
  if (id === actor.id) redirect("/admin/users?error=You%20cannot%20delete%20your%20own%20account");
  const user = await prisma.adminUser.findUnique({ where: { id } });
  if (!user) redirect("/admin/users?error=Account%20not%20found");
  if (user.role === "SUPER_ADMIN") {
    const remaining = await prisma.adminUser.count({
      where: { role: "SUPER_ADMIN", active: true, id: { not: id } },
    });
    if (remaining === 0) {
      redirect("/admin/users?error=Keep%20at%20least%20one%20active%20Super%20Admin");
    }
  }
  await prisma.adminUser.delete({ where: { id } });
  await recordAudit(actor, "delete", "user", id, user.email);
  revalidatePath("/admin/users");
  redirect("/admin/users?deleted=1");
}

export async function saveRoleAction(formData: FormData) {
  const actor = await requirePermission("users.manage");
  const key = text(formData, "key");
  if (!ROLE_KEYS.includes(key as (typeof ROLE_KEYS)[number])) {
    redirect("/admin/users?error=Unknown%20role");
  }
  const permissions = selectedPermissions(formData);
  const role = await prisma.role.findUnique({ where: { key } });
  if (!role) redirect("/admin/users?error=Role%20not%20seeded");
  await prisma.role.update({
    where: { key },
    data: { permissions: JSON.stringify(permissions) },
  });
  await recordAudit(actor, "update-permissions", "role", key, key);
  revalidatePath("/admin/users");
  redirect("/admin/users?saved=role");
}
