"use client";

import Link from "next/link";
import { useActionState, useRef, useState } from "react";
import type { ActionState } from "@/lib/action-state";
import { slugify } from "@/lib/format";
import { createServiceAction, updateServiceAction } from "@/lib/actions/services";

export type ServiceFormValues = {
  id?: string;
  name: string;
  slug: string;
  summary: string;
  body: string;
  imageUrl: string;
  seoTitle: string;
  seoDescription: string;
  featured: boolean;
  sortOrder: number;
  published: boolean;
};

const initialState: ActionState = { ok: true };

export function ServiceForm({
  mode,
  values,
}: {
  mode: "create" | "edit";
  values: ServiceFormValues;
}) {
  const [state, formAction, pending] = useActionState(
    mode === "create" ? createServiceAction : updateServiceAction,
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
          <p className="font-semibold">{state.message ?? "The service could not be saved."}</p>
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

      <section className="border border-line bg-white p-5">
        <div className="grid gap-5 md:grid-cols-12">
          <div className="md:col-span-7">
            <label htmlFor="service-name" className="field-label">
              Service name *
            </label>
            <input
              id="service-name"
              name="name"
              required
              maxLength={120}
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
            <label htmlFor="service-slug" className="field-label">
              URL slug *
            </label>
            <input
              id="service-slug"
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
            <span className="field-hint">/services/{slug || "…"}</span>
            {state.errors?.slug && <p className="field-error">{state.errors.slug}</p>}
          </div>

          <div className="md:col-span-12">
            <label htmlFor="service-summary" className="field-label">
              Short summary *
            </label>
            <textarea
              id="service-summary"
              name="summary"
              required
              rows={2}
              maxLength={400}
              defaultValue={values.summary}
              className="field resize-y"
            />
            {state.errors?.summary && <p className="field-error">{state.errors.summary}</p>}
          </div>

          <div className="md:col-span-12">
            <label htmlFor="service-body" className="field-label">
              Full description *
            </label>
            <textarea
              id="service-body"
              name="body"
              required
              rows={12}
              maxLength={6000}
              defaultValue={values.body}
              className="field resize-y"
              aria-describedby="service-body-hint"
            />
            <span id="service-body-hint" className="field-hint">
              Separate paragraphs with a blank line. Do not add scope, certifications or
              compliance claims that the company cannot substantiate.
            </span>
            {state.errors?.body && <p className="field-error">{state.errors.body}</p>}
          </div>

          <div className="md:col-span-6">
            <label htmlFor="service-seo-title" className="field-label">
              SEO title
            </label>
            <input
              id="service-seo-title"
              name="seoTitle"
              maxLength={70}
              defaultValue={values.seoTitle}
              className="field"
            />
            <span className="field-hint">Falls back to the service name.</span>
          </div>

          <div className="md:col-span-6">
            <label htmlFor="service-seo-description" className="field-label">
              SEO description
            </label>
            <textarea
              id="service-seo-description"
              name="seoDescription"
              rows={2}
              maxLength={320}
              defaultValue={values.seoDescription}
              className="field resize-y"
            />
          </div>

          <div className="md:col-span-8">
            <label htmlFor="service-image" className="field-label">
              Image URL (optional)
            </label>
            <input
              id="service-image"
              name="imageUrl"
              defaultValue={values.imageUrl}
              maxLength={300}
              placeholder="/media/projects/… or https://…"
              className="field"
            />
          </div>

          <div className="md:col-span-4">
            <label htmlFor="service-sort" className="field-label">
              Sort order
            </label>
            <input
              id="service-sort"
              name="sortOrder"
              type="number"
              min={0}
              max={9999}
              defaultValue={values.sortOrder}
              className="field"
            />
            <label className="mt-4 flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                name="published"
                defaultChecked={values.published}
                className="h-4 w-4 accent-[#d97424]"
              />
              Published
            </label>
            <label className="mt-2 flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                name="featured"
                defaultChecked={values.featured}
                className="h-4 w-4 accent-[#d97424]"
              />
              Featured service
            </label>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn-primary" disabled={pending}>
          {pending ? "Saving…" : mode === "create" ? "Create service" : "Save changes"}
        </button>
        <Link href="/admin/services" className="btn-outline">
          Cancel
        </Link>
      </div>
    </form>
  );
}
