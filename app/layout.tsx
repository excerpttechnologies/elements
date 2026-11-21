import type { Metadata, Viewport } from "next";
import { absoluteUrl, site } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(absoluteUrl("/")),
  title: {
    default: `${site.legalName} — MEP contracting`,
    template: `%s | ${site.legalName}`,
  },
  description: site.defaultDescription,
  applicationName: site.legalName,
  icons: {
    icon: site.logo,
    apple: site.logo,
  },
  openGraph: {
    type: "website",
    siteName: site.legalName,
    title: `${site.legalName} — MEP contracting`,
    description: site.defaultDescription,
    images: [
      {
        url: "/media/projects/lodha-amara.jpg",
        width: 826,
        height: 475,
        alt: "High-rise residential towers captioned as Lodha Amara in the EEPL company profile",
      },
    ],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#101d26",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a href="#main" className="skip-link">
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
