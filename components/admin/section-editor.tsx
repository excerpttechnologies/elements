"use client";

import { useActionState } from "react";
import type { ActionState } from "@/lib/action-state";
import {
  SECTION_DEFINITIONS,
  type SectionType,
} from "@/lib/page-sections";
import { saveSectionAction } from "@/lib/actions/cms";

const initialState: ActionState = { ok: true };

export function SectionEditor({
  pageId,
  sectionId,
  type,
  label,
  visible,
  settings,
  media,
}: {
  pageId: string;
  sectionId: string;
  type: string;
  label: string;
  visible: boolean;
  settings: Record<string, unknown>;
  media: Array<{ url: string; alt: string; folder: string }>;
}) {
  const [state, formAction, pending] = useActionState(saveSectionAction, initialState);
  const definition = SECTION_DEFINITIONS[type as SectionType];
  if (!definition) return <p className="text-sm text-muted">Unknown section type.</p>;

  const datalistId = `media-options-${sectionId}`;
  const items = Array.isArray(settings.items)
    ? (settings.items as Array<{ question: string; answer: string }>)
    : [];

  return (
    <form action={formAction} className="space-y-5 border-t border-line bg-paper/60 p-4 md:p-5">
      <input type="hidden" name="pageId" value={pageId} />
      <input type="hidden" name="sectionId" value={sectionId} />
      <input type="hidden" name="type" value={type} />

      {!state.ok && (
        <div
          role="alert"
          className="border border-[#a5261b]/30 bg-[#fbeae8] p-3 text-xs text-[#7a1c14]"
        >
          <p className="font-semibold">{state.message ?? "The section could not be saved."}</p>
          {state.errors && (
            <ul className="mt-1 list-disc space-y-0.5 pl-4">
              {Object.entries(state.errors).map(([field, message]) => (
                <li key={field}>
                  <span className="font-semibold">{field}:</span> {message}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-12">
        <div className="md:col-span-5">
          <label htmlFor={`label-${sectionId}`} className="field-label">
            Internal label
          </label>
          <input
            id={`label-${sectionId}`}
            name="label"
            defaultValue={label}
            maxLength={120}
            className="field"
          />
        </div>
        <div className="flex items-end pb-2 md:col-span-4">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              name="visible"
              defaultChecked={visible}
              className="h-4 w-4 accent-[#d97424]"
            />
            Visible on the public page
          </label>
        </div>
      </div>

      <datalist id={datalistId}>
        {media.map((asset) => (
          <option key={asset.url} value={asset.url}>
            {asset.alt} ({asset.folder})
          </option>
        ))}
      </datalist>

      <div className="grid gap-4 md:grid-cols-12">
        {definition.fields.map((field) => {
          const value = settings[field.name];
          const stringValue =
            field.type === "faq"
              ? items.map((item) => `${item.question} | ${item.answer}`).join("\n")
              : String(value ?? "");
          const id = `${sectionId}-${field.name}`;
          const wrapperClass = field.full ? "md:col-span-12" : "md:col-span-6";

          if (field.type === "checkbox") {
            return (
              <div key={field.name} className={wrapperClass}>
                <label className="flex items-center gap-2 pt-1 text-sm font-medium">
                  <input
                    type="checkbox"
                    name={field.name}
                    defaultChecked={Boolean(value)}
                    className="h-4 w-4 accent-[#d97424]"
                  />
                  {field.label}
                </label>
              </div>
            );
          }

          return (
            <div key={field.name} className={wrapperClass}>
              <label htmlFor={id} className="field-label">
                {field.label}
              </label>
              {field.type === "textarea" || field.type === "faq" ? (
                <textarea
                  id={id}
                  name={field.name}
                  rows={field.type === "faq" ? 5 : 4}
                  defaultValue={stringValue}
                  maxLength={field.type === "faq" ? 8000 : 5000}
                  className="field resize-y"
                  placeholder={field.type === "faq" ? "Question | Answer" : undefined}
                />
              ) : field.type === "select" ? (
                <select id={id} name={field.name} defaultValue={stringValue} className="field">
                  {field.options?.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id={id}
                  name={field.name}
                  type={field.type === "number" ? "number" : "text"}
                  min={field.type === "number" ? 0 : undefined}
                  max={field.type === "number" ? 90 : undefined}
                  defaultValue={stringValue}
                  maxLength={field.type === "number" ? undefined : 5000}
                  list={field.type === "media" ? datalistId : undefined}
                  className="field"
                  placeholder={field.type === "media" ? "/media/… or choose an asset" : undefined}
                />
              )}
              {field.help && <span className="field-hint">{field.help}</span>}
            </div>
          );
        })}
      </div>

      <button type="submit" className="btn-primary" disabled={pending}>
        {pending ? "Saving section…" : "Save section"}
      </button>
    </form>
  );
}
