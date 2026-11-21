"use client";

import { signOut } from "next-auth/react";

export function AdminSignOut({ className = "" }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/admin/login" })}
      className={className}
    >
      Sign out
    </button>
  );
}
