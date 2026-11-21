import type { Permission } from "@/lib/permissions";

export type AdminNavItem = {
  group: string;
  href: string;
  label: string;
  permission?: Permission;
};

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { group: "Overview", href: "/admin", label: "Dashboard", permission: "dashboard.view" },
  { group: "Website", href: "/admin/pages", label: "Pages", permission: "pages.manage" },
  {
    group: "Website",
    href: "/admin/navigation",
    label: "Navigation",
    permission: "navigation.manage",
  },
  {
    group: "Website",
    href: "/admin/redirects",
    label: "Redirects",
    permission: "navigation.manage",
  },
  { group: "Website", href: "/admin/media", label: "Media library", permission: "media.manage" },
  {
    group: "Website",
    href: "/admin/appearance",
    label: "Appearance & SEO",
    permission: "settings.manage",
  },
  { group: "Content", href: "/admin/projects", label: "Projects", permission: "projects.manage" },
  { group: "Content", href: "/admin/services", label: "Services", permission: "services.manage" },
  {
    group: "Content",
    href: "/admin/company",
    label: "Company profile",
    permission: "company.manage",
  },
  { group: "Content", href: "/admin/clients", label: "Clients", permission: "clients.manage" },
  {
    group: "Content",
    href: "/admin/accomplishments",
    label: "Accomplishments",
    permission: "company.manage",
  },
  {
    group: "Content",
    href: "/admin/hse-quality",
    label: "HSE & quality",
    permission: "company.manage",
  },
  {
    group: "Content",
    href: "/admin/testimonials",
    label: "Testimonials",
    permission: "pages.manage",
  },
  {
    group: "Operations",
    href: "/admin/inquiries",
    label: "Inquiries & CRM",
    permission: "inquiries.manage",
  },
  { group: "Operations", href: "/admin/reports", label: "Reports", permission: "reports.view" },
  { group: "Operations", href: "/admin/users", label: "Users & roles", permission: "users.manage" },
  {
    group: "Operations",
    href: "/admin/audit",
    label: "Audit log",
    permission: "audit.view",
  },
  {
    group: "System",
    href: "/admin/settings",
    label: "System settings",
    permission: "settings.manage",
  },
];

export const ADMIN_NAV_GROUPS = ["Overview", "Website", "Content", "Operations", "System"];
