import { expect, test } from "@playwright/test";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const adminEmail = process.env.E2E_ADMIN_EMAIL ?? "e2e@elements.local";
const adminPassword = process.env.E2E_ADMIN_PASSWORD ?? "E2E-test-password-2026!";

test.afterAll(async () => {
  await prisma.$disconnect();
});

test("admin builds, previews and publishes a managed page", async ({ page }) => {
  const stamp = Date.now();
  const title = `E2E Managed Page ${stamp}`;
  const heading = `E2E Managed Heading ${stamp}`;
  const slug = `e2e-managed-page-${stamp}`;

  await page.goto("/admin/login");
  await page.locator("#login-email").fill(adminEmail);
  await page.locator("#login-password").fill(adminPassword);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);

  await page.goto("/admin/pages");
  await expect(page.getByRole("heading", { level: 1, name: "Pages" })).toBeVisible();
  await page.getByRole("link", { name: "New page" }).click();

  await page.locator("#page-title").fill(title);
  await page.locator("#page-slug").fill(slug);
  await page.locator("#page-excerpt").fill("A page created by the CMS end-to-end test.");
  await page.getByRole("button", { name: "Create page" }).click();
  await expect(page).toHaveURL(/\/admin\/pages\/[^/]+\/edit/);
  const pageId = page.url().match(/\/admin\/pages\/([^/]+)\/edit/)?.[1];
  expect(pageId).toBeTruthy();

  await page.locator("#new-section-type").selectOption("HERO");
  await page.getByRole("button", { name: "Add section" }).click();
  await expect(page).toHaveURL(/editSection=/);

  const sectionForm = page.locator('form:has(input[name="sectionId"])');
  await sectionForm.locator('input[name="title"]').fill(heading);
  await sectionForm.locator('input[name="eyebrow"]').fill("E2E verification");
  await page.getByRole("button", { name: "Save section" }).click();
  await expect(page).toHaveURL(/saved=section/);

  await page.goto(`/preview/${pageId}`);
  await expect(page.getByText(/Preview — this page is not public/i)).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();

  await page.goto(`/admin/pages/${pageId}/edit`);
  await page.getByRole("button", { name: "Publish now" }).click();
  await expect(page).toHaveURL(/saved=publish/);

  await page.goto(`/${slug}`);
  await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();

  await prisma.page.delete({ where: { id: pageId! } });
});
