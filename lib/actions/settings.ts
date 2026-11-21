"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionState } from "@/lib/action-state";
import { requirePermission } from "@/lib/admin-access";
import { recordAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";

const ALLOWED_PREFIXES = [
  "org.",
  "branding.",
  "contact.",
  "social.",
  "seo.",
  "theme.",
  "footer.",
  "general.",
];

const BLOCKED_KEYS = new Set([
  "seo.verificationToken",
  "contact.smtpPassword",
  "contact.apiKey",
]);

export async function updateSettingsAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requirePermission("settings.manage");
  const requestedReturn = String(formData.get("returnTo") ?? "");
  const returnTo =
    requestedReturn === "/admin/appearance" ? "/admin/appearance" : "/admin/settings";
  const entries: Array<{ key: string; value: string }> = [];

  for (const [key, raw] of formData.entries()) {
    if (typeof raw !== "string") continue;
    if (!ALLOWED_PREFIXES.some((prefix) => key.startsWith(prefix))) continue;
    if (BLOCKED_KEYS.has(key)) continue;
    if (!/^[a-z0-9]+\.[a-zA-Z0-9._-]+$/.test(key)) continue;
    entries.push({ key, value: raw.trim() });
  }

  if (!entries.length) {
    return { ok: false, message: "No editable settings were submitted." };
  }

  try {
    await prisma.$transaction(
      entries.map((entry) =>
        prisma.siteSetting.upsert({
          where: { key: entry.key },
          create: { key: entry.key, value: entry.value },
          update: { value: entry.value },
        }),
      ),
    );
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof Error ? error.message : "The settings could not be saved.",
    };
  }

  await recordAudit(
    user,
    "update",
    "settings",
    "site",
    entries.map((entry) => entry.key).join(", ").slice(0, 500),
  );
  revalidatePath("/", "layout");
  revalidatePath("/admin/settings");
  revalidatePath("/admin/appearance");
  redirect(`${returnTo}?saved=1`);
}
