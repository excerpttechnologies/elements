import type { Metadata } from "next";
import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { AdminMobileNav, AdminSidebar } from "@/components/admin/admin-sidebar";
import { AdminSignOut } from "@/components/admin/admin-sign-out";
import { requireAdmin } from "@/lib/auth";
import { ADMIN_NAV_ITEMS } from "@/lib/admin-nav-items";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { updateNotificationReadAction } from "@/lib/actions/testimonials";

export const metadata: Metadata = {
  title: "Administration",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAdmin();
  const [notifications, unreadCount] = await Promise.all([
    prisma.notification.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
    prisma.notification.count({ where: { read: false } }),
  ]);

  const items = ADMIN_NAV_ITEMS.filter(
    (item) => !item.permission || can(user.permissions, item.permission),
  );

  return (
    <div className="flex min-h-screen bg-[#f3f1ec]">
      <AdminSidebar items={items} email={user.email} role={user.role} />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
          <div className="flex min-h-14 items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <Link href="/admin" className="lg:hidden" aria-label="EEPL administration">
                <BrandMark compact />
              </Link>
              <form action="/admin/pages" className="hidden sm:block">
                <label htmlFor="admin-search" className="sr-only">
                  Search administration
                </label>
                <input
                  id="admin-search"
                  name="q"
                  type="search"
                  placeholder="Search pages…"
                  className="h-9 w-56 border border-line bg-paper px-3 text-xs text-ink outline-none placeholder:text-muted focus:border-orange sm:w-64"
                />
              </form>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-3">
              <details className="relative">
                <summary className="inline-flex h-9 cursor-pointer list-none items-center gap-1.5 border border-line bg-white px-2.5 text-xs font-semibold text-ink [&::-webkit-details-marker]:hidden">
                  <span aria-hidden="true" className="text-base leading-none text-orange">
                    +
                  </span>
                  <span className="hidden sm:inline">Create</span>
                </summary>
                <div className="absolute right-0 z-50 mt-2 w-52 border border-line bg-white p-1.5 shadow-xl">
                  {can(user.permissions, "pages.manage") && (
                    <Link href="/admin/pages/new" className="admin-menu-link">
                      New page
                    </Link>
                  )}
                  {can(user.permissions, "projects.manage") && (
                    <Link href="/admin/projects/new" className="admin-menu-link">
                      New project
                    </Link>
                  )}
                  {can(user.permissions, "services.manage") && (
                    <Link href="/admin/services/new" className="admin-menu-link">
                      New service
                    </Link>
                  )}
                  {can(user.permissions, "media.manage") && (
                    <Link href="/admin/media" className="admin-menu-link">
                      Upload media
                    </Link>
                  )}
                  {can(user.permissions, "pages.manage") && (
                    <Link href="/admin/testimonials" className="admin-menu-link">
                      Add testimonial
                    </Link>
                  )}
                </div>
              </details>

              <details className="relative">
                <summary className="relative inline-flex h-9 cursor-pointer list-none items-center border border-line bg-white px-2.5 text-xs font-semibold text-ink [&::-webkit-details-marker]:hidden">
                  <span className="hidden sm:inline">Notifications</span>
                  <span aria-hidden="true" className="sm:hidden">
                    Bell
                  </span>
                  {unreadCount > 0 && (
                    <span className="ml-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-orange px-1 text-[0.58rem] font-bold text-white">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </summary>
                <div className="absolute right-0 z-50 mt-2 w-80 border border-line bg-white shadow-xl">
                  <div className="border-b border-line px-4 py-3">
                    <p className="text-sm font-semibold text-ink">Notifications</p>
                    <p className="mt-0.5 text-xs text-muted">
                      {unreadCount ? `${unreadCount} unread` : "You are up to date"}
                    </p>
                  </div>
                  {notifications.length ? (
                    <ul className="max-h-80 divide-y divide-line/70 overflow-y-auto">
                      {notifications.map((notification) => (
                        <li key={notification.id}>
                          <Link
                            href={notification.href || "/admin"}
                            className="block px-4 py-3 hover:bg-paper"
                          >
                            <p className="text-xs font-semibold text-ink">
                              {notification.title}
                            </p>
                            <p className="mt-1 line-clamp-2 text-xs text-muted">
                              {notification.message}
                            </p>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="px-4 py-5 text-xs text-muted">
                      Workflow and enquiry alerts will appear here.
                    </p>
                  )}
                  {unreadCount > 0 && (
                    <form action={updateNotificationReadAction} className="border-t border-line p-2">
                      <button
                        type="submit"
                        className="w-full px-3 py-2 text-left text-xs font-semibold text-ink-muted hover:bg-paper hover:text-ink"
                      >
                        Mark all as read
                      </button>
                    </form>
                  )}
                </div>
              </details>

              <Link
                href="/"
                target="_blank"
                className="hidden h-9 items-center border border-line bg-white px-2.5 text-xs font-semibold text-ink hover:border-orange sm:inline-flex"
              >
                View site ↗
              </Link>
              <AdminSignOut className="hidden h-9 items-center border border-line bg-white px-2.5 text-xs font-semibold text-ink hover:border-orange md:inline-flex" />
            </div>
          </div>
          <AdminMobileNav items={items} email={user.email} role={user.role} />
        </header>

        <main id="main" className="mx-auto w-full max-w-[1500px] flex-1 px-4 py-6 sm:px-6 md:py-8">
          {children}
        </main>

        <footer className="border-t border-line bg-white py-3">
          <div className="mx-auto flex w-full max-w-[1500px] flex-col gap-1 px-4 text-[0.68rem] text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <span>
              Server-validated content. Changes are audited and public pages revalidate
              automatically.
            </span>
            <span>EEPL content management</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
