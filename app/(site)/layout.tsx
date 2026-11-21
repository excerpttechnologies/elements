import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getNavigation } from "@/lib/cms";
import { getSiteSettings } from "@/lib/content";
import { site } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const description = settings["seo.defaultDescription"] || site.defaultDescription;
  return {
    description,
    openGraph: {
      description,
      images: settings["seo.ogImageUrl"] ? [{ url: settings["seo.ogImageUrl"] }] : undefined,
    },
    robots:
      settings["seo.indexing"] === "disallow"
        ? { index: false, follow: false }
        : { index: true, follow: true },
  };
}

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, headerNav, footerNav] = await Promise.all([
    getSiteSettings(),
    getNavigation("HEADER"),
    getNavigation("FOOTER"),
  ]);
  const locations = (settings["org.profileLocations"] || site.profileLocations.join("; "))
    .split(";")
    .map((value) => value.trim())
    .filter(Boolean);
  const accents: Record<string, [string, string]> = {
    orange: ["#b65a17", "#8f430c"],
    blue: ["#337cad", "#245a7d"],
    green: ["#4c8447", "#31592d"],
  };
  const accent = accents[settings["theme.accent"] ?? ""];
  const themeStyle = accent
    ? ({
        "--color-orange": accent[0],
        "--color-orange-dark": accent[1],
      } as CSSProperties)
    : undefined;

  return (
    <div className="flex min-h-screen flex-col" style={themeStyle}>
      <SiteHeader
        locations={locations}
        nav={
          headerNav.length
            ? headerNav.map((item) => ({
                href: item.href,
                label: item.label,
                external: item.external,
              }))
            : undefined
        }
      />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter
        settings={settings}
        nav={
          footerNav.length
            ? footerNav.map((item) => ({
                href: item.href,
                label: item.label,
                external: item.external,
              }))
            : undefined
        }
      />
    </div>
  );
}
