import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { sendInquiryNotification } from "@/lib/email";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { fieldErrors, inquiryInputSchema } from "@/lib/validation";

export const runtime = "nodejs";

function sameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin) return true;
  try {
    return !host || new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) {
    return NextResponse.json(
      { ok: false, message: "This request could not be accepted." },
      { status: 403 },
    );
  }

  const configuredLimit = Number.parseInt(
    process.env.INQUIRY_RATE_LIMIT_PER_HOUR ?? "5",
    10,
  );
  const limit = Number.isFinite(configuredLimit) ? configuredLimit : 5;
  const ip = clientIp(request.headers);
  const attempt = rateLimit(`inquiry:${ip}`, limit, 60 * 60 * 1000);

  if (!attempt.ok) {
    return NextResponse.json(
      {
        ok: false,
        message:
          "Too many enquiries have been sent from this connection. Please try again later.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(attempt.retryAfterSeconds) },
      },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "The enquiry could not be read. Please try again." },
      { status: 400 },
    );
  }

  // Honeypot: silently accept without storing anything so automated clients
  // do not learn that the field is a trap. This is checked before validation
  // because the field is intentionally invalid whenever it is filled.
  const honeypot =
    payload && typeof payload === "object"
      ? (payload as Record<string, unknown>).website
      : undefined;
  if (typeof honeypot === "string" && honeypot.length > 0) {
    return NextResponse.json({ ok: true, reference: "EEPL-RECEIVED" }, { status: 201 });
  }

  const parsed = inquiryInputSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: "Please correct the highlighted fields and try again.",
        errors: fieldErrors(parsed.error),
      },
      { status: 400 },
    );
  }

  const { data } = parsed;

  try {
    const inquiry = await prisma.inquiry.create({
      data: {
        name: data.name,
        company: data.company ?? null,
        email: data.email.toLowerCase(),
        phone: data.phone ?? null,
        inquiryType: data.inquiryType,
        projectLocation: data.projectLocation ?? null,
        message: data.message,
        consentAt: new Date(),
        status: "NEW",
        notificationStatus: "PENDING",
      },
    });

    try {
      await prisma.notification.create({
        data: {
          title: "New website enquiry",
          message: `${inquiry.name}${inquiry.company ? ` (${inquiry.company})` : ""} — ${inquiry.inquiryType}`,
          href: `/admin/inquiries/${inquiry.id}`,
          type: "INQUIRY",
        },
      });
    } catch {
      // Notification creation must not fail the public submission.
    }

    let notificationStatus: "SENT" | "FAILED" | "NOT_CONFIGURED" = "NOT_CONFIGURED";
    try {
      notificationStatus = await sendInquiryNotification(inquiry);
    } catch {
      notificationStatus = "FAILED";
    }

    try {
      await prisma.inquiry.update({
        where: { id: inquiry.id },
        data: { notificationStatus },
      });
    } catch {
      // The inquiry is already saved; do not fail the public request for this.
    }

    return NextResponse.json(
      {
        ok: true,
        reference: `EEPL-${inquiry.id.slice(-6).toUpperCase()}`,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error(
      "Inquiry persistence failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return NextResponse.json(
      {
        ok: false,
        message:
          "Your enquiry could not be saved right now. Please try again shortly.",
      },
      { status: 500 },
    );
  }
}
