import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth", () => ({
  getAdminSession: async () => null,
}));

vi.mock("next/navigation", () => ({
  redirect: (url: string): never => {
    throw new Error(`REDIRECT:${url}`);
  },
}));

import AdminLoginPage from "@/app/admin/login/page";

describe("AdminLoginPage", () => {
  it("removes credentials from the URL instead of treating them as sign-in data", async () => {
    await expect(
      AdminLoginPage({
        searchParams: Promise.resolve({
          email: "staff@example.com",
          password: "not-a-real-password",
        }),
      }),
    ).rejects.toThrow("REDIRECT:/admin/login?credentialsInUrl=1");
  });
});
