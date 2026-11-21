import { prisma } from "@/lib/db";

export const PERMISSIONS = {
  "dashboard.view": "View dashboard",
  "pages.manage": "Create and edit pages",
  "pages.publish": "Publish pages",
  "projects.manage": "Manage projects",
  "projects.publish": "Publish projects",
  "services.manage": "Manage services",
  "company.manage": "Manage company content",
  "clients.manage": "Manage clients",
  "media.manage": "Manage media library",
  "inquiries.manage": "Manage inquiries",
  "inquiries.export": "Export inquiries",
  "settings.manage": "Manage website settings",
  "navigation.manage": "Manage navigation",
  "users.manage": "Manage users and roles",
  "reports.view": "View reports",
  "audit.view": "View audit logs",
} as const;

export type Permission = keyof typeof PERMISSIONS;
export const ALL_PERMISSIONS = Object.keys(PERMISSIONS) as Permission[];

export const ROLE_DEFINITIONS = {
  SUPER_ADMIN: {
    name: "Super Admin",
    description: "Unrestricted access, including users and system settings.",
    permissions: ALL_PERMISSIONS,
  },
  ADMIN: {
    name: "Administrator",
    description: "Manages website content and operational modules.",
    permissions: ALL_PERMISSIONS.filter(
      (permission) => permission !== "users.manage",
    ),
  },
  CONTENT_EDITOR: {
    name: "Content Editor",
    description: "Creates and edits content without system or account access.",
    permissions: [
      "dashboard.view",
      "pages.manage",
      "projects.manage",
      "services.manage",
      "company.manage",
      "clients.manage",
      "media.manage",
    ] as Permission[],
  },
  PROJECT_MANAGER: {
    name: "Project Manager",
    description: "Manages projects, galleries and project media.",
    permissions: [
      "dashboard.view",
      "projects.manage",
      "projects.publish",
      "media.manage",
    ] as Permission[],
  },
  INQUIRY_MANAGER: {
    name: "Inquiry Manager",
    description: "Manages enquiries, follow-ups and exports.",
    permissions: [
      "dashboard.view",
      "inquiries.manage",
      "inquiries.export",
      "reports.view",
    ] as Permission[],
  },
  VIEWER: {
    name: "Viewer",
    description: "Read-only dashboard and reports access.",
    permissions: ["dashboard.view", "reports.view"] as Permission[],
  },
} as const;

export type RoleKey = keyof typeof ROLE_DEFINITIONS;

export const ROLE_KEYS = Object.keys(ROLE_DEFINITIONS) as RoleKey[];

export function isRoleKey(value: string): value is RoleKey {
  return ROLE_KEYS.includes(value as RoleKey);
}

export function parsePermissionList(value: string | null | undefined): Permission[] {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is Permission =>
        typeof item === "string" && item in PERMISSIONS,
    );
  } catch {
    return [];
  }
}

export async function permissionsForRole(role: string): Promise<Permission[]> {
  const record = await prisma.role.findUnique({ where: { key: role } });
  if (record) {
    const configured = parsePermissionList(record.permissions);
    if (configured.length) return configured;
  }
  return [...(ROLE_DEFINITIONS[isRoleKey(role) ? role : "VIEWER"].permissions)];
}

export async function effectivePermissions(
  role: string,
  override: string | null,
): Promise<Permission[]> {
  const overrides = parsePermissionList(override);
  return overrides.length ? overrides : permissionsForRole(role);
}

export function can(
  permissions: readonly Permission[],
  permission: Permission,
): boolean {
  return permissions.includes(permission);
}
