import Link from "next/link";
import type { ProjectFilters } from "@/lib/projects";

function hrefFor(filters: ProjectFilters, page: number) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.status) params.set("status", filters.status);
  if (filters.service) params.set("service", filters.service);
  if (filters.client) params.set("client", filters.client);
  if (filters.location) params.set("location", filters.location);
  if (filters.sort !== "featured") params.set("sort", filters.sort);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/projects?${query}` : "/projects";
}

export function Pagination({
  filters,
  page,
  pageCount,
  total,
}: {
  filters: ProjectFilters;
  page: number;
  pageCount: number;
  total: number;
}) {
  if (pageCount <= 1) return null;

  return (
    <nav
      aria-label="Project results pages"
      className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-line pt-6 sm:flex-row"
    >
      <p className="text-sm text-muted">
        Page {page} of {pageCount} · {total} projects
      </p>
      <div className="flex items-center gap-2">
        {page > 1 ? (
          <Link href={hrefFor(filters, page - 1)} className="btn-outline" rel="prev">
            ← Previous
          </Link>
        ) : (
          <span className="btn-outline pointer-events-none opacity-40" aria-hidden="true">
            ← Previous
          </span>
        )}
        {page < pageCount ? (
          <Link href={hrefFor(filters, page + 1)} className="btn-dark" rel="next">
            Next →
          </Link>
        ) : (
          <span className="btn-dark pointer-events-none opacity-40" aria-hidden="true">
            Next →
          </span>
        )}
      </div>
    </nav>
  );
}
