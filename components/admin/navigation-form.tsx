"use client";

import { useActionState } from "react";
import type { ActionState } from "@/lib/action-state";
import { saveNavigationAction } from "@/lib/actions/navigation";

const initialState: ActionState = { ok: true };

export function NavigationForm({
  values,
}: {
  values: {
    id?: string;
    menu: string;
    label: string;
    href: string;
    sortOrder: number;
    visible: boolean;
    external: boolean;
  };
}) {
  const [state, formAction, pending] = useActionState(saveNavigationAction, initialState);

  return (
    <form action={formAction} className="grid gap-3 md:grid-cols-12">
      {values.id && <input type="hidden" name="id" value={values.id} />}
      {!state.ok && (
        <p role="alert" className="md:col-span-12 border border-[#a5261b]/30 bg-[#fbeae8] p-2 text-xs text-[#7a1c14]">
          {state.message ?? "The navigation item could not be saved."}
        </p>
      )}
      <div className="md:col-span-3">
        <label className="field-label text-xs" htmlFor={`nav-menu-${values.id ?? "new"}`}>
          Menu
        </label>
        <select
          id={`nav-menu-${values.id ?? "new"}`}
          name="menu"
          defaultValue={values.menu}
          className="field"
        >
          <option value="HEADER">Header</option>
          <option value="FOOTER">Footer</option>
        </select>
      </div>
      <div className="md:col-span-3">
        <label className="field-label text-xs" htmlFor={`nav-label-${values.id ?? "new"}`}>
          Label
        </label>
        <input
          id={`nav-label-${values.id ?? "new"}`}
          name="label"
          required
          maxLength={80}
          defaultValue={values.label}
          className="field"
        />
      </div>
      <div className="md:col-span-3">
        <label className="field-label text-xs" htmlFor={`nav-href-${values.id ?? "new"}`}>
          Destination
        </label>
        <input
          id={`nav-href-${values.id ?? "new"}`}
          name="href"
          required
          maxLength={500}
          defaultValue={values.href}
          placeholder="/about or https://…"
          className="field"
        />
      </div>
      <div className="md:col-span-1">
        <label className="field-label text-xs" htmlFor={`nav-order-${values.id ?? "new"}`}>
          Order
        </label>
        <input
          id={`nav-order-${values.id ?? "new"}`}
          name="sortOrder"
          type="number"
          min={0}
          defaultValue={values.sortOrder}
          className="field px-2"
        />
      </div>
      <div className="flex flex-col justify-end gap-1 md:col-span-2">
        <label className="flex items-center gap-2 text-xs">
          <input type="checkbox" name="visible" defaultChecked={values.visible} className="h-4 w-4 accent-[#d97424]" />
          Visible
        </label>
        <label className="flex items-center gap-2 text-xs">
          <input type="checkbox" name="external" defaultChecked={values.external} className="h-4 w-4 accent-[#d97424]" />
          Opens new tab
        </label>
      </div>
      <div className="md:col-span-12">
        <button type="submit" className={values.id ? "btn-dark text-xs" : "btn-primary"} disabled={pending}>
          {pending ? "Saving…" : values.id ? "Save item" : "Add navigation item"}
        </button>
      </div>
    </form>
  );
}
