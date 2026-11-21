import type { NextAuthOptions } from "next-auth";
import { getServerSession } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import {
  effectivePermissions,
  type Permission,
} from "@/lib/permissions";

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 },
  pages: { signIn: "/admin/login" },
  providers: [
    CredentialsProvider({
      name: "EEPL staff",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        const email = credentials?.email?.trim().toLowerCase();
        const password = credentials?.password ?? "";
        if (!email || !password) return null;

        const forwarded =
          (req?.headers?.["x-forwarded-for"] as string | undefined) ?? "unknown";
        const ip = forwarded.split(",")[0]?.trim() || "unknown";
        const attempt = rateLimit(`login:${ip}:${email}`, 8, 15 * 60 * 1000);
        if (!attempt.ok) return null;

        const user = await prisma.adminUser.findUnique({ where: { email } });
        if (!user) {
          // Keep a comparable cost even when the account does not exist.
          await bcrypt.compare(password, "$2a$12$invalidsaltinvalidsaltinvalidsaltinvalidsaltinva");
          return null;
        }

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid || !user.active) return null;

        await prisma.$transaction([
          prisma.adminUser.update({
            where: { id: user.id },
            data: { lastLoginAt: new Date() },
          }),
          prisma.loginHistory.create({
            data: { userId: user.id, email: user.email, ip, success: true },
          }),
        ]);

        return {
          id: user.id,
          email: user.email,
          name: user.name ?? user.email,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role ?? "ADMIN";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id ?? "");
        session.user.role = String(token.role ?? "ADMIN");
      }
      return session;
    },
  },
};

export type AdminIdentity = {
  id: string;
  email: string;
  name: string | null;
  role: string;
  permissions: Permission[];
};

export async function getAdminSession() {
  return getServerSession(authOptions);
}

export async function requireAdmin(): Promise<AdminIdentity> {
  const session = await getAdminSession();
  if (!session?.user?.id) redirect("/admin/login");

  const user = await prisma.adminUser.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      permissions: true,
      active: true,
    },
  });
  if (!user || !user.active) redirect("/admin/login");

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    permissions: await effectivePermissions(user.role, user.permissions),
  };
}
