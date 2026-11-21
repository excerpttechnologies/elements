import { CreateUserForm, EditUserForm, ResetPasswordForm } from "@/components/admin/user-forms";
import { ConfirmSubmitButton } from "@/components/admin/confirm-submit";
import { requirePermission } from "@/lib/admin-access";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import {
  ALL_PERMISSIONS,
  PERMISSIONS,
  ROLE_DEFINITIONS,
  isRoleKey,
  parsePermissionList,
} from "@/lib/permissions";
import { deleteUserAction, saveRoleAction } from "@/lib/actions/users";

export const dynamic = "force-dynamic";

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("users.manage");
  const actor = await requireAdmin();
  const notices = await searchParams;

  const [users, roles, logins] = await Promise.all([
    prisma.adminUser.findMany({ orderBy: [{ role: "asc" }, { createdAt: "asc" }] }),
    prisma.role.findMany({ orderBy: { key: "asc" } }),
    prisma.loginHistory.findMany({
      orderBy: { createdAt: "desc" },
      take: 15,
      select: { id: true, email: true, success: true, ip: true, createdAt: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Operations</p>
        <h1 className="mt-2 text-3xl">Users & permissions</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          Roles configure server-enforced permissions. Account-level overrides are supported;
          session checks re-read the database on every admin request.
        </p>
      </div>

      {notices.error && (
        <div role="alert" className="border border-[#a5261b]/30 bg-[#fbeae8] p-3 text-sm text-[#7a1c14]">
          {String(notices.error)}
        </div>
      )}
      {notices.saved && (
        <div role="status" className="border border-green/30 bg-green-soft p-3 text-sm text-[#31592d]">
          Account changes saved.
        </div>
      )}
      {notices.deleted && (
        <div role="status" className="border border-green/30 bg-green-soft p-3 text-sm text-[#31592d]">
          Account deleted.
        </div>
      )}

      <section className="border border-line bg-white">
        <div className="border-b border-line px-5 py-4">
          <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">
            Staff accounts ({users.length})
          </h2>
        </div>
        <div className="divide-y divide-line/70">
          {users.map((user) => {
            const override = parsePermissionList(user.permissions);
            return (
              <details key={user.id} className="group">
                <summary className="flex cursor-pointer list-none flex-wrap items-center gap-3 px-5 py-3 text-sm hover:bg-paper [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0 flex-1">
                    <span className="font-semibold text-ink">{user.name || user.email}</span>
                    <span className="ml-2 text-xs text-muted">{user.email}</span>
                  </span>
                  <span className="rounded-full border border-line bg-paper px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.08em] text-muted">
                    {isRoleKey(user.role) ? ROLE_DEFINITIONS[user.role].name : user.role}
                  </span>
                  <span className={user.active ? "text-xs font-semibold text-green" : "text-xs text-muted"}>
                    {user.active ? "Active" : "Disabled"}
                  </span>
                  <span aria-hidden="true" className="text-muted group-open:rotate-45">+</span>
                </summary>
                <div className="border-t border-line bg-paper/60 p-5">
                  <EditUserForm
                    user={{
                      id: user.id,
                      name: user.name ?? "",
                      email: user.email,
                      role: user.role,
                      active: user.active,
                      override,
                    }}
                  />
                  <ResetPasswordForm id={user.id} />
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3 text-xs text-muted">
                    <span>Last sign-in: {user.lastLoginAt ? formatDateTime(user.lastLoginAt) : "never"}</span>
                    {user.id !== actor.id && (
                      <form action={deleteUserAction}>
                        <input type="hidden" name="id" value={user.id} />
                        <ConfirmSubmitButton
                          message={`Delete the account for ${user.email}? This cannot be undone.`}
                          className="font-semibold text-[#7a1c14] underline underline-offset-2"
                        >
                          Delete account
                        </ConfirmSubmitButton>
                      </form>
                    )}
                  </div>
                </div>
              </details>
            );
          })}
        </div>
        <details className="border-t border-line">
          <summary className="cursor-pointer px-5 py-3 text-xs font-semibold text-orange-dark">
            + Create staff account
          </summary>
          <CreateUserForm />
        </details>
      </section>

      <section className="border border-line bg-white">
        <div className="border-b border-line px-5 py-4">
          <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">Role permissions</h2>
          <p className="mt-1 text-xs text-muted">
            Changes affect accounts that inherit their role permissions.
          </p>
        </div>
        <div className="divide-y divide-line/70">
          {roles.map((role) => {
            const selected = new Set(parsePermissionList(role.permissions));
            return (
              <details key={role.id} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-3 text-sm hover:bg-paper [&::-webkit-details-marker]:hidden">
                  <span>
                    <span className="font-semibold text-ink">{role.name}</span>
                    <span className="ml-2 font-mono text-[0.65rem] text-muted">{role.key}</span>
                  </span>
                  <span className="text-xs text-muted">{selected.size} permissions</span>
                </summary>
                <form action={saveRoleAction} className="border-t border-line bg-paper/60 p-5">
                  <input type="hidden" name="key" value={role.key} />
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {ALL_PERMISSIONS.map((permission) => (
                      <label key={permission} className="flex items-start gap-2 border border-line bg-white px-3 py-2 text-xs">
                        <input
                          type="checkbox"
                          name="permissions"
                          value={permission}
                          defaultChecked={selected.has(permission)}
                          className="mt-0.5 h-3.5 w-3.5"
                        />
                        <span>
                          <span className="block font-semibold text-ink">{PERMISSIONS[permission]}</span>
                          <span className="font-mono text-[0.6rem] text-muted">{permission}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                  <button type="submit" className="btn-dark mt-4 text-xs">Save role permissions</button>
                </form>
              </details>
            );
          })}
          {!roles.length && (
            <p className="p-5 text-sm text-muted">
              Roles have not been seeded. Run <code className="font-mono">npm run db:seed</code>.
            </p>
          )}
        </div>
      </section>

      <section className="border border-line bg-white">
        <div className="border-b border-line px-5 py-4">
          <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">Recent sign-ins</h2>
        </div>
        <ul className="divide-y divide-line/70">
          {logins.map((entry) => (
            <li key={entry.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-xs">
              <span className="text-ink">
                {entry.email}{" "}
                <span className={entry.success ? "text-green" : "text-[#7a1c14]"}>
                  {entry.success ? "signed in" : "failed"}
                </span>
              </span>
              <span className="text-muted">
                {entry.ip ?? "unknown IP"} · {formatDateTime(entry.createdAt)}
              </span>
            </li>
          ))}
          {!logins.length && <li className="px-5 py-4 text-sm text-muted">No sign-in history yet.</li>}
        </ul>
      </section>

      <p className="text-xs leading-5 text-muted">
        Ordinary editors can never see system credentials. Infrastructure secrets, mail
        transport and database configuration stay in environment variables.
      </p>
    </div>
  );
}
