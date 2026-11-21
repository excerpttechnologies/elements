"use client";

import { useState, useTransition } from "react";
import { SectionEditor } from "@/components/admin/section-editor";
import { ConfirmSubmitButton } from "@/components/admin/confirm-submit";
import { SECTION_DEFINITIONS, type SectionType } from "@/lib/page-sections";
import {
  deleteSectionAction,
  moveSectionAction,
  reorderSectionsAction,
} from "@/lib/actions/cms";

export type AdminSection = {
  id: string;
  type: string;
  label: string;
  visible: boolean;
  settings: Record<string, unknown>;
};

export function SectionList({
  pageId,
  sections,
  editSectionId,
  media,
}: {
  pageId: string;
  sections: AdminSection[];
  editSectionId?: string;
  media: Array<{ url: string; alt: string; folder: string }>;
}) {
  const [items, setItems] = useState(sections);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function persist(ordered: AdminSection[]) {
    setItems(ordered);
    startTransition(async () => {
      const result = await reorderSectionsAction(
        pageId,
        ordered.map((section) => section.id),
      );
      setMessage(result.message ?? (result.ok ? "Order saved." : "Could not save order."));
    });
  }

  function move(id: string, direction: -1 | 1) {
    const index = items.findIndex((section) => section.id === id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    persist(next);
  }

  function dropOn(targetId: string) {
    if (!draggedId || draggedId === targetId) return;
    const from = items.findIndex((section) => section.id === draggedId);
    const to = items.findIndex((section) => section.id === targetId);
    if (from < 0 || to < 0) return;
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setDraggedId(null);
    persist(next);
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">
            Page sections
          </h2>
          <p className="mt-1 text-xs text-muted">
            Drag sections to reorder, or use the arrow buttons. Hidden sections remain saved
            but are not rendered publicly.
          </p>
        </div>
        <p className="text-xs font-semibold text-green" role="status">
          {pending ? "Saving order…" : message}
        </p>
      </div>

      {items.length ? (
        <ul className="divide-y divide-line">
          {items.map((section, index) => (
            <li
              key={section.id}
              draggable
              onDragStart={() => setDraggedId(section.id)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => dropOn(section.id)}
              className="bg-white"
            >
              <details open={section.id === editSectionId} className="group">
                <summary className="flex cursor-pointer list-none flex-wrap items-center gap-3 px-4 py-3 hover:bg-paper md:flex-nowrap md:px-5 [&::-webkit-details-marker]:hidden">
                  <span
                    aria-hidden="true"
                    title="Drag to reorder"
                    className="cursor-grab select-none text-line"
                  >
                    ⠿
                  </span>
                  <span className="font-mono text-[0.65rem] text-muted">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink">
                      {section.label}
                    </span>
                    <span className="block text-[0.65rem] uppercase tracking-[0.1em] text-muted">
                      {SECTION_DEFINITIONS[section.type as SectionType]?.label ?? section.type}
                      {section.visible ? "" : " · Hidden"}
                    </span>
                  </span>
                  <span
                    className={
                      section.visible
                        ? "rounded-full border border-green/30 bg-green-soft px-2 py-0.5 text-[0.58rem] font-semibold uppercase tracking-[0.08em] text-[#31592d]"
                        : "rounded-full border border-line bg-paper px-2 py-0.5 text-[0.58rem] font-semibold uppercase tracking-[0.08em] text-muted"
                    }
                  >
                    {section.visible ? "Visible" : "Hidden"}
                  </span>
                  <span
                    aria-hidden="true"
                    className="text-muted transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>

                <div className="flex flex-wrap items-center gap-2 border-t border-line/60 bg-paper/40 px-4 py-2 md:px-5">
                  <form action={moveSectionAction}>
                    <input type="hidden" name="pageId" value={pageId} />
                    <input type="hidden" name="sectionId" value={section.id} />
                    <input type="hidden" name="direction" value="up" />
                    <button
                      type="submit"
                      disabled={index === 0}
                      className="border border-line bg-white px-2 py-1 text-[0.68rem] font-semibold text-ink disabled:opacity-40"
                    >
                      ↑ Up
                    </button>
                  </form>
                  <form action={moveSectionAction}>
                    <input type="hidden" name="pageId" value={pageId} />
                    <input type="hidden" name="sectionId" value={section.id} />
                    <input type="hidden" name="direction" value="down" />
                    <button
                      type="submit"
                      disabled={index === items.length - 1}
                      className="border border-line bg-white px-2 py-1 text-[0.68rem] font-semibold text-ink disabled:opacity-40"
                    >
                      ↓ Down
                    </button>
                  </form>
                  <button
                    type="button"
                    onClick={() => move(section.id, -1)}
                    disabled={pending || index === 0}
                    className="border border-line bg-white px-2 py-1 text-[0.68rem] font-semibold text-ink disabled:opacity-40"
                  >
                    Drag order up
                  </button>
                  <form action={deleteSectionAction} className="ml-auto">
                    <input type="hidden" name="pageId" value={pageId} />
                    <input type="hidden" name="sectionId" value={section.id} />
                    <ConfirmSubmitButton
                      message={`Remove the “${section.label}” section from this page?`}
                      className="px-2 py-1 text-[0.68rem] font-semibold text-[#7a1c14] underline underline-offset-2"
                    >
                      Remove section
                    </ConfirmSubmitButton>
                  </form>
                </div>

                <SectionEditor
                  pageId={pageId}
                  sectionId={section.id}
                  type={section.type}
                  label={section.label}
                  visible={section.visible}
                  settings={section.settings}
                  media={media}
                />
              </details>
            </li>
          ))}
        </ul>
      ) : (
        <p className="p-5 text-sm text-muted">
          This page has no sections yet. Add a section below to begin composing the page.
        </p>
      )}
    </div>
  );
}
