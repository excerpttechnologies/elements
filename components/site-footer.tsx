import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { footerNav, site } from "@/lib/site";

type NavItem = { href: string; label: string; external?: boolean };

export function SiteFooter({
  settings,
  nav = [...footerNav],
}: {
  settings: Record<string, string>;
  nav?: NavItem[];
}) {
  const email = settings["contact.email"]?.trim();
  const phone = settings["contact.phone"]?.trim();
  const address = settings["contact.address"]?.trim();  const locations =
    settings["org.profileLocations"]?.trim() || site.profileLocations.join("; ");
  const socials = [
    ["LinkedIn", settings["social.linkedin"]],
    ["Instagram", settings["social.instagram"]],
    ["Facebook", settings["social.facebook"]],
    ["YouTube", settings["social.youtube"]],
  ].filter((entry): entry is [string, string] =>
    Boolean(entry[1] && /^https:\/\//.test(entry[1])),
  );

  return (
    <footer className="bg-ink text-white">
      <div className="container-x grid gap-12 py-14 md:grid-cols-12 md:py-16">
        <div className="md:col-span-5">
          <BrandMark inverse />
          <p className="mt-5 max-w-sm text-sm leading-6 text-white/65">
            {settings["branding.description"]?.trim() || site.defaultDescription}
          </p>
          <p className="mt-6 text-[0.68rem] uppercase tracking-[0.16em] text-white/55">
            Locations named in the profile: {locations}
          </p>
        </div>

        <div className="md:col-span-3">
          <h2 className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-white/55">
            Navigate
          </h2>
          <ul className="mt-4 grid gap-2.5">
            {nav.slice(0, 6).map((item) => (
              <li key={`${item.href}-${item.label}`}>
                <Link
                  href={item.href}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noreferrer" : undefined}
                  className="text-sm text-white/75 transition-colors hover:text-white"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          {socials.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-2 border-t border-white/10 pt-4">
              {socials.map(([label, href]) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-white/65 hover:text-white"
                  >
                    {label} ↗
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="md:col-span-4">
          <h2 className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-white/55">
            Contact
          </h2>
          <div className="mt-4 space-y-3 text-sm text-white/75">
            {email && (
              <p>
                <a href={`mailto:${email}`} className="break-all hover:text-white">
                  {email}
                </a>
              </p>
            )}
            {phone && (
              <p>
                <a href={`tel:${phone.replace(/[^+\d]/g, "")}`} className="hover:text-white">
                  {phone}
                </a>
              </p>
            )}
            {address && <p className="whitespace-pre-line">{address}</p>}
            {!email && !phone && !address && (
              <p className="text-white/65">
                Verified phone, email and street address have not been supplied for
                publication. Use the{" "}
                <Link href="/contact" className="underline decoration-white/40 underline-offset-4 hover:text-white">
                  enquiry form
                </Link>{" "}
                and the team will respond to the details you provide.
              </p>
            )}
          </div>
          <Link href="/contact" className="btn-primary mt-6">
            Start an enquiry
          </Link>
        </div>
      </div>

      <div className="border-t border-white/12">
        <div className="container-x flex flex-col gap-3 py-5 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>
            {settings["footer.copyright"]?.trim() ||
              `© ${new Date().getFullYear()} ${site.legalName}. All rights reserved.`}
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/privacy" className="hover:text-white">
              Privacy notice
            </Link>
            <span>
              Source-dated content: {site.sourceLabel}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
