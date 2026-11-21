import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { can, type Permission } from "@/lib/permissions";

export async function requirePermission(permission: Permission) {
  const user = await requireAdmin();
  if (!can(user.permissions, permission)) {
    redirect(
      `/admin?error=${encodeURIComponent(
        "Your role does not have permission to perform that action.",
      )}`,
    );
  }
  return user;
}
