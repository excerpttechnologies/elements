import Link from "next/link";
import { ConfirmSubmitButton } from "@/components/admin/confirm-submit";
import { VerificationBadge } from "@/components/status-badge";
import { requirePermission } from "@/lib/admin-access";
import { prisma } from "@/lib/db";
import {
  addAccomplishmentAction,
  addClientAction,
  addMetricAction,
  addPolicyCommitmentAction,
  addTeamMemberAction,
  deleteAccomplishmentAction,
  deleteClientAction,
  deleteMetricAction,
  deletePolicyCommitmentAction,
  deleteTeamMemberAction,
  updateAccomplishmentAction,
  updateClientAction,
  updateMetricAction,
  updatePageContentAction,
  updatePolicyCommitmentAction,
  updateSettingsAction,
  updateTeamMemberAction,
} from "@/lib/actions/content";
import { VERIFICATION_STATUSES, VERIFICATION_STATUS_LABELS } from "@/lib/constants";
import { formatProfileDate } from "@/lib/format";
import { getSiteSettings } from "@/lib/content";

export const dynamic = "force-dynamic";

const sectionLinks = [
  ["#settings", "Contact & locations"],
  ["#page-copy", "Page copy"],
  ["#policies", "Policies"],
  ["#metrics", "Figures"],
  ["#clients", "Clients"],
  ["#team", "Team"],
  ["#accomplishments", "Accomplishments"],
];

export default async function AdminCompanyPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("company.manage");
  const notices = await searchParams;

  const [
    settings,
    pageContent,
    policies,
    metrics,
    clients,
    team,
    accomplishments,
    mediaAssets,
  ] = await Promise.all([
    getSiteSettings(),
    prisma.pageContent.findMany({ orderBy: { key: "asc" } }),
    prisma.policyCommitment.findMany({
      orderBy: [{ policy: "asc" }, { sortOrder: "asc" }],
    }),
    prisma.companyMetric.findMany({ orderBy: [{ sortOrder: "asc" }] }),
    prisma.client.findMany({
      include: { logo: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
    prisma.teamMember.findMany({
      include: { portrait: true },
      orderBy: [{ sortOrder: "asc" }],
    }),
    prisma.accomplishment.findMany({ orderBy: [{ sortOrder: "asc" }] }),
    prisma.mediaAsset.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, alt: true, storageKey: true },
      take: 100,
    }),
  ]);

  const noticesSaved = notices.saved ? String(notices.saved) : null;
  const noticesError = notices.error ? String(notices.error) : null;

  return (
    <div className="space-y-7">
      <div>
        <p className="eyebrow">Company content</p>
        <h1 className="mt-2 text-3xl">Company record</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
          All public company copy is editable here. Fields marked as profile-era remain
          source-dated; verified contact details appear on the public site only when a value
          is present.
        </p>
      </div>

      {noticesSaved && (
        <div role="status" className="border border-green/30 bg-green-soft p-3 text-sm text-[#31592d]">
          {noticesSaved}
        </div>
      )}
      {noticesError && (
        <div role="alert" className="border border-[#a5261b]/30 bg-[#fbeae8] p-3 text-sm text-[#7a1c14]">
          {noticesError}
        </div>
      )}

      <nav aria-label="Company content sections" className="flex flex-wrap gap-2 border border-line bg-white p-3">
        {sectionLinks.map(([href, label]) => (
          <a
            key={href}
            href={href}
            className="border border-line px-3 py-1.5 text-xs font-semibold text-ink-muted hover:border-orange hover:text-orange-dark"
          >
            {label}
          </a>
        ))}
      </nav>

      <section id="settings" className="border border-line bg-white">
        <div className="border-b border-line px-5 py-4">
          <h2 className="text-lg">Contact & locations</h2>
          <p className="mt-1 text-xs text-muted">
            Leave a field blank and the public site will not show it. Email must be valid if
            supplied.
          </p>
        </div>
        <form action={updateSettingsAction} className="grid gap-5 p-5 md:grid-cols-12">
          <div className="md:col-span-4">
            <label htmlFor="settings-email" className="field-label">
              Public email
            </label>
            <input
              id="settings-email"
              name="email"
              type="email"
              defaultValue={settings["contact.email"] ?? ""}
              className="field"
            />
          </div>
          <div className="md:col-span-4">
            <label htmlFor="settings-phone" className="field-label">
              Public phone
            </label>
            <input
              id="settings-phone"
              name="phone"
              defaultValue={settings["contact.phone"] ?? ""}
              maxLength={40}
              className="field"
            />
          </div>
          <div className="md:col-span-4">
            <label htmlFor="settings-locations" className="field-label">
              Location labels
            </label>
            <input
              id="settings-locations"
              name="profileLocations"
              defaultValue={settings["org.profileLocations"] ?? "Mumbai; Bengaluru"}
              maxLength={160}
              className="field"
            />
            <span className="field-hint">Separate with semicolons.</span>
          </div>
          <div className="md:col-span-6">
            <label htmlFor="settings-address" className="field-label">
              Public address
            </label>
            <textarea
              id="settings-address"
              name="address"
              rows={3}
              defaultValue={settings["contact.address"] ?? ""}
              maxLength={400}
              className="field resize-y"
            />
            <span className="field-hint">
              Add only when EEPL has verified the office address.
            </span>
          </div>
          <div className="md:col-span-6">
            <label htmlFor="settings-response-note" className="field-label">
              Response note
            </label>
            <textarea
              id="settings-response-note"
              name="responseNote"
              rows={2}
              defaultValue={settings["contact.responseNote"] ?? ""}
              maxLength={600}
              className="field resize-y"
            />
            <label htmlFor="settings-response-time" className="field-label mt-3">
              Response expectation
            </label>
            <input
              id="settings-response-time"
              name="responseTime"
              defaultValue={settings["contact.responseTime"] ?? ""}
              maxLength={300}
              className="field"
            />
          </div>
          <div className="md:col-span-12">
            <button type="submit" className="btn-primary">
              Save contact settings
            </button>
          </div>
        </form>
      </section>

      <section id="page-copy" className="border border-line bg-white">
        <div className="border-b border-line px-5 py-4">
          <h2 className="text-lg">Page copy</h2>
          <p className="mt-1 text-xs text-muted">
            Use blank lines between paragraphs. Keep source wording unless EEPL has verified a
            correction.
          </p>
        </div>
        <div className="divide-y divide-line/70">
          {pageContent.map((section) => (
            <details key={section.id} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-3 text-sm hover:bg-paper [&::-webkit-details-marker]:hidden">
                <span className="font-semibold text-ink">
                  {section.title ?? section.key}
                  <span className="ml-2 font-mono text-[0.65rem] font-normal text-muted">
                    {section.key}
                  </span>
                </span>
                <span className="flex items-center gap-2 text-xs text-muted">
                  {section.published ? "Published" : "Draft"}
                  <span aria-hidden="true" className="group-open:rotate-180">⌄</span>
                </span>
              </summary>
              <form action={updatePageContentAction} className="space-y-3 border-t border-line bg-paper/60 px-5 py-4">
                <input type="hidden" name="id" value={section.id} />
                <div>
                  <label htmlFor={`title-${section.id}`} className="field-label text-xs">
                    Admin label
                  </label>
                  <input
                    id={`title-${section.id}`}
                    name="title"
                    defaultValue={section.title ?? ""}
                    maxLength={200}
                    className="field"
                  />
                </div>
                <div>
                  <label htmlFor={`body-${section.id}`} className="field-label text-xs">
                    Public copy
                  </label>
                  <textarea
                    id={`body-${section.id}`}
                    name="body"
                    rows={8}
                    defaultValue={section.body}
                    required
                    maxLength={20000}
                    className="field resize-y"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      name="published"
                      defaultChecked={section.published}
                      className="h-4 w-4"
                    />
                    Published
                  </label>
                  <button type="submit" className="btn-dark">
                    Save copy
                  </button>
                </div>
              </form>
            </details>
          ))}
        </div>
      </section>

      <section id="policies" className="border border-line bg-white">
        <div className="border-b border-line px-5 py-4">
          <h2 className="text-lg">Policy commitments</h2>
          <p className="mt-1 text-xs text-muted">
            HSE and quality commitments are separate. Keep certification language accurate.
          </p>
        </div>
        {(["HSE", "QUALITY"] as const).map((policy) => (
          <div key={policy} className="border-b border-line last:border-0">
            <h3 className="bg-paper px-5 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted">
              {policy === "HSE" ? "HSE commitments" : "Quality commitments"}
            </h3>
            <div className="divide-y divide-line/70">
              {policies
                .filter((item) => item.policy === policy)
                .map((item) => (
                  <details key={item.id}>
                    <summary className="cursor-pointer list-none px-5 py-3 text-sm hover:bg-paper [&::-webkit-details-marker]:hidden">
                      <span className="font-mono text-[0.65rem] text-muted">
                        {String(item.sortOrder).padStart(2, "0")}
                      </span>{" "}
                      {item.text.slice(0, 110)}
                      {item.text.length > 110 ? "…" : ""}
                      {!item.published && (
                        <span className="ml-2 text-[0.65rem] uppercase text-muted">Draft</span>
                      )}
                    </summary>
                    <div className="border-t border-line bg-paper/60 px-5 py-4">
                      <form action={updatePolicyCommitmentAction} className="space-y-3">
                        <input type="hidden" name="id" value={item.id} />
                        <textarea
                          name="text"
                          rows={3}
                          defaultValue={item.text}
                          required
                          maxLength={1000}
                          className="field resize-y"
                          aria-label="Commitment text"
                        />
                        <div className="flex flex-wrap items-end gap-3">
                          <div className="w-24">
                            <label className="field-label text-xs" htmlFor={`policy-order-${item.id}`}>
                              Order
                            </label>
                            <input
                              id={`policy-order-${item.id}`}
                              name="sortOrder"
                              type="number"
                              min={0}
                              defaultValue={item.sortOrder}
                              className="field"
                            />
                          </div>
                          <label className="flex min-h-11 items-center gap-2 text-sm">
                            <input
                              type="checkbox"
                              name="published"
                              defaultChecked={item.published}
                              className="h-4 w-4"
                            />
                            Published
                          </label>
                          <button type="submit" className="btn-dark">
                            Save
                          </button>
                        </div>
                      </form>
                      <form action={deletePolicyCommitmentAction} className="mt-2">
                        <input type="hidden" name="id" value={item.id} />
                        <ConfirmSubmitButton
                          message="Delete this policy commitment?"
                          className="text-xs font-semibold text-[#a5261b] underline underline-offset-4"
                        >
                          Delete commitment
                        </ConfirmSubmitButton>
                      </form>
                    </div>
                  </details>
                ))}
            </div>

            <details className="border-t border-line">
              <summary className="cursor-pointer px-5 py-3 text-xs font-semibold text-orange-dark">
                + Add {policy} commitment
              </summary>
              <form action={addPolicyCommitmentAction} className="space-y-3 bg-paper/60 px-5 py-4">
                <input type="hidden" name="policy" value={policy} />
                <textarea
                  name="text"
                  rows={2}
                  required
                  maxLength={1000}
                  placeholder="Commitment text"
                  className="field resize-y"
                />
                <div className="flex flex-wrap items-end gap-3">
                  <div className="w-24">
                    <label className="field-label text-xs" htmlFor={`new-policy-order-${policy}`}>
                      Order
                    </label>
                    <input
                      id={`new-policy-order-${policy}`}
                      name="sortOrder"
                      type="number"
                      min={0}
                      defaultValue={policies.filter((item) => item.policy === policy).length + 1}
                      className="field"
                    />
                  </div>
                  <label className="flex min-h-11 items-center gap-2 text-sm">
                    <input type="checkbox" name="published" defaultChecked className="h-4 w-4" />
                    Published
                  </label>
                  <button type="submit" className="btn-primary">
                    Add
                  </button>
                </div>
              </form>
            </details>
          </div>
        ))}
      </section>

      <section id="metrics" className="border border-line bg-white">
        <div className="border-b border-line px-5 py-4">
          <h2 className="text-lg">Dated figures</h2>
          <p className="mt-1 text-xs text-muted">
            These appear on the home and about pages. Keep the source date with any
            profile-era figure.
          </p>
        </div>
        <div className="divide-y divide-line/70">
          {metrics.map((metric) => (
            <details key={metric.id}>
              <summary className="cursor-pointer list-none px-5 py-3 text-sm hover:bg-paper [&::-webkit-details-marker]:hidden">
                <span className="font-semibold text-ink">{metric.label}</span>
                <span className="ml-2 font-display text-lg">{metric.value}</span>
                {!metric.published && (
                  <span className="ml-2 text-[0.65rem] uppercase text-muted">Draft</span>
                )}
              </summary>
              <div className="border-t border-line bg-paper/60 px-5 py-4">
                <form action={updateMetricAction} className="grid gap-3 md:grid-cols-12">
                  <input type="hidden" name="id" value={metric.id} />
                  <div className="md:col-span-5">
                    <label className="field-label text-xs" htmlFor={`metric-label-${metric.id}`}>
                      Label
                    </label>
                    <input
                      id={`metric-label-${metric.id}`}
                      name="label"
                      defaultValue={metric.label}
                      required
                      maxLength={160}
                      className="field"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="field-label text-xs" htmlFor={`metric-value-${metric.id}`}>
                      Value
                    </label>
                    <input
                      id={`metric-value-${metric.id}`}
                      name="value"
                      defaultValue={metric.value}
                      required
                      maxLength={60}
                      className="field"
                    />
                  </div>
                  <div className="md:col-span-5">
                    <label className="field-label text-xs" htmlFor={`metric-note-${metric.id}`}>
                      Note
                    </label>
                    <input
                      id={`metric-note-${metric.id}`}
                      name="note"
                      defaultValue={metric.note ?? ""}
                      maxLength={400}
                      className="field"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <label className="field-label text-xs" htmlFor={`metric-date-${metric.id}`}>
                      Source date
                    </label>
                    <input
                      id={`metric-date-${metric.id}`}
                      name="sourceDate"
                      type="date"
                      defaultValue={
                        metric.sourceDate
                          ? metric.sourceDate.toISOString().slice(0, 10)
                          : ""
                      }
                      className="field"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="field-label text-xs" htmlFor={`metric-order-${metric.id}`}>
                      Order
                    </label>
                    <input
                      id={`metric-order-${metric.id}`}
                      name="sortOrder"
                      type="number"
                      min={0}
                      defaultValue={metric.sortOrder}
                      className="field"
                    />
                  </div>
                  <div className="flex items-end gap-3 md:col-span-7">
                    <label className="flex min-h-11 items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        name="published"
                        defaultChecked={metric.published}
                        className="h-4 w-4"
                      />
                      Published
                    </label>
                    <button type="submit" className="btn-dark">
                      Save
                    </button>
                  </div>
                </form>
                <form action={deleteMetricAction} className="mt-2">
                  <input type="hidden" name="id" value={metric.id} />
                  <ConfirmSubmitButton
                    message="Delete this company figure?"
                    className="text-xs font-semibold text-[#a5261b] underline underline-offset-4"
                  >
                    Delete figure
                  </ConfirmSubmitButton>
                </form>
              </div>
            </details>
          ))}
        </div>
        <details className="border-t border-line">
          <summary className="cursor-pointer px-5 py-3 text-xs font-semibold text-orange-dark">
            + Add a figure
          </summary>
          <form action={addMetricAction} className="grid gap-3 bg-paper/60 px-5 py-4 md:grid-cols-12">
            <div className="md:col-span-5">
              <label className="field-label text-xs" htmlFor="new-metric-label">
                Label
              </label>
              <input id="new-metric-label" name="label" required maxLength={160} className="field" />
            </div>
            <div className="md:col-span-2">
              <label className="field-label text-xs" htmlFor="new-metric-value">
                Value
              </label>
              <input id="new-metric-value" name="value" required maxLength={60} className="field" />
            </div>
            <div className="md:col-span-5">
              <label className="field-label text-xs" htmlFor="new-metric-note">
                Note
              </label>
              <input id="new-metric-note" name="note" maxLength={400} className="field" />
            </div>
            <div className="md:col-span-3">
              <label className="field-label text-xs" htmlFor="new-metric-date">
                Source date
              </label>
              <input id="new-metric-date" name="sourceDate" type="date" className="field" />
            </div>
            <div className="md:col-span-2">
              <label className="field-label text-xs" htmlFor="new-metric-order">
                Order
              </label>
              <input
                id="new-metric-order"
                name="sortOrder"
                type="number"
                min={0}
                defaultValue={metrics.length + 1}
                className="field"
              />
            </div>
            <div className="flex items-end gap-3 md:col-span-7">
              <label className="flex min-h-11 items-center gap-2 text-sm">
                <input type="checkbox" name="published" defaultChecked className="h-4 w-4" />
                Published
              </label>
              <button type="submit" className="btn-primary">
                Add figure
              </button>
            </div>
          </form>
        </details>
      </section>

      <section id="clients" className="border border-line bg-white">
        <div className="border-b border-line px-5 py-4">
          <h2 className="text-lg">Clients & consultants</h2>
          <p className="mt-1 text-xs text-muted">
            Names are typographic by default. Add a logo only when EEPL has an authorised
            asset.
          </p>
        </div>
        <div className="divide-y divide-line/70">
          {clients.map((client) => (
            <details key={client.id}>
              <summary className="cursor-pointer list-none px-5 py-3 text-sm hover:bg-paper [&::-webkit-details-marker]:hidden">
                <span className="font-semibold text-ink">{client.name}</span>
                <span className="ml-2 text-xs text-muted">
                  {client.visible ? "Visible" : "Hidden"}
                  {client.logo ? " · logo" : " · name only"}
                </span>
              </summary>
              <div className="border-t border-line bg-paper/60 px-5 py-4">
                <form action={updateClientAction} className="grid gap-3 md:grid-cols-12">
                  <input type="hidden" name="id" value={client.id} />
                  <div className="md:col-span-5">
                    <label className="field-label text-xs" htmlFor={`client-name-${client.id}`}>
                      Name
                    </label>
                    <input
                      id={`client-name-${client.id}`}
                      name="name"
                      defaultValue={client.name}
                      required
                      maxLength={160}
                      className="field"
                    />
                  </div>
                  <div className="md:col-span-5">
                    <label className="field-label text-xs" htmlFor={`client-logo-${client.id}`}>
                      Approved logo
                    </label>
                    <select
                      id={`client-logo-${client.id}`}
                      name="logoMediaId"
                      defaultValue={client.logoMediaId ?? ""}
                      className="field"
                    >
                      <option value="">No logo (typographic name)</option>
                      {mediaAssets.map((asset) => (
                        <option key={asset.id} value={asset.id}>
                          {asset.alt.slice(0, 70)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="field-label text-xs" htmlFor={`client-order-${client.id}`}>
                      Order
                    </label>
                    <input
                      id={`client-order-${client.id}`}
                      name="sortOrder"
                      type="number"
                      min={0}
                      defaultValue={client.sortOrder}
                      className="field"
                    />
                  </div>
                  <div className="md:col-span-12">
                    <label className="field-label text-xs" htmlFor={`client-notes-${client.id}`}>
                      Source notes
                    </label>
                    <input
                      id={`client-notes-${client.id}`}
                      name="sourceNotes"
                      defaultValue={client.sourceNotes ?? ""}
                      maxLength={500}
                      className="field"
                    />
                  </div>
                  <div className="flex items-end gap-3 md:col-span-12">
                    <label className="flex min-h-11 items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        name="visible"
                        defaultChecked={client.visible}
                        className="h-4 w-4"
                      />
                      Visible publicly
                    </label>
                    <button type="submit" className="btn-dark">
                      Save
                    </button>
                  </div>
                </form>
                <form action={deleteClientAction} className="mt-2">
                  <input type="hidden" name="id" value={client.id} />
                  <ConfirmSubmitButton
                    message={`Delete the client entry “${client.name}”?`}
                    className="text-xs font-semibold text-[#a5261b] underline underline-offset-4"
                  >
                    Delete client
                  </ConfirmSubmitButton>
                </form>
              </div>
            </details>
          ))}
        </div>
        <details className="border-t border-line">
          <summary className="cursor-pointer px-5 py-3 text-xs font-semibold text-orange-dark">
            + Add a client
          </summary>
          <form action={addClientAction} className="grid gap-3 bg-paper/60 px-5 py-4 md:grid-cols-12">
            <div className="md:col-span-5">
              <label className="field-label text-xs" htmlFor="new-client-name">
                Name
              </label>
              <input id="new-client-name" name="name" required maxLength={160} className="field" />
            </div>
            <div className="md:col-span-5">
              <label className="field-label text-xs" htmlFor="new-client-logo">
                Logo
              </label>
              <select id="new-client-logo" name="logoMediaId" className="field">
                <option value="">No logo</option>
                {mediaAssets.map((asset) => (
                  <option key={asset.id} value={asset.id}>
                    {asset.alt.slice(0, 70)}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="field-label text-xs" htmlFor="new-client-order">
                Order
              </label>
              <input
                id="new-client-order"
                name="sortOrder"
                type="number"
                min={0}
                defaultValue={clients.length + 1}
                className="field"
              />
            </div>
            <div className="md:col-span-12">
              <label className="field-label text-xs" htmlFor="new-client-notes">
                Source notes
              </label>
              <input id="new-client-notes" name="sourceNotes" maxLength={500} className="field" />
            </div>
            <div className="flex items-end gap-3 md:col-span-12">
              <label className="flex min-h-11 items-center gap-2 text-sm">
                <input type="checkbox" name="visible" defaultChecked className="h-4 w-4" />
                Visible publicly
              </label>
              <button type="submit" className="btn-primary">
                Add client
              </button>
            </div>
          </form>
        </details>
      </section>

      <section id="team" className="border border-line bg-white">
        <div className="border-b border-line px-5 py-4">
          <h2 className="text-lg">Management team</h2>
          <p className="mt-1 text-xs text-muted">
            Titles and portraits only where supplied. Initials are used when no portrait is
            set.
          </p>
        </div>
        <div className="divide-y divide-line/70">
          {team.map((member) => (
            <details key={member.id}>
              <summary className="cursor-pointer list-none px-5 py-3 text-sm hover:bg-paper [&::-webkit-details-marker]:hidden">
                <span className="font-semibold text-ink">{member.name}</span>
                <span className="ml-2 text-xs text-muted">
                  {member.role ?? "No title recorded"} · {member.published ? "Published" : "Draft"}
                </span>
              </summary>
              <div className="border-t border-line bg-paper/60 px-5 py-4">
                <form action={updateTeamMemberAction} className="grid gap-3 md:grid-cols-12">
                  <input type="hidden" name="id" value={member.id} />
                  <div className="md:col-span-4">
                    <label className="field-label text-xs" htmlFor={`team-name-${member.id}`}>
                      Name
                    </label>
                    <input
                      id={`team-name-${member.id}`}
                      name="name"
                      defaultValue={member.name}
                      required
                      maxLength={160}
                      className="field"
                    />
                  </div>
                  <div className="md:col-span-4">
                    <label className="field-label text-xs" htmlFor={`team-role-${member.id}`}>
                      Role (only if verified)
                    </label>
                    <input
                      id={`team-role-${member.id}`}
                      name="role"
                      defaultValue={member.role ?? ""}
                      maxLength={120}
                      className="field"
                    />
                  </div>
                  <div className="md:col-span-4">
                    <label className="field-label text-xs" htmlFor={`team-portrait-${member.id}`}>
                      Portrait
                    </label>
                    <select
                      id={`team-portrait-${member.id}`}
                      name="portraitMediaId"
                      defaultValue={member.portraitMediaId ?? ""}
                      className="field"
                    >
                      <option value="">Neutral initials</option>
                      {mediaAssets.map((asset) => (
                        <option key={asset.id} value={asset.id}>
                          {asset.alt.slice(0, 70)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-12">
                    <label className="field-label text-xs" htmlFor={`team-bio-${member.id}`}>
                      Bio
                    </label>
                    <textarea
                      id={`team-bio-${member.id}`}
                      name="bio"
                      rows={4}
                      defaultValue={member.bio}
                      required
                      maxLength={3000}
                      className="field resize-y"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="field-label text-xs" htmlFor={`team-order-${member.id}`}>
                      Order
                    </label>
                    <input
                      id={`team-order-${member.id}`}
                      name="sortOrder"
                      type="number"
                      min={0}
                      defaultValue={member.sortOrder}
                      className="field"
                    />
                  </div>
                  <div className="flex items-end gap-3 md:col-span-10">
                    <label className="flex min-h-11 items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        name="published"
                        defaultChecked={member.published}
                        className="h-4 w-4"
                      />
                      Published
                    </label>
                    <button type="submit" className="btn-dark">
                      Save
                    </button>
                  </div>
                </form>
                <form action={deleteTeamMemberAction} className="mt-2">
                  <input type="hidden" name="id" value={member.id} />
                  <ConfirmSubmitButton
                    message={`Delete the profile for ${member.name}?`}
                    className="text-xs font-semibold text-[#a5261b] underline underline-offset-4"
                  >
                    Delete profile
                  </ConfirmSubmitButton>
                </form>
              </div>
            </details>
          ))}
        </div>
        <details className="border-t border-line">
          <summary className="cursor-pointer px-5 py-3 text-xs font-semibold text-orange-dark">
            + Add a team member
          </summary>
          <form action={addTeamMemberAction} className="grid gap-3 bg-paper/60 px-5 py-4 md:grid-cols-12">
            <div className="md:col-span-4">
              <label className="field-label text-xs" htmlFor="new-team-name">
                Name
              </label>
              <input id="new-team-name" name="name" required maxLength={160} className="field" />
            </div>
            <div className="md:col-span-4">
              <label className="field-label text-xs" htmlFor="new-team-role">
                Role
              </label>
              <input id="new-team-role" name="role" maxLength={120} className="field" />
            </div>
            <div className="md:col-span-4">
              <label className="field-label text-xs" htmlFor="new-team-portrait">
                Portrait
              </label>
              <select id="new-team-portrait" name="portraitMediaId" className="field">
                <option value="">Neutral initials</option>
                {mediaAssets.map((asset) => (
                  <option key={asset.id} value={asset.id}>
                    {asset.alt.slice(0, 70)}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-12">
              <label className="field-label text-xs" htmlFor="new-team-bio">
                Bio
              </label>
              <textarea
                id="new-team-bio"
                name="bio"
                rows={3}
                required
                maxLength={3000}
                className="field resize-y"
              />
            </div>
            <div className="md:col-span-2">
              <label className="field-label text-xs" htmlFor="new-team-order">
                Order
              </label>
              <input
                id="new-team-order"
                name="sortOrder"
                type="number"
                min={0}
                defaultValue={team.length + 1}
                className="field"
              />
            </div>
            <div className="flex items-end gap-3 md:col-span-10">
              <label className="flex min-h-11 items-center gap-2 text-sm">
                <input type="checkbox" name="published" defaultChecked className="h-4 w-4" />
                Published
              </label>
              <button type="submit" className="btn-primary">
                Add profile
              </button>
            </div>
          </form>
        </details>
      </section>

      <section id="accomplishments" className="border border-line bg-white">
        <div className="border-b border-line px-5 py-4">
          <h2 className="text-lg">Accomplishments</h2>
          <p className="mt-1 text-xs text-muted">
            Keep recognition claims exact. No certificate graphics are generated by the site.
          </p>
        </div>
        <div className="divide-y divide-line/70">
          {accomplishments.map((item) => (
            <details key={item.id}>
              <summary className="cursor-pointer list-none px-5 py-3 text-sm hover:bg-paper [&::-webkit-details-marker]:hidden">
                <span className="font-semibold text-ink">{item.title}</span>
                <span className="ml-2 text-xs text-muted">
                  {item.year ?? "No year"} ·{" "}
                  <VerificationBadge status={item.verificationStatus} />
                </span>
              </summary>
              <div className="border-t border-line bg-paper/60 px-5 py-4">
                <form action={updateAccomplishmentAction} className="grid gap-3 md:grid-cols-12">
                  <input type="hidden" name="id" value={item.id} />
                  <div className="md:col-span-8">
                    <label className="field-label text-xs" htmlFor={`acc-title-${item.id}`}>
                      Title
                    </label>
                    <input
                      id={`acc-title-${item.id}`}
                      name="title"
                      defaultValue={item.title}
                      required
                      maxLength={200}
                      className="field"
                    />
                  </div>
                  <div className="md:col-span-4">
                    <label className="field-label text-xs" htmlFor={`acc-year-${item.id}`}>
                      Year
                    </label>
                    <input
                      id={`acc-year-${item.id}`}
                      name="year"
                      defaultValue={item.year ?? ""}
                      maxLength={60}
                      className="field"
                    />
                  </div>
                  <div className="md:col-span-12">
                    <label className="field-label text-xs" htmlFor={`acc-desc-${item.id}`}>
                      Description
                    </label>
                    <textarea
                      id={`acc-desc-${item.id}`}
                      name="description"
                      rows={3}
                      defaultValue={item.description}
                      required
                      maxLength={2000}
                      className="field resize-y"
                    />
                  </div>
                  <div className="md:col-span-4">
                    <label className="field-label text-xs" htmlFor={`acc-status-${item.id}`}>
                      Verification
                    </label>
                    <select
                      id={`acc-status-${item.id}`}
                      name="verificationStatus"
                      defaultValue={item.verificationStatus}
                      className="field"
                    >
                      {VERIFICATION_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {VERIFICATION_STATUS_LABELS[status]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-6">
                    <label className="field-label text-xs" htmlFor={`acc-notes-${item.id}`}>
                      Verification notes
                    </label>
                    <input
                      id={`acc-notes-${item.id}`}
                      name="verificationNotes"
                      defaultValue={item.verificationNotes ?? ""}
                      maxLength={1000}
                      className="field"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="field-label text-xs" htmlFor={`acc-order-${item.id}`}>
                      Order
                    </label>
                    <input
                      id={`acc-order-${item.id}`}
                      name="sortOrder"
                      type="number"
                      min={0}
                      defaultValue={item.sortOrder}
                      className="field"
                    />
                  </div>
                  <div className="flex items-end gap-3 md:col-span-12">
                    <label className="flex min-h-11 items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        name="published"
                        defaultChecked={item.published}
                        className="h-4 w-4"
                      />
                      Published
                    </label>
                    <button type="submit" className="btn-dark">
                      Save
                    </button>
                  </div>
                </form>
                <form action={deleteAccomplishmentAction} className="mt-2">
                  <input type="hidden" name="id" value={item.id} />
                  <ConfirmSubmitButton
                    message="Delete this accomplishment?"
                    className="text-xs font-semibold text-[#a5261b] underline underline-offset-4"
                  >
                    Delete accomplishment
                  </ConfirmSubmitButton>
                </form>
              </div>
            </details>
          ))}
        </div>
        <details className="border-t border-line">
          <summary className="cursor-pointer px-5 py-3 text-xs font-semibold text-orange-dark">
            + Add an accomplishment
          </summary>
          <form action={addAccomplishmentAction} className="grid gap-3 bg-paper/60 px-5 py-4 md:grid-cols-12">
            <div className="md:col-span-8">
              <label className="field-label text-xs" htmlFor="new-acc-title">
                Title
              </label>
              <input id="new-acc-title" name="title" required maxLength={200} className="field" />
            </div>
            <div className="md:col-span-4">
              <label className="field-label text-xs" htmlFor="new-acc-year">
                Year
              </label>
              <input id="new-acc-year" name="year" maxLength={60} className="field" />
            </div>
            <div className="md:col-span-12">
              <label className="field-label text-xs" htmlFor="new-acc-desc">
                Description
              </label>
              <textarea
                id="new-acc-desc"
                name="description"
                rows={3}
                required
                maxLength={2000}
                className="field resize-y"
              />
            </div>
            <div className="md:col-span-4">
              <label className="field-label text-xs" htmlFor="new-acc-status">
                Verification
              </label>
              <select id="new-acc-status" name="verificationStatus" defaultValue="NEEDS_REVIEW" className="field">
                {VERIFICATION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {VERIFICATION_STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-6">
              <label className="field-label text-xs" htmlFor="new-acc-notes">
                Verification notes
              </label>
              <input id="new-acc-notes" name="verificationNotes" maxLength={1000} className="field" />
            </div>
            <div className="md:col-span-2">
              <label className="field-label text-xs" htmlFor="new-acc-order">
                Order
              </label>
              <input
                id="new-acc-order"
                name="sortOrder"
                type="number"
                min={0}
                defaultValue={accomplishments.length + 1}
                className="field"
              />
            </div>
            <div className="flex items-end gap-3 md:col-span-12">
              <label className="flex min-h-11 items-center gap-2 text-sm">
                <input type="checkbox" name="published" defaultChecked className="h-4 w-4" />
                Published
              </label>
              <button type="submit" className="btn-primary">
                Add accomplishment
              </button>
            </div>
          </form>
        </details>
      </section>

      <p className="text-xs text-muted">
        Source date metadata:{" "}
        {formatProfileDate(settings["org.sourceDate"] ?? "2026-11-06") ?? "6 November 2026"}.
        See the{" "}
        <Link href="/admin/media" className="underline underline-offset-2">
          media library
        </Link>{" "}
        for approved logo and portrait assets.
      </p>
    </div>
  );
}
