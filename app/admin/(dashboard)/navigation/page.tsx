import Link from "next/link";
import { NavigationForm } from "@/components/admin/navigation-form";
import { ConfirmSubmitButton } from "@/components/admin/confirm-submit";
import { requirePermission } from "@/lib/admin-access";
import { prisma } from "@/lib/db";
import { deleteNavigationAction, moveNavigationAction } from "@/lib/actions/navigation";

export const dynamic = "force-dynamic";

export default async function NavigationAdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("navigation.manage");
  const notices = await searchParams;
  const items = await prisma.navigationItem.findMany({
    orderBy: [{ menu: "asc" }, { sortOrder: "asc" }, { label: "asc" }],
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Website CMS</p>
        <h1 className="mt-2 text-3xl">Navigation</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          Header and footer links are read from these records. When a menu is empty, the
          site falls back to its built-in navigation.
        </p>
      </div>

      {notices.error && (
        <div role="alert" className="border border-[#a5261b]/30 bg-[#fbeae8] p-3 text-sm text-[#7a1c14]">
          {String(notices.error)}
        </div>
      )}
      {(notices.saved || notices.deleted) && (
        <div role="status" className="border border-green/30 bg-green-soft p-3 text-sm text-[#31592d]">
          Navigation updated.
        </div>
      )}

      {(["HEADER", "FOOTER"] as const).map((menu) => {
        const menuItems = items.filter((item) => item.menu === menu);
        return (
          <section key={menu} className="border border-line bg-white">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">
                {menu === "HEADER" ? "Header menu" : "Footer menu"}
              </h2>
              <span className="text-xs text-muted">
                {menuItems.filter((item) => item.visible).length} visible
              </span>
            </div>
            {menuItems.length ? (
              <div className="divide-y divide-line/70">
                {menuItems.map((item, index) => (
                  <details key={item.id} className="group">
                    <summary className="flex cursor-pointer list-none items-center gap-3 px-5 py-3 text-sm hover:bg-paper [&::-webkit-details-marker]:hidden">
                      <span className="font-mono text-xs text-muted">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="font-semibold text-ink">{item.label}</span>
                        <span className="ml-2 font-mono text-[0.68rem] text-muted">{item.href}</span>
                      </span>
                      {!item.visible && (
                        <span className="text-[0.6rem] uppercase tracking-[0.08em] text-muted">Hidden</span>
                      )}
                      {item.external && (
                        <span className="text-[0.6rem] uppercase tracking-[0.08em] text-orange-dark">External</span>
                      )}
                      <span aria-hidden="true" className="text-muted group-open:rotate-45">+</span>
                    </summary>
                    <div className="border-t border-line bg-paper/60 p-5">
                      <NavigationForm values={item} />
                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-3">
                        {(["up", "down"] as const).map((direction) => (
                          <form key={direction} action={moveNavigationAction}>
                            <input type="hidden" name="id" value={item.id} />
                            <input type="hidden" name="direction" value={direction} />
                            <button
                              type="submit"
                              disabled={direction === "up" ? index === 0 : index === menuItems.length - 1}
                              className="border border-line bg-white px-2 py-1 text-xs font-semibold disabled:opacity-40"
                            >
                              Move {direction}
                            </button>
                          </form>
                        ))}
                        <form action={deleteNavigationAction} className="ml-auto">
                          <input type="hidden" name="id" value={item.id} />
                          <ConfirmSubmitButton
                            message={`Delete the navigation item “${item.label}”?`}
                            className="text-xs font-semibold text-[#7a1c14] underline underline-offset-2"
                          >
                            Delete
                          </ConfirmSubmitButton>
                        </form>
                      </div>
                    </div>
                  </details>
                ))}
              </div>
            ) : (
              <p className="p-5 text-sm text-muted">
                No {menu.toLowerCase()} items yet. The built-in menu is currently used.
              </p>
            )}
            <details className="border-t border-line">
              <summary className="cursor-pointer px-5 py-3 text-xs font-semibold text-orange-dark">
                + Add {menu.toLowerCase()} item
              </summary>
              <div className="bg-paper/60 p-5">
                <NavigationForm
                  values={{
                    menu,
                    label: "",
                    href: "",
                    sortOrder: menuItems.length + 1,
                    visible: true,
                    external: false,
                  }}
                />
              </div>
            </details>
          </section>
        );
      })}

      <div className="flex flex-wrap gap-3 text-xs">
        <Link href="/admin/redirects" className="btn-outline">Manage redirects</Link>
        <Link href="/" target="_blank" className="btn-outline">View public site ↗</Link>
      </div>
    </div>
  );
}
