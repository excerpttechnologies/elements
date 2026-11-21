"use client";

import { useActionState } from "react";
import type { ActionState } from "@/lib/action-state";
import {
  ALL_PERMISSIONS,
  PERMISSIONS,
  ROLE_DEFINITIONS,
  ROLE_KEYS,
  type Permission,
} from "@/lib/permissions";
import {
  createUserAction,
  resetUserPasswordAction,
  updateUserAction,
} from "@/lib/actions/users";

const initialState: ActionState = { ok: true };

function PermissionGrid({
  selected,
  idPrefix,
}: {
  selected: string[];
  idPrefix: string;
}) {
  return (
    <fieldset className="md:col-span-12">
      <legend className="field-label">Permission override</legend>
      <p className="mb-2 text-xs text-muted">
        Leave everything unchecked to inherit the role defaults. Checked permissions replace
        the role preset for this account.
      </p>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {ALL_PERMISSIONS.map((permission) => (
          <label
            key={permission}
            className="flex items-start gap-2 border border-line bg-paper px-3 py-2 text-xs"
          >
            <input
              id={`${idPrefix}-${permission}`}
              type="checkbox"
              name="permissions"
              value={permission}
              defaultChecked={selected.includes(permission)}
              className="mt-0.5 h-3.5 w-3.5 accent-[#d97424]"
            />
            <span>
              <span className="block font-semibold text-ink">{PERMISSIONS[permission]}</span>
              <span className="font-mono text-[0.6rem] text-muted">{permission}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function ErrorBox({ state }: { state: ActionState }) {
  if (state.ok) return null;
  return (
    <div role="alert" className="md:col-span-12 border border-[#a5261b]/30 bg-[#fbeae8] p-3 text-xs text-[#7a1c14]">
      <p className="font-semibold">{state.message ?? "The account could not be saved."}</p>
      {state.errors && (
        <ul className="mt-1 list-disc pl-4">
          {Object.entries(state.errors).map(([field, message]) => (
            <li key={field}>
              {field}: {message}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function CreateUserForm() {
  const [state, formAction, pending] = useActionState(createUserAction, initialState);
  return (
    <form action={formAction} className="grid gap-4 p-5 md:grid-cols-12">
      <ErrorBox state={state} />
      <div className="md:col-span-3">
        <label htmlFor="new-user-name" className="field-label">Name</label>
        <input id="new-user-name" name="name" maxLength={120} className="field" />
      </div>
      <div className="md:col-span-4">
        <label htmlFor="new-user-email" className="field-label">Email *</label>
        <input id="new-user-email" name="email" type="email" required className="field" />
      </div>
      <div className="md:col-span-3">
        <label htmlFor="new-user-role" className="field-label">Role *</label>
        <select id="new-user-role" name="role" defaultValue="CONTENT_EDITOR" className="field">
          {ROLE_KEYS.map((key) => (
            <option key={key} value={key}>{ROLE_DEFINITIONS[key].name}</option>
          ))}
        </select>
      </div>
      <div className="md:col-span-2">
        <label htmlFor="new-user-password" className="field-label">Initial password *</label>
        <input
          id="new-user-password"
          name="password"
          type="password"
          required
          minLength={12}
          autoComplete="new-password"
          className="field"
        />
      </div>
      <PermissionGrid selected={[]} idPrefix="new-user" />
      <div className="md:col-span-12">
        <button type="submit" className="btn-primary" disabled={pending}>
          {pending ? "Creating…" : "Create account"}
        </button>
        <p className="field-hint">
          Minimum 12 characters. Share credentials through an approved secure channel and
          require a password change after first sign-in.
        </p>
      </div>
    </form>
  );
}

export function EditUserForm({
  user,
}: {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    active: boolean;
    override: Permission[];
  };
}) {
  const [state, formAction, pending] = useActionState(updateUserAction, initialState);
  return (
    <form action={formAction} className="grid gap-4 md:grid-cols-12">
      <ErrorBox state={state} />
      <input type="hidden" name="id" value={user.id} />
      <div className="md:col-span-4">
        <label className="field-label text-xs" htmlFor={`name-${user.id}`}>Name</label>
        <input id={`name-${user.id}`} name="name" defaultValue={user.name} maxLength={120} className="field" />
      </div>
      <div className="md:col-span-4">
        <label className="field-label text-xs" htmlFor={`email-${user.id}`}>Email</label>
        <input id={`email-${user.id}`} value={user.email} readOnly className="field bg-paper" />
      </div>
      <div className="md:col-span-3">
        <label className="field-label text-xs" htmlFor={`role-${user.id}`}>Role</label>
        <select id={`role-${user.id}`} name="role" defaultValue={user.role} className="field">
          {ROLE_KEYS.map((key) => (
            <option key={key} value={key}>{ROLE_DEFINITIONS[key].name}</option>
          ))}
        </select>
      </div>
      <div className="flex items-end pb-2 md:col-span-1">
        <label className="flex items-center gap-2 text-xs">
          <input type="checkbox" name="active" defaultChecked={user.active} className="h-4 w-4" />
          Active
        </label>
      </div>
      <PermissionGrid selected={user.override} idPrefix={`user-${user.id}`} />
      <div className="md:col-span-12">
        <button type="submit" className="btn-dark text-xs" disabled={pending}>
          {pending ? "Saving…" : "Save account"}
        </button>
      </div>
    </form>
  );
}

export function ResetPasswordForm({ id }: { id: string }) {
  const [state, formAction, pending] = useActionState(resetUserPasswordAction, initialState);
  return (
    <form action={formAction} className="mt-3 flex flex-wrap items-end gap-2 border-t border-line pt-3">
      <input type="hidden" name="id" value={id} />
      <div>
        <label className="field-label text-xs" htmlFor={`password-${id}`}>New password</label>
        <input
          id={`password-${id}`}
          name="password"
          type="password"
          minLength={12}
          required
          autoComplete="new-password"
          className="field"
        />
      </div>
      <button type="submit" className="btn-outline text-xs" disabled={pending}>
        {pending ? "Resetting…" : "Reset password"}
      </button>
      {!state.ok && <p className="w-full text-xs text-[#7a1c14]">{state.message}</p>}
    </form>
  );
}
