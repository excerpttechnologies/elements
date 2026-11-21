"use client";

import Link from "next/link";
import { useActionState, useRef, useState } from "react";
import type { ActionState } from "@/lib/action-state";
import {
  PROJECT_STATUSES,
  PROJECT_STATUS_LABELS,
  VERIFICATION_STATUSES,
  VERIFICATION_STATUS_LABELS,
} from "@/lib/constants";
import { slugify } from "@/lib/format";
import { createProjectAction, updateProjectAction } from "@/lib/actions/projects";

export type ProjectFormValues = {
  id?: string;
  name: string;
  slug: string;
  location: string;
  projectType: string;
  clientName: string;
  status: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  featured: boolean;
  published: boolean;
  sourceDate: string;
  verificationStatus: string;
  verificationNotes: string;
  sortOrder: number;
  serviceIds: string[];
};

const initialState: ActionState = { ok: true };

export function ProjectForm({
  mode,
  values,
  services,
}: {
  mode: "create" | "edit";
  values: ProjectFormValues;
  services: Array<{ id: string; name: string }>;
}) {
  const [state, formAction, pending] = useActionState(
    mode === "create" ? createProjectAction : updateProjectAction,
    initialState,
  );
  const [name, setName] = useState(values.name);
  const [slug, setSlug] = useState(values.slug);
  const slugEdited = useRef(Boolean(values.slug));

  return (
    <form action={formAction} className="space-y-6">
      {values.id && <input type="hidden" name="id" value={values.id} />}

      {!state.ok && (
        <div role="alert" className="border border-[#a5261b]/30 bg-[#fbeae8] p-4 text-sm text-[#7a1c14]">
          <p className="font-semibold">{state.message ?? "The project could not be saved."}</p>
          {state.errors && (
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {Object.entries(state.errors).map(([field, message]) => (
                <li key={field}>
                  <span className="font-semibold">{field}:</span> {message}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <section className="border border-line bg-white" aria-labelledby="project-identity">
        <div className="border-b border-line px-5 py-4">
          <h2 id="project-identity" className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">
            Identity
          </h2>
        </div>
        <div className="grid gap-5 p-5 md:grid-cols-12">
          <div className="md:col-span-7">
            <label htmlFor="project-name" className="field-label">
              Project name *
            </label>
            <input
              id="project-name"
              name="name"
              required
              maxLength={160}
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                if (!slugEdited.current) setSlug(slugify(event.target.value));
              }}
              className="field"
              aria-invalid={Boolean(state.errors?.name)}
            />
            {state.errors?.name && <p className="field-error">{state.errors.name}</p>}
          </div>

          <div className="md:col-span-5">
            <label htmlFor="project-slug" className="field-label">
              URL slug *
            </label>
            <input
              id="project-slug"
              name="slug"
              required
              maxLength={90}
              value={slug}
              onChange={(event) => {
                slugEdited.current = true;
                setSlug(event.target.value);
              }}
              className="field font-mono text-xs"
              aria-invalid={Boolean(state.errors?.slug)}
            />
            <span className="field-hint">Public URL: /projects/{slug || "…"}</span>
            {state.errors?.slug && <p className="field-error">{state.errors.slug}</p>}
          </div>

          <div className="md:col-span-6">
            <label htmlFor="project-location" className="field-label">
              Location
            </label>
            <input
              id="project-location"
              name="location"
              defaultValue={values.location}
              maxLength={160}
              className="field"
            />
          </div>

          <div className="md:col-span-6">
            <label htmlFor="project-type" className="field-label">
              Project type / description
            </label>
            <input
              id="project-type"
              name="projectType"
              defaultValue={values.projectType}
              maxLength={200}
              className="field"
            />
          </div>

          <div className="md:col-span-6">
            <label htmlFor="project-client" className="field-label">
              Client (as supplied)
            </label>
            <input
              id="project-client"
              name="clientName"
              defaultValue={values.clientName}
              maxLength={160}
              className="field"
            />
          </div>

          <div className="md:col-span-6">
            <label htmlFor="project-sort" className="field-label">
              Catalogue order
            </label>
            <input
              id="project-sort"
              name="sortOrder"
              type="number"
              min={0}
              max={9999}
              defaultValue={values.sortOrder}
              className="field"
            />
          </div>

          <div className="md:col-span-6">
            <label htmlFor="project-seo-title" className="field-label">
              SEO title
            </label>
            <input
              id="project-seo-title"
              name="seoTitle"
              maxLength={70}
              defaultValue={values.seoTitle}
              className="field"
            />
            <span className="field-hint">Falls back to the project name.</span>
          </div>

          <div className="md:col-span-6">
            <label htmlFor="project-seo-description" className="field-label">
              SEO description
            </label>
            <textarea
              id="project-seo-description"
              name="seoDescription"
              rows={2}
              maxLength={320}
              defaultValue={values.seoDescription}
              className="field resize-y"
            />
          </div>

          <div className="md:col-span-12">
            <label htmlFor="project-description" className="field-label">
              Description (optional)
            </label>
            <textarea
              id="project-description"
              name="description"
              rows={4}
              defaultValue={values.description}
              maxLength={5000}
              className="field resize-y"
            />
            <span className="field-hint">
              Add only verified narrative detail. Source type, services and client are shown
              separately.
            </span>
          </div>
        </div>
      </section>

      <section className="border border-line bg-white" aria-labelledby="project-delivery">
        <div className="border-b border-line px-5 py-4">
          <h2 id="project-delivery" className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">
            Delivery & publication
          </h2>
        </div>
        <div className="grid gap-5 p-5 md:grid-cols-12">
          <div className="md:col-span-4">
            <label htmlFor="project-status" className="field-label">
              Status
            </label>
            <select
              id="project-status"
              name="status"
              defaultValue={values.status}
              className="field"
            >
              {PROJECT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {PROJECT_STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4">
            <label htmlFor="project-source-date" className="field-label">
              Source date
            </label>
            <input
              id="project-source-date"
              name="sourceDate"
              type="date"
              defaultValue={values.sourceDate}
              className="field"
            />
          </div>

          <div className="md:col-span-4 space-y-3 pt-1">
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                name="published"
                defaultChecked={values.published}
                className="h-4 w-4 accent-[#d97424]"
              />
              Published
            </label>
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                name="featured"
                defaultChecked={values.featured}
                className="h-4 w-4 accent-[#d97424]"
              />
              Featured on home page
            </label>
          </div>
        </div>
      </section>

      <section className="border border-line bg-white" aria-labelledby="project-services">
        <div className="border-b border-line px-5 py-4">
          <h2 id="project-services" className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">
            Services
          </h2>
        </div>
        <fieldset className="p-5">
          <legend className="sr-only">Services supplied on this project</legend>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <label key={service.id} className="flex items-center gap-2 border border-line bg-paper px-3 py-2.5 text-sm">
                <input
                  type="checkbox"
                  name="serviceIds"
                  value={service.id}
                  defaultChecked={values.serviceIds.includes(service.id)}
                  className="h-4 w-4 accent-[#d97424]"
                />
                {service.name}
              </label>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted">
            Tag only the services the source lists for this project. Fire alarm, voice
            evacuation and swimming pool are separate scopes.
          </p>
        </fieldset>
      </section>

      <section className="border border-line bg-white" aria-labelledby="project-verification">
        <div className="border-b border-line px-5 py-4">
          <h2 id="project-verification" className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">
            Source & verification
          </h2>
        </div>
        <div className="grid gap-5 p-5 md:grid-cols-12">
          <div className="md:col-span-5">
            <label htmlFor="project-verification-status" className="field-label">
              Verification state
            </label>
            <select
              id="project-verification-status"
              name="verificationStatus"
              defaultValue={values.verificationStatus}
              className="field"
            >
              {VERIFICATION_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {VERIFICATION_STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-7">
            <label htmlFor="project-verification-notes" className="field-label">
              Verification notes
            </label>
            <textarea
              id="project-verification-notes"
              name="verificationNotes"
              rows={3}
              defaultValue={values.verificationNotes}
              maxLength={1000}
              className="field resize-y"
            />
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn-primary" disabled={pending}>
          {pending ? "Saving…" : mode === "create" ? "Create project" : "Save changes"}
        </button>
        <Link href="/admin/projects" className="btn-outline">
          Cancel
        </Link>
      </div>
    </form>
  );
}
