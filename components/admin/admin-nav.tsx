"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { adminNav } from "@/lib/site";
import { cn } from "@/lib/format";

export function AdminNav({ email }: { email: string }) {
  const pathname = usePathname();

  return (
    <div className="border-b border-line bg-white">
      <div className="container-x flex flex-col gap-0 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Administration" className="-mx-1 overflow-x-auto">
          <ul className="flex items-center gap-1">
            {adminNav.map((item) => {
              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "inline-flex min-h-11 items-center whitespace-nowrap border-b-2 px-3 text-sm font-semibold transition-colors",
                      active
                        ? "border-orange text-ink"
                        : "border-transparent text-muted hover:text-ink",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center justify-between gap-4 border-t border-line/70 py-2 lg:border-0 lg:py-0">
          <span className="truncate text-xs text-muted">{email}</span>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/admin/login" })}
            className="text-xs font-semibold text-muted underline underline-offset-4 hover:text-ink"
          >
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
