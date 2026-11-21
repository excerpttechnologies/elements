export const site = {
  legalName: "Elements Electromech Pvt. Ltd.",
  shortName: "EEPL",
  wordmark: "ELEMENTS",
  descriptor: "Electromech Pvt. Ltd.",
  logo: "/brand/elements-logo.jpg",
  sourceDateISO: "2026-11-06",
  sourceLabel: "Company profile dated 6 November 2026",
  profileLocations: ["Mumbai", "Bengaluru"],
  defaultDescription:
    "Elements Electromech Pvt. Ltd. (EEPL) is an MEP contracting company working across plumbing and public health engineering, fire protection, fire alarm, voice evacuation and swimming pool works.",
} as const;

export const publicNav = [
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/projects", label: "Projects" },
  { href: "/hse", label: "HSE" },
  { href: "/quality", label: "Quality" },
  { href: "/clients", label: "Clients" },
  { href: "/accomplishments", label: "Accomplishments" },
] as const;

export const footerNav = [
  { href: "/about", label: "About EEPL" },
  { href: "/services", label: "Services" },
  { href: "/projects", label: "Project catalogue" },
  { href: "/hse", label: "HSE policy" },
  { href: "/quality", label: "Quality policy" },
  { href: "/clients", label: "Clients & consultants" },
  { href: "/accomplishments", label: "Accomplishments" },
  { href: "/contact", label: "Contact & enquiries" },
  { href: "/privacy", label: "Privacy notice" },
] as const;

export const adminNav = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/services", label: "Services" },
  { href: "/admin/company", label: "Company content" },
  { href: "/admin/inquiries", label: "Inquiries" },
  { href: "/admin/media", label: "Media" },
] as const;

export function absoluteUrl(path = "/") {
  const base = (
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ).replace(/\/$/, "");
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}
