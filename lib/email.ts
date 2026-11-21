import type { Inquiry } from "@prisma/client";

export type NotificationStatus = "SENT" | "FAILED" | "NOT_CONFIGURED";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function configured() {
  return Boolean(
    process.env.EMAIL_PROVIDER === "resend" &&
      process.env.RESEND_API_KEY &&
      process.env.INQUIRY_NOTIFICATION_TO &&
      process.env.INQUIRY_NOTIFICATION_FROM,
  );
}

/**
 * Sends an internal notification. Failures are reported to the caller but are
 * never allowed to roll back or hide the persisted inquiry.
 */
export async function sendInquiryNotification(
  inquiry: Pick<
    Inquiry,
    | "id"
    | "name"
    | "company"
    | "email"
    | "phone"
    | "inquiryType"
    | "projectLocation"
    | "message"
    | "createdAt"
  >,
): Promise<NotificationStatus> {
  if (!configured()) return "NOT_CONFIGURED";

  const rows: Array<[string, string]> = [
    ["Name", inquiry.name],
    ["Company", inquiry.company ?? "—"],
    ["Email", inquiry.email],
    ["Phone", inquiry.phone ?? "—"],
    ["Enquiry type", inquiry.inquiryType],
    ["Project / location", inquiry.projectLocation ?? "—"],
    ["Received", inquiry.createdAt.toISOString()],
  ];

  const html = `
    <h2>New website enquiry</h2>
    <table cellpadding="6" cellspacing="0" border="0">
      ${rows
        .map(
          ([label, value]) =>
            `<tr><td><strong>${escapeHtml(label)}</strong></td><td>${escapeHtml(
              value,
            )}</td></tr>`,
        )
        .join("")}
    </table>
    <p><strong>Message</strong></p>
    <p style="white-space:pre-wrap">${escapeHtml(inquiry.message)}</p>
    <p>Inquiry reference: ${escapeHtml(inquiry.id)}</p>
  `;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.INQUIRY_NOTIFICATION_FROM,
        to: [process.env.INQUIRY_NOTIFICATION_TO],
        reply_to: inquiry.email,
        subject: `Website enquiry — ${inquiry.inquiryType} — ${inquiry.name}`,
        html,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      console.error("Inquiry notification failed with status", response.status);
      return "FAILED";
    }
    return "SENT";
  } catch (error) {
    console.error(
      "Inquiry notification failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return "FAILED";
  }
}
