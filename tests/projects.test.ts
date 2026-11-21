import { describe, expect, it } from "vitest";
import { buildProjectWhere, parseProjectFilters } from "@/lib/projects";

describe("parseProjectFilters", () => {
  it("normalises a complete filter set from URL parameters", () => {
    const filters = parseProjectFilters({
      q: "  Lodha  ",
      status: "ONGOING",
      service: "plumbing-phe",
      client: "Lodha Developers",
      location: "Thane, Mumbai",
      sort: "name-asc",
      page: "3",
    });

    expect(filters).toEqual({
      q: "Lodha",
      status: "ONGOING",
      service: "plumbing-phe",
      client: "Lodha Developers",
      location: "Thane, Mumbai",
      sort: "name-asc",
      page: 3,
    });
  });

  it("falls back safely for unknown and invalid values", () => {
    const filters = parseProjectFilters({
      status: "NOT_REAL",
      sort: "random",
      page: "-4",
    });

    expect(filters.status).toBe("");
    expect(filters.sort).toBe("featured");
    expect(filters.page).toBe(1);
  });

  it("caps an excessive page number", () => {
    expect(parseProjectFilters({ page: "999999" }).page).toBe(500);
  });

  it("takes the first value when a parameter repeats", () => {
    expect(parseProjectFilters({ q: ["first", "second"] }).q).toBe("first");
  });
});

describe("buildProjectWhere", () => {
  it("combines search, status, service, client and location constraints", () => {
    const where = buildProjectWhere(
      {
        q: "Amara",
        status: "COMPLETED",
        service: "plumbing-phe",
        client: "Lodha Developers",
        location: "Thane, Mumbai",
      },
      { publicOnly: true },
    );

    expect(where.published).toBe(true);
    expect(where.status).toBe("COMPLETED");
    expect(where.clientName).toBe("Lodha Developers");
    expect(where.location).toBe("Thane, Mumbai");
    expect(where.services).toEqual({
      some: { service: { slug: "plumbing-phe" } },
    });
    expect(where.OR).toHaveLength(6);
    expect(where.OR).toContainEqual({ name: { contains: "Amara" } });
  });

  it("excludes archived records for public queries", () => {
    const where = buildProjectWhere(
      { q: "", status: "", service: "", client: "", location: "" },
      { publicOnly: true },
    );
    expect(where.published).toBe(true);
    expect(where.status).toEqual({ not: "ARCHIVED" });
    expect(where.OR).toBeUndefined();
  });

  it("does not force publication filters for admin queries", () => {
    const where = buildProjectWhere(
      { q: "", status: "ARCHIVED", service: "", client: "", location: "" },
      { publicOnly: false },
    );
    expect(where.published).toBeUndefined();
    expect(where.status).toBe("ARCHIVED");
  });
});
