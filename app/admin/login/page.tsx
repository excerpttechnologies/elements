import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BrandMark } from "@/components/brand-mark";
import { LoginForm } from "@/components/admin/login-form";
import { getAdminSession } from "@/lib/auth";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Staff sign in",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{
    callbackUrl?: string;
    credentialsInUrl?: string;
    email?: string;
    password?: string;
  }>;
}) {
  const session = await getAdminSession();
  if (session?.user?.id) redirect("/admin");

  const { callbackUrl, credentialsInUrl, email, password } = await searchParams;
  if (email !== undefined || password !== undefined) {
    redirect("/admin/login?credentialsInUrl=1");
  }

  const safeCallback =
    callbackUrl && callbackUrl.startsWith("/admin") ? callbackUrl : "/admin";

  return (
    <main id="main" className="grid min-h-screen bg-paper lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-ink p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,.25) 1px, transparent 1px)",
            backgroundSize: "88px 88px",
          }}
        />
        <div className="relative">
          <BrandMark inverse />
        </div>
        <div className="relative max-w-md">
          <p className="eyebrow eyebrow-inverse">Content administration</p>
          <h1 className="mt-4 text-4xl leading-tight">
            Manage the company record, not the source code.
          </h1>
          <p className="mt-4 text-sm leading-6 text-white/55">
            Projects, services, policy text, clients, imagery and enquiries are all stored
            in the database. Edits here publish to the public site after validation.
          </p>
        </div>
        <p className="relative text-xs text-white/55">
          {site.sourceLabel}. Profile-era claims and ongoing statuses remain marked for
          review.
        </p>
      </div>

      <div className="flex flex-col justify-center px-5 py-12 sm:px-10 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <div className="lg:hidden">
            <BrandMark />
          </div>
          <p className="eyebrow mt-10 lg:mt-0">Authorised staff</p>
          <h2 className="mt-3 text-3xl">Sign in to the admin area</h2>
          <p className="mt-3 text-sm leading-6 text-muted">
            Use the account created by the EEPL site administrator. Sessions expire after
            eight hours.
          </p>

          <LoginForm
            callbackUrl={safeCallback}
            credentialsInUrl={credentialsInUrl === "1"}
          />

          <p className="mt-8 text-xs text-muted">
            <Link href="/" className="underline underline-offset-4 hover:text-ink">
              ← Return to the public website
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
