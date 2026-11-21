import { expect, test } from "@playwright/test";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const adminEmail = process.env.E2E_ADMIN_EMAIL ?? "e2e@elements.local";
const adminPassword = process.env.E2E_ADMIN_PASSWORD ?? "E2E-test-password-2026!";

test.afterAll(async () => {
  await prisma.$disconnect();
});

test("public catalogue opens a database-driven project detail", async ({ page }) => {
  await page.goto("/projects");
  await expect(
    page.getByRole("heading", { level: 1, name: /Projects, with their source/i }),
  ).toBeVisible();
  await expect(page.getByText(/Showing 9 of \d+ matching projects/)).toBeVisible();

  await page.getByRole("link", { name: /Lodha World One/i }).first().click();
  await expect(page).toHaveURL(/\/projects\/lodha-world-one-mumbai$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Lodha World One" }),
  ).toBeVisible();
  await expect(page.getByText("World One & World View, Mumbai").first()).toBeVisible();
});

test("project filters combine and persist in the URL", async ({ page }) => {
  await page.goto("/projects");
  await page.locator("#filter-service").selectOption("fire-protection");
  await page.locator("#filter-status").selectOption("COMPLETED");
  await page.getByRole("button", { name: "Apply filters" }).click();

  await expect(page).toHaveURL(/service=fire-protection/);
  await expect(page).toHaveURL(/status=COMPLETED/);
  await expect(page.getByText(/matching projects?/)).toBeVisible();
  const cards = page.locator("article");
  await expect(cards.first()).toBeVisible();
  await expect(
    cards.getByText("Fire Protection / Fire Fighting").first(),
  ).toBeVisible();
});

test("contact form persists an inquiry even without email delivery", async ({ page }) => {
  const email = `e2e-contact-${Date.now()}@example.com`;

  await page.goto("/contact");
  await page.locator("#inquiry-name").fill("E2E Contact");
  await page.locator("#inquiry-company").fill("Test Co");
  await page.locator("#inquiry-email").fill(email);
  await page.locator("#inquiry-message").fill(
    "This is an end-to-end test enquiry about a residential MEP project in Pune.",
  );
  await page.locator("#inquiry-consent").check();
  await page.getByRole("button", { name: "Send enquiry" }).click();

  await expect(page.getByRole("heading", { name: /enquiry has been saved/i })).toBeVisible();

  const inquiry = await prisma.inquiry.findFirst({ where: { email } });
  expect(inquiry).not.toBeNull();
  expect(inquiry?.status).toBe("NEW");
  expect(inquiry?.notificationStatus).not.toBe("SENT");

  await prisma.inquiry.deleteMany({ where: { email } });
});

test("mobile navigation works and pages do not overflow horizontally", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });

  for (const path of ["/", "/projects", "/clients", "/contact"]) {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow, `${path} should not scroll horizontally`).toBeLessThanOrEqual(1);
  }

  await page.goto("/clients");
  await expect(
    page.getByRole("heading", { level: 1, name: /Trusted Relationships/ }),
  ).toBeVisible();
  await expect(page.getByText("Brihanmumbai Municipal Corporation")).toBeVisible();

  await page.goto("/");
  await page.locator("summary").click();
  await expect(page.getByRole("navigation", { name: "Mobile" }).getByRole("link", { name: "About" })).toBeVisible();
});

test("admin authentication gates the dashboard", async ({ page }) => {
  await page.goto("/admin/projects");
  await expect(page).toHaveURL(/\/admin\/login/);
  await expect(page.getByRole("heading", { name: /sign in to the admin area/i })).toBeVisible();

  await page.locator("#login-email").fill(adminEmail);
  await page.locator("#login-password").fill(adminPassword);
  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(page).toHaveURL(/\/admin\/projects/);
  await expect(page.getByRole("heading", { name: "Project records" })).toBeVisible();
});

test("admin creates, publishes and deletes a project", async ({ page }) => {
  const stamp = Date.now();
  const name = `E2E Riverside Pump House ${stamp}`;
  const slug = `e2e-riverside-pump-house-${stamp}`;

  await page.goto("/admin/login");
  await page.locator("#login-email").fill(adminEmail);
  await page.locator("#login-password").fill(adminPassword);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);

  await page.goto("/admin/projects/new");
  await page.locator("#project-name").fill(name);
  await page.locator("#project-slug").fill(slug);
  await page.locator("#project-location").fill("Pune");
  await page.locator("#project-type").fill("G+8 Residential Building");
  await page.locator("#project-client").fill("E2E Client");
  await page.getByRole("button", { name: "Create project" }).click();

  await expect(page).toHaveURL(/\/admin\/projects\//);
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  const editUrl = page.url();

  await page.goto(`/projects/${slug}`);
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  await expect(page.getByText("Completed", { exact: true }).first()).toBeVisible();

  await page.goto(editUrl);
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Delete project" }).click();
  await expect(page).toHaveURL(/\/admin\/projects(\?.*)?$/);

  await page.goto(`/projects/${slug}`);
  await expect(page.getByRole("heading", { name: /not in the record/i })).toBeVisible();
});
