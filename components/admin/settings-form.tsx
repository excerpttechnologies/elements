"use client";

import { useActionState } from "react";
import type { ActionState } from "@/lib/action-state";
import { updateSettingsAction } from "@/lib/actions/settings";

export type SettingsField = {
  key: string;
  label: string;
  type?: "text" | "textarea" | "select" | "url" | "email";
  placeholder?: string;
  help?: string;
  options?: Array<{ value: string; label: string }>;
  full?: boolean;
};

export type SettingsGroup = {
  title: string;
  description?: string;
  fields: SettingsField[];
};

const initialState: ActionState = { ok: true };

export function SettingsForm({
  groups,
  settings,
  returnTo = "/admin/settings",
}: {
  groups: SettingsGroup[];
  settings: Record<string, string>;
  returnTo?: string;
}) {
  const [state, formAction, pending] = useActionState(updateSettingsAction, initialState);

  return (
    <form action={formAction} className="space-y-6">
      <input type="hidden" name="returnTo" value={returnTo} />
      {!state.ok && (
        <div role="alert" className="border border-[#a5261b]/30 bg-[#fbeae8] p-3 text-sm text-[#7a1c14]">
          {state.message ?? "The settings could not be saved."}
        </div>
      )}
      {groups.map((group) => (
        <section key={group.title} className="border border-line bg-white">
          <div className="border-b border-line px-5 py-4">
            <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">
              {group.title}
            </h2>
            {group.description && (
              <p className="mt-1 text-xs leading-5 text-muted">{group.description}</p>
            )}
          </div>
          <div className="grid gap-4 p-5 md:grid-cols-12">
            {group.fields.map((field) => {
              const id = field.key.replace(/[^a-z0-9]/gi, "-");
              const value = settings[field.key] ?? "";
              return (
                <div
                  key={field.key}
                  className={field.full ? "md:col-span-12" : "md:col-span-6"}
                >
                  <label htmlFor={id} className="field-label">
                    {field.label}
                  </label>
                  {field.type === "textarea" ? (
                    <textarea
                      id={id}
                      name={field.key}
                      rows={3}
                      defaultValue={value}
                      className="field resize-y"
                      placeholder={field.placeholder}
                    />
                  ) : field.type === "select" ? (
                    <select id={id} name={field.key} defaultValue={value} className="field">
                      {(field.options ?? []).map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      id={id}
                      name={field.key}
                      type={field.type ?? "text"}
                      defaultValue={value}
                      className="field"
                      placeholder={field.placeholder}
                    />
                  )}
                  {field.help && <span className="field-hint">{field.help}</span>}
                </div>
              );
            })}
          </div>
        </section>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn-primary" disabled={pending}>
          {pending ? "Saving…" : "Save settings"}
        </button>
        <p className="text-xs text-muted">
          Changes are validated and audited. Public pages revalidate automatically.
        </p>
      </div>
    </form>
  );
}
