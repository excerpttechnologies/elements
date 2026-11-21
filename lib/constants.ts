export const SOURCE_DATE_ISO = "2026-11-06";

export const PROJECT_STATUSES = [
  "COMPLETED",
  "ONGOING",
  "ON_HOLD",
  "ARCHIVED",
] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  COMPLETED: "Completed",
  ONGOING: "Ongoing",
  ON_HOLD: "On hold",
  ARCHIVED: "Archived",
};

export const VERIFICATION_STATUSES = [
  "SOURCE_ONLY",
  "NEEDS_REVIEW",
  "VERIFIED",
] as const;

export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];

export const VERIFICATION_STATUS_LABELS: Record<VerificationStatus, string> = {
  SOURCE_ONLY: "Seeded from profile — not independently verified",
  NEEDS_REVIEW: "Needs company review",
  VERIFIED: "Verified by EEPL",
};

export const INQUIRY_STATUSES = [
  "NEW",
  "IN_PROGRESS",
  "RESPONDED",
  "CLOSED",
  "SPAM",
] as const;

export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = {
  NEW: "New",
  IN_PROGRESS: "In progress",
  RESPONDED: "Responded",
  CLOSED: "Closed",
  SPAM: "Spam",
};

export const INQUIRY_TYPES = [
  "Project enquiry",
  "General business enquiry",
  "Vendor / supplier",
  "Careers",
  "Other",
] as const;

export const NOTIFICATION_STATUSES = [
  "PENDING",
  "SENT",
  "FAILED",
  "NOT_CONFIGURED",
] as const;

export const PROJECT_SORTS = [
  "featured",
  "name-asc",
  "name-desc",
  "newest",
  "oldest",
] as const;

export type ProjectSort = (typeof PROJECT_SORTS)[number];

export const PROJECT_SORT_LABELS: Record<ProjectSort, string> = {
  featured: "Source order",
  "name-asc": "Name A–Z",
  "name-desc": "Name Z–A",
  newest: "Recently added",
  oldest: "Earliest added",
};

export const PAGE_SIZE = 9;

export const POLICIES = ["HSE", "QUALITY"] as const;
export type PolicyType = (typeof POLICIES)[number];

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;
