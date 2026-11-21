import { beforeEach, describe, expect, it, vi } from "vitest";

const getServerSessionMock = vi.fn((..._args: unknown[]): unknown => null);
const findUniqueMock = vi.fn((..._args: unknown[]): unknown => null);
const redirectMock = vi.fn((..._args: unknown[]): never => {
  throw new Error("NEXT_REDIRECT");
});

vi.mock("@/lib/db", () => ({
  prisma: { adminUser: { findUnique: (...args: unknown[]) => findUniqueMock(...args) } },
}));

vi.mock("@/lib/permissions", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/permissions")>();
  return {
    ...actual,
    effectivePermissions: async () => ["dashboard.view"],
  };
});

vi.mock("next-auth", async (importOriginal) => {
  const actual = await importOriginal<typeof import("next-auth")>();
  return {
    ...actual,
    getServerSession: (...args: unknown[]) => getServerSessionMock(...args),
  };
});

vi.mock("next/navigation", () => ({
  redirect: (...args: unknown[]) => redirectMock(...args),
}));

import { requireAdmin } from "@/lib/auth";

describe("requireAdmin", () => {
  beforeEach(() => {
    getServerSessionMock.mockReset();
    findUniqueMock.mockReset();
    redirectMock.mockClear();
  });

  it("returns the authenticated user", async () => {
    getServerSessionMock.mockResolvedValue({
      user: { id: "user-1", email: "staff@example.com", role: "ADMIN" },
    });
    findUniqueMock.mockResolvedValue({
      id: "user-1",
      email: "staff@example.com",
      name: "Staff",
      role: "ADMIN",
      permissions: null,
      active: true,
    });
    await expect(requireAdmin()).resolves.toMatchObject({
      id: "user-1",
      email: "staff@example.com",
      permissions: ["dashboard.view"],
    });
    expect(redirectMock).not.toHaveBeenCalled();
  });

  it("redirects to the login page without a session", async () => {
    getServerSessionMock.mockResolvedValue(null);
    await expect(requireAdmin()).rejects.toThrow("NEXT_REDIRECT");
    expect(redirectMock).toHaveBeenCalledWith("/admin/login");
  });

  it("treats a session without a user id as unauthenticated", async () => {
    getServerSessionMock.mockResolvedValue({ user: { email: "staff@example.com" } });
    await expect(requireAdmin()).rejects.toThrow("NEXT_REDIRECT");
    expect(redirectMock).toHaveBeenCalledWith("/admin/login");
  });

  it("redirects deactivated accounts", async () => {
    getServerSessionMock.mockResolvedValue({
      user: { id: "user-1", email: "staff@example.com", role: "ADMIN" },
    });
    findUniqueMock.mockResolvedValue({
      id: "user-1",
      email: "staff@example.com",
      name: "Staff",
      role: "ADMIN",
      permissions: null,
      active: false,
    });
    await expect(requireAdmin()).rejects.toThrow("NEXT_REDIRECT");
    expect(redirectMock).toHaveBeenCalledWith("/admin/login");
  });
});
