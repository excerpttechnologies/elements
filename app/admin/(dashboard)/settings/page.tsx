import { SettingsForm, type SettingsGroup } from "@/components/admin/settings-form";
import { requirePermission } from "@/lib/admin-access";
import { getSiteSettings } from "@/lib/content";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

const groups: SettingsGroup[] = [
  {
    title: "Organisation",
    description: "Verified organisation details. Blank optional fields are not rendered publicly.",
    fields: [
      { key: "org.legalName", label: "Legal name", placeholder: site.legalName },
      { key: "org.profileLocations", label: "Location labels", help: "Separate with semicolons." },
      { key: "org.founded", label: "Founded / source year" },
      { key: "org.registration", label: "Registration reference (optional)" },
    ],
  },
  {
    title: "Contact",
    description: "Only add contact details the company has verified for publication.",
    fields: [
      { key: "contact.email", label: "Public email", type: "email" },
      { key: "contact.phone", label: "Public phone" },
      { key: "contact.address", label: "Public address", type: "textarea", full: true },
      { key: "contact.responseTime", label: "Response expectation" },
      { key: "contact.responseNote", label: "Response note", full: true },
    ],
  },
  {
    title: "Footer & attribution",
    fields: [
      { key: "footer.copyright", label: "Copyright line", full: true },
      { key: "footer.note", label: "Footer note", type: "textarea", full: true },
    ],
  },
  {
    title: "Social profiles",
    description: "Full https:// links only. Empty values hide the link.",
    fields: [
      { key: "social.linkedin", label: "LinkedIn", type: "url" },
      { key: "social.instagram", label: "Instagram", type: "url" },
      { key: "social.facebook", label: "Facebook", type: "url" },
      { key: "social.youtube", label: "YouTube", type: "url" },
    ],
  },
];

export default async function SettingsPage({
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
        <p className="eyebrow">System</p>
        <h1 className="mt-2 text-3xl">System settings</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          Global organisation, contact and footer values. Credentials and infrastructure
          secrets are deliberately not editable here; use environment variables.
        </p>
      </div>
      {notices.error && (
        <div role="alert" className="border border-[#a5261b]/30 bg-[#fbeae8] p-3 text-sm text-[#7a1c14]">
          {String(notices.error)}
        </div>
      )}
      {notices.saved && (
        <div role="status" className="border border-green/30 bg-green-soft p-3 text-sm text-[#31592d]">
          Settings saved and public pages revalidated.
        </div>
      )}
      <SettingsForm
        groups={groups}
        settings={settings}
        returnTo="/admin/settings"
      />
      <section className="border border-line bg-paper p-5 text-xs leading-6 text-muted">
        <h2 className="font-semibold uppercase tracking-[0.12em] text-ink">Not configurable here</h2>
        <p className="mt-2">
          Database location, mail transport, authentication secrets, upload limits and backup
          destinations remain environment-managed. This prevents an ordinary editor from
          exposing or disabling security controls.
        </p>
      </section>
    </div>
  );
}
