import { getServerSession } from "next-auth";
import type { Prisma } from "@prisma/client";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { INQUIRY_STATUSES } from "@/lib/constants";
import { effectivePermissions } from "@/lib/permissions";

export const dynamic = "force-dynamic";

function csvCell(value: string | null | undefined) {
  const text = value ?? "";
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return new Response("Unauthorised", { status: 401 });
  }
  const account = await prisma.adminUser.findUnique({
    where: { id: session.user.id },
    select: { role: true, permissions: true, active: true },
  });
  if (!account?.active) {
    return new Response("Unauthorised", { status: 401 });
  }
  const permissions = await effectivePermissions(account.role, account.permissions);
  if (!permissions.includes("inquiries.export")) {
    return new Response("Forbidden", { status: 403 });
  }

  const url = new URL(request.url);
  const q = (url.searchParams.get("q") ?? "").trim();
  const status = url.searchParams.get("status") ?? "";

  const where: Prisma.InquiryWhereInput = {};
  if (q) {
    where.OR = [
      { name: { contains: q } },
      { email: { contains: q } },
      { company: { contains: q } },
      { message: { contains: q } },
      { projectLocation: { contains: q } },
    ];
  }
  if (INQUIRY_STATUSES.includes(status as never)) where.status = status;

  const inquiries = await prisma.inquiry.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  const header = [
    "Reference",
    "Created (UTC)",
    "Name",
    "Company",
    "Email",
    "Phone",
    "Enquiry type",
    "Project / location",
    "Message",
    "Consent recorded (UTC)",
    "Status",
    "Internal notes",
    "Email delivery",
  ];

  const lines = [
    header.map(csvCell).join(","),
    ...inquiries.map((inquiry) =>
      [
        inquiry.id,
        inquiry.createdAt.toISOString(),
        inquiry.name,
        inquiry.company,
        inquiry.email,
        inquiry.phone,
        inquiry.inquiryType,
        inquiry.projectLocation,
        inquiry.message,
        inquiry.consentAt.toISOString(),
        inquiry.status,
        inquiry.internalNotes,
        inquiry.notificationStatus,
      ]
        .map(csvCell)
        .join(","),
    ),
  ];

  const filename = `eep-inquiries-${new Date().toISOString().slice(0, 10)}.csv`;

  return new Response(`\uFEFF${lines.join("\r\n")}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
