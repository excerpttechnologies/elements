import Link from "next/link";
import {
  PROJECT_SORT_LABELS,
  PROJECT_SORTS,
  PROJECT_STATUSES,
  PROJECT_STATUS_LABELS,
} from "@/lib/constants";
import type { ProjectFilters } from "@/lib/projects";

export function ProjectFilters({
  filters,
  options,
}: {
  filters: ProjectFilters;
  options: {
    clients: string[];
    locations: string[];
    services: Array<{ slug: string; name: string }>;
  };
}) {
  const hasFilters = Boolean(
    filters.q ||
      filters.status ||
      filters.service ||
      filters.client ||
      filters.location ||
      filters.sort !== "featured",
  );

  return (
    <form
      method="get"
      action="/projects"
      className="border border-line bg-white"
      aria-label="Search and filter projects"
    >
      <div className="grid gap-4 p-5 md:grid-cols-12 md:items-end">
        <div className="md:col-span-4">
          <label htmlFor="project-search" className="field-label">
            Search projects
          </label>
          <input
            id="project-search"
            name="q"
            type="search"
            defaultValue={filters.q}
            placeholder="Name, client, type or location"
            className="field"
          />
        </div>

        <div className="md:col-span-2">
          <label htmlFor="filter-status" className="field-label">
            Status
          </label>
          <select
            id="filter-status"
            name="status"
            defaultValue={filters.status}
            className="field"
          >
            <option value="">All statuses</option>
            {PROJECT_STATUSES.filter((status) => status !== "ARCHIVED").map(
              (status) => (
                <option key={status} value={status}>
                  {PROJECT_STATUS_LABELS[status]}
                </option>
              ),
            )}
          </select>
        </div>

        <div className="md:col-span-3">
          <label htmlFor="filter-service" className="field-label">
            Service
          </label>
          <select
            id="filter-service"
            name="service"
            defaultValue={filters.service}
            className="field"
          >
            <option value="">All services</option>
            {options.services.map((service) => (
              <option key={service.slug} value={service.slug}>
                {service.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label htmlFor="filter-client" className="field-label">
            Client
          </label>
          <select
            id="filter-client"
            name="client"
            defaultValue={filters.client}
            className="field"
          >
            <option value="">All clients</option>
            {options.clients.map((client) => (
              <option key={client} value={client}>
                {client}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-4">
          <label htmlFor="filter-location" className="field-label">
            Location
          </label>
          <select
            id="filter-location"
            name="location"
            defaultValue={filters.location}
            className="field"
          >
            <option value="">All locations</option>
            {options.locations.map((location) => (
              <option key={location} value={location}>
                {location}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label htmlFor="filter-sort" className="field-label">
            Sort by
          </label>
          <select
            id="filter-sort"
            name="sort"
            defaultValue={filters.sort}
            className="field"
          >
            {PROJECT_SORTS.map((sort) => (
              <option key={sort} value={sort}>
                {PROJECT_SORT_LABELS[sort]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-3 md:col-span-5 md:justify-end">
          <button type="submit" className="btn-dark">
            Apply filters
          </button>
          {hasFilters && (
            <Link href="/projects" className="text-link px-2">
              Clear all
            </Link>
          )}
        </div>
      </div>
    </form>
  );
}
