import { SettingsForm, type SettingsGroup } from "@/components/admin/settings-form";
import { requirePermission } from "@/lib/admin-access";
import { getSiteSettings } from "@/lib/content";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

const groups: SettingsGroup[] = [
  {
    title: "Brand",
    fields: [
      { key: "branding.description", label: "Footer introduction", type: "textarea", full: true },
      { key: "branding.tagline", label: "Tagline" },
      { key: "branding.logoAlt", label: "Logo alternative text" },
    ],
  },
  {
    title: "Theme",
    description: "Constrained palette choices. The design tokens keep contrast accessible.",
    fields: [
      {
        key: "theme.accent",
        label: "Accent",
        type: "select",
        options: [
          { value: "", label: "Default burnt orange" },
          { value: "orange", label: "Burnt orange" },
          { value: "blue", label: "Engineering blue" },
          { value: "green", label: "Deep green" },
        ],
      },
      {
        key: "theme.header",
        label: "Header treatment",
        type: "select",
        options: [
          { value: "", label: "Default light" },
          { value: "light", label: "Light" },
          { value: "bordered", label: "Light with strong rule" },
        ],
      },
    ],
  },
  {
    title: "Search defaults",
    description: "Used when a page does not define its own metadata.",
    fields: [
      { key: "seo.defaultTitle", label: "Default title", placeholder: `${site.legalName} — MEP contracting`, full: true },
      { key: "seo.defaultDescription", label: "Default description", type: "textarea", full: true },
      { key: "seo.ogImageUrl", label: "Default social image", placeholder: "/media/…" },
      { key: "seo.indexing", label: "Search indexing", type: "select", options: [
        { value: "", label: "Allow indexing" },
        { value: "allow", label: "Allow indexing" },
        { value: "disallow", label: "Discourage indexing" },
      ] },
    ],
  },
  {
    title: "Social links",
    fields: [
      { key: "social.linkedin", label: "LinkedIn", type: "url" },
      { key: "social.instagram", label: "Instagram", type: "url" },
      { key: "social.facebook", label: "Facebook", type: "url" },
      { key: "social.youtube", label: "YouTube", type: "url" },
    ],
  },
];

export default async function AppearancePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("settings.manage");
  const notices = await searchParams;
  const settings = await getSiteSettings();

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Website CMS</p>
        <h1 className="mt-2 text-3xl">Appearance & SEO</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          Branding, restrained theme options and default search metadata. Page-level SEO
          overrides these defaults.
        </p>
      </div>
      {notices.saved && (
        <div role="status" className="border border-green/30 bg-green-soft p-3 text-sm text-[#31592d]">
          Appearance saved.
        </div>
      )}
      <SettingsForm groups={groups} settings={settings} returnTo="/admin/appearance" />
    </div>
  );
}
