import Link from "next/link";
import { BrandLink } from "@/components/brand-mark";
import { publicNav, site } from "@/lib/site";

type NavItem = { href: string; label: string; external?: boolean };

export function SiteHeader({
  locations,
  nav = [...publicNav],
}: {
  locations: string[];
  nav?: NavItem[];
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur-sm">
      <div className="hidden border-b border-line/80 md:block">
        <div className="container-x flex h-8 items-center justify-between text-[0.68rem] uppercase tracking-[0.16em] text-muted">
          <span>
            MEP contracting
            {locations.length ? ` · ${locations.join(" · ")}` : ""}
          </span>
          <span>Profile content dated 6 November 2026</span>
        </div>
      </div>

      <div className="container-x flex h-[76px] items-center justify-between gap-4">
        <BrandLink />

        <nav aria-label="Primary" className="hidden xl:block">
          <ul className="flex items-center gap-6">
            {nav.map((item) => (
              <li key={`${item.href}-${item.label}`}>
                <Link
                  href={item.href}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noreferrer" : undefined}
                  className="text-[0.82rem] font-semibold text-ink-muted transition-colors hover:text-orange-dark"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/contact" className="btn-primary hidden sm:inline-flex">
            Start an enquiry
          </Link>

          <details className="group relative xl:hidden">
            <summary className="btn-outline cursor-pointer list-none select-none [&::-webkit-details-marker]:hidden">
              <span className="sr-only">Open navigation menu</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              </svg>
              <span aria-hidden="true">Menu</span>
            </summary>
            <div className="absolute right-0 z-50 mt-3 w-72 border border-line bg-paper p-3 shadow-xl">
              <nav aria-label="Mobile">
                <ul className="divide-y divide-line/80">
                  {nav.map((item) => (
                    <li key={`${item.href}-${item.label}`}>
                      <Link
                        href={item.href}
                        target={item.external ? "_blank" : undefined}
                        rel={item.external ? "noreferrer" : undefined}
                        className="flex min-h-11 items-center justify-between px-2 py-2 text-sm font-semibold text-ink-muted hover:text-orange-dark"
                      >
                        {item.label}
                        <span aria-hidden="true" className="text-line">
                          →
                        </span>
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link
                      href="/contact"
                      className="flex min-h-11 items-center px-2 py-2 text-sm font-semibold text-orange-dark"
                    >
                      Start an enquiry
                    </Link>
                  </li>
                </ul>
              </nav>
              <p className="mt-3 border-t border-line px-2 pt-3 text-[0.68rem] uppercase tracking-[0.14em] text-muted">
                {site.profileLocations.join(" · ")}
              </p>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
