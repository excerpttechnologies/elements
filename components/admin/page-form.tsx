"use client";

import Link from "next/link";
import { useActionState, useRef, useState } from "react";
import type { ActionState } from "@/lib/action-state";
import { slugify } from "@/lib/format";
import { createPageAction, updatePageAction } from "@/lib/actions/cms";

export type PageFormValues = {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  seoTitle: string;
  seoDescription: string;
  ogImageUrl: string;
};

const initialState: ActionState = { ok: true };

export function PageForm({
  mode,
  values,
}: {
  mode: "create" | "edit";
  values: PageFormValues;
}) {
  const [state, formAction, pending] = useActionState(
    mode === "create" ? createPageAction : updatePageAction,
    initialState,
  );
  const [title, setTitle] = useState(values.title);
  const [slug, setSlug] = useState(values.slug);
  const slugEdited = useRef(Boolean(values.slug));

  return (
    <form action={formAction} className="space-y-6">
      {values.id && <input type="hidden" name="id" value={values.id} />}
      {!state.ok && (
        <div
          role="alert"
          className="border border-[#a5261b]/30 bg-[#fbeae8] p-4 text-sm text-[#7a1c14]"
        >
          <p className="font-semibold">{state.message ?? "The page could not be saved."}</p>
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

      <section className="border border-line bg-white" aria-labelledby="page-identity">
        <div className="border-b border-line px-5 py-4">
          <h2
            id="page-identity"
            className="text-sm font-semibold uppercase tracking-[0.12em] text-muted"
          >
            Page identity
          </h2>
        </div>
        <div className="grid gap-5 p-5 md:grid-cols-12">
          <div className="md:col-span-7">
            <label htmlFor="page-title" className="field-label">
              Page title *
            </label>
            <input
              id="page-title"
              name="title"
              required
              maxLength={160}
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                if (!slugEdited.current) setSlug(slugify(event.target.value));
              }}
              className="field"
              aria-invalid={Boolean(state.errors?.title)}
            />
            {state.errors?.title && <p className="field-error">{state.errors.title}</p>}
          </div>
          <div className="md:col-span-5">
            <label htmlFor="page-slug" className="field-label">
              URL slug *
            </label>
            <input
              id="page-slug"
              name="slug"
              required
              maxLength={120}
              value={slug}
              onChange={(event) => {
                slugEdited.current = true;
                setSlug(event.target.value);
              }}
              className="field font-mono text-xs"
              aria-invalid={Boolean(state.errors?.slug)}
            />
            <span className="field-hint">Public URL: /{slug || "…"}</span>
            {state.errors?.slug && <p className="field-error">{state.errors.slug}</p>}
          </div>
          <div className="md:col-span-12">
            <label htmlFor="page-excerpt" className="field-label">
              Summary
            </label>
            <textarea
              id="page-excerpt"
              name="excerpt"
              rows={3}
              maxLength={600}
              defaultValue={values.excerpt}
              className="field resize-y"
            />
            <span className="field-hint">
              Used as the page introduction when the first section is not a hero, and as the
              fallback meta description.
            </span>
          </div>
        </div>
      </section>

      <section className="border border-line bg-white" aria-labelledby="page-seo">
        <div className="border-b border-line px-5 py-4">
          <h2
            id="page-seo"
            className="text-sm font-semibold uppercase tracking-[0.12em] text-muted"
          >
            Search & sharing
          </h2>
        </div>
        <div className="grid gap-5 p-5 md:grid-cols-12">
          <div className="md:col-span-6">
            <label htmlFor="page-seo-title" className="field-label">
              SEO title
            </label>
            <input
              id="page-seo-title"
              name="seoTitle"
              maxLength={70}
              defaultValue={values.seoTitle}
              className="field"
            />
            <span className="field-hint">Up to 70 characters. Falls back to the page title.</span>
          </div>
          <div className="md:col-span-6">
            <label htmlFor="page-og-image" className="field-label">
              Social sharing image
            </label>
            <input
              id="page-og-image"
              name="ogImageUrl"
              maxLength={500}
              defaultValue={values.ogImageUrl}
              placeholder="/media/…"
              className="field"
            />
          </div>
          <div className="md:col-span-12">
            <label htmlFor="page-seo-description" className="field-label">
              Meta description
            </label>
            <textarea
              id="page-seo-description"
              name="seoDescription"
              rows={3}
              maxLength={320}
              defaultValue={values.seoDescription}
              className="field resize-y"
            />
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn-primary" disabled={pending}>
          {pending ? "Saving…" : mode === "create" ? "Create page" : "Save page settings"}
        </button>
        <Link href="/admin/pages" className="btn-outline">
          Back to pages
        </Link>
      </div>
    </form>
  );
}
