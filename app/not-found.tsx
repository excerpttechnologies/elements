import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="border-b border-line">
        <div className="container-x flex h-20 items-center">
          <Link href="/" aria-label="EEPL home">
            <BrandMark />
          </Link>
        </div>
      </header>
      <main id="main" className="container-x flex flex-1 items-center py-16">
        <div className="max-w-2xl">
          <p className="eyebrow">404 · Page not found</p>
          <h1 className="mt-4 text-4xl leading-tight sm:text-5xl">
            This page is not in the record.
          </h1>
          <p className="mt-5 text-sm leading-7 text-muted">
            The link may be outdated, or the project or service may have been unpublished.
            The public catalogue only shows published, non-archived records.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/" className="btn-primary">
              Return home
            </Link>
            <Link href="/projects" className="btn-outline">
              Browse projects
            </Link>
            <Link href="/contact" className="btn-outline">
              Contact EEPL
            </Link>
          </div>
        </div>
      </main>
      <footer className="border-t border-line py-5">
        <div className="container-x text-xs text-muted">
          Elements Electromech Pvt. Ltd. · Content source-dated 6 November 2026
        </div>
      </footer>
    </div>
  );
}
