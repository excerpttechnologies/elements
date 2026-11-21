import type { NextRequest } from "next/server";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { prisma } from "@/lib/db";
import { resetRateLimitForTests } from "@/lib/rate-limit";
import { POST } from "@/app/api/inquiries/route";

const createdEmails: string[] = [];

function request(body: unknown, headers: Record<string, string> = {}) {
  return new Request("http://localhost:3000/api/inquiries", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  }) as unknown as NextRequest;
}

function validBody(email: string) {
  return {
    name: "Integration Tester",
    company: "Test Company",
    email,
    phone: "+91 00000 00000",
    inquiryType: "Project enquiry",
    projectLocation: "Pune",
    message:
      "We are planning a residential project and would like to discuss plumbing and fire protection scope.",
    consent: true,
  };
}

describe("POST /api/inquiries", () => {
  beforeEach(() => {
    resetRateLimitForTests();
  });

  afterAll(async () => {
    if (createdEmails.length) {
      await prisma.inquiry.deleteMany({ where: { email: { in: createdEmails } } });
    }
    await prisma.$disconnect();
  });

  it("rejects invalid input before writing", async () => {
    const response = await POST(
      request({ ...validBody("invalid@example.com"), email: "bad", consent: false }),
    );
    expect(response.status).toBe(400);
    const body = (await response.json()) as { ok: boolean; errors: Record<string, string> };
    expect(body.ok).toBe(false);
    expect(body.errors.email).toBeTruthy();
    expect(body.errors.consent).toBeTruthy();

    const count = await prisma.inquiry.count({ where: { email: "invalid@example.com" } });
    expect(count).toBe(0);
  });

  it("persists a valid inquiry even when email is not configured", async () => {
    const email = `api-${Date.now()}@example.com`;
    createdEmails.push(email);
    const previousProvider = process.env.EMAIL_PROVIDER;
    process.env.EMAIL_PROVIDER = "none";

    const response = await POST(request(validBody(email)));
    expect(response.status).toBe(201);
    const body = (await response.json()) as { ok: boolean; reference: string };
    expect(body.ok).toBe(true);
    expect(body.reference).toMatch(/^EEPL-/);

    const inquiry = await prisma.inquiry.findFirst({ where: { email } });
    expect(inquiry).toMatchObject({
      name: "Integration Tester",
      status: "NEW",
      notificationStatus: "NOT_CONFIGURED",
      company: "Test Company",
    });
    expect(inquiry?.consentAt).toBeInstanceOf(Date);

    process.env.EMAIL_PROVIDER = previousProvider;
  });

  it("keeps the inquiry when the email provider fails", async () => {
    const email = `api-fail-${Date.now()}@example.com`;
    createdEmails.push(email);

    const previous = {
      provider: process.env.EMAIL_PROVIDER,
      key: process.env.RESEND_API_KEY,
      to: process.env.INQUIRY_NOTIFICATION_TO,
      from: process.env.INQUIRY_NOTIFICATION_FROM,
    };
    process.env.EMAIL_PROVIDER = "resend";
    process.env.RESEND_API_KEY = "test-key";
    process.env.INQUIRY_NOTIFICATION_TO = "inbox@example.com";
    process.env.INQUIRY_NOTIFICATION_FROM = "website@example.com";

    const fetchMock = vi.fn(async () => ({ ok: false, status: 500 }));
    vi.stubGlobal("fetch", fetchMock);
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await POST(request(validBody(email)));
    expect(response.status).toBe(201);
    expect(fetchMock).toHaveBeenCalledOnce();

    const inquiry = await prisma.inquiry.findFirst({ where: { email } });
    expect(inquiry?.notificationStatus).toBe("FAILED");
    expect(inquiry?.message).toContain("residential project");

    vi.unstubAllGlobals();
    consoleError.mockRestore();
    process.env.EMAIL_PROVIDER = previous.provider;
    process.env.RESEND_API_KEY = previous.key;
    process.env.INQUIRY_NOTIFICATION_TO = previous.to;
    process.env.INQUIRY_NOTIFICATION_FROM = previous.from;
  });

  it("accepts but does not store a honeypot submission", async () => {
    const email = `honeypot-${Date.now()}@example.com`;
    const before = await prisma.inquiry.count();

    const response = await POST(
      request({ ...validBody(email), website: "https://spam.example" }),
    );
    expect(response.status).toBe(201);
    const after = await prisma.inquiry.count();
    expect(after).toBe(before);
  });

  it("rejects cross-origin browser submissions", async () => {
    const response = await POST(
      request(validBody("cross-origin@example.com"), {
        Origin: "https://evil.example",
        Host: "localhost:3000",
      }),
    );
    expect(response.status).toBe(403);
  });

  it("rate limits repeated submissions", async () => {
    const previousLimit = process.env.INQUIRY_RATE_LIMIT_PER_HOUR;
    process.env.INQUIRY_RATE_LIMIT_PER_HOUR = "2";
    resetRateLimitForTests();

    const email = `rate-${Date.now()}@example.com`;
    createdEmails.push(email);
    const results = [];
    for (let index = 0; index < 3; index += 1) {
      const response = await POST(
        request(validBody(email), { "x-forwarded-for": "203.0.113.55" }),
      );
      results.push(response.status);
      if (response.status === 201) {
        await prisma.inquiry.deleteMany({ where: { email } });
      }
    }
    expect(results).toEqual([201, 201, 429]);

    process.env.INQUIRY_RATE_LIMIT_PER_HOUR = previousLimit;
  });
});
