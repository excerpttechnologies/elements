"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark } from "@/components/brand-mark";
import { AdminSignOut } from "@/components/admin/admin-sign-out";
import type { AdminNavItem } from "@/lib/admin-nav-items";
import { cn } from "@/lib/format";

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
}

function GroupedLinks({ items, onNavigate }: { items: AdminNavItem[]; onNavigate?: () => void }) {
  const pathname = usePathname();
  const groups = Array.from(new Set(items.map((item) => item.group)));

  return (
    <div className="space-y-6">
      {groups.map((group) => (
        <div key={group}>
          <p className="px-3 text-[0.58rem] font-semibold uppercase tracking-[0.22em] text-white/35">
            {group}
          </p>
          <ul className="mt-2 space-y-0.5">
            {items
              .filter((item) => item.group === group)
              .map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={`${item.group}-${item.href}-${item.label}`}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex min-h-9 items-center gap-2.5 border-l-2 px-3 py-1.5 text-[0.82rem] transition-colors",
                        active
                          ? "border-amber bg-white/[0.07] font-semibold text-white"
                          : "border-transparent text-white/65 hover:bg-white/[0.04] hover:text-white",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "h-1 w-1 shrink-0 rounded-full",
                          active ? "bg-amber" : "bg-white/25",
                        )}
                      />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function AdminSidebar({
  items,
  email,
  role,
}: {
  items: AdminNavItem[];
  email: string;
  role: string;
}) {
  return (
    <aside className="hidden w-[258px] shrink-0 flex-col bg-ink lg:flex">
      <div className="sticky top-0 flex h-screen flex-col">
        <div className="border-b border-white/10 px-5 py-5">
          <Link href="/admin" className="inline-flex" aria-label="EEPL administration">
            <BrandMark inverse compact />
          </Link>
          <p className="mt-3 text-[0.58rem] uppercase tracking-[0.22em] text-white/35">
            Content management
          </p>
        </div>
        <nav aria-label="Administration" className="flex-1 overflow-y-auto px-2 py-5">
          <GroupedLinks items={items} />
        </nav>
        <div className="border-t border-white/10 p-4">
          <p className="truncate text-xs font-semibold text-white">{email}</p>
          <p className="mt-0.5 text-[0.62rem] uppercase tracking-[0.14em] text-white/40">
            {role.replace(/_/g, " ")}
          </p>
          <div className="mt-3 flex items-center justify-between text-xs">
            <Link href="/" target="_blank" className="text-white/55 hover:text-white">
              View site ↗
            </Link>
            <AdminSignOut className="font-semibold text-white/55 underline underline-offset-4 hover:text-white" />
          </div>
        </div>
      </div>
    </aside>
  );
}

export function AdminMobileNav({
  items,
  email,
  role,
}: {
  items: AdminNavItem[];
  email: string;
  role: string;
}) {
  return (
    <details className="group border-b border-white/10 bg-ink text-white lg:hidden">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 [&::-webkit-details-marker]:hidden">
        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-white/60">
          Administration menu
        </span>
        <span aria-hidden="true" className="text-lg text-amber group-open:rotate-45">
          +
        </span>
      </summary>
      <nav aria-label="Administration mobile" className="max-h-[70vh] overflow-y-auto px-2 pb-5">
        <GroupedLinks items={items} />
        <div className="mt-5 border-t border-white/10 px-3 pt-4 text-xs text-white/50">
          <p className="truncate text-white">{email}</p>
          <p className="mt-0.5 uppercase tracking-[0.12em]">{role.replace(/_/g, " ")}</p>
          <AdminSignOut className="mt-3 font-semibold text-white underline underline-offset-4" />
        </div>
      </nav>
    </details>
  );
}
