"use client";

import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center bg-paper px-5 py-16">
      <div className="mx-auto max-w-xl border border-line bg-white p-8">
        <p className="eyebrow">Something went wrong</p>
        <h1 className="mt-3 text-3xl">This page could not be loaded.</h1>
        <p className="mt-4 text-sm leading-6 text-muted">
          The request failed on the server. Try again; if the problem continues, use the
          contact page and the EEPL team will follow up.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={() => reset()} className="btn-primary">
            Try again
          </button>
          <Link href="/" className="btn-outline">
            Return home
          </Link>
          <Link href="/contact" className="btn-outline">
            Contact
          </Link>
        </div>
      </div>
    </div>
  );
}
