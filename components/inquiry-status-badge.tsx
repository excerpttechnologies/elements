import { INQUIRY_STATUS_LABELS, type InquiryStatus } from "@/lib/constants";

const tones: Record<InquiryStatus, string> = {
  NEW: "border-amber/50 bg-[#fbf0d7] text-[#79530d]",
  IN_PROGRESS: "border-blue/30 bg-[#e6eff5] text-[#245a7d]",
  RESPONDED: "border-green/30 bg-green-soft text-[#31592d]",
  CLOSED: "border-line bg-paper-deep text-muted",
  SPAM: "border-[#a5261b]/30 bg-[#fbeae8] text-[#7a1c14]",
};

export function InquiryStatusBadge({ status }: { status: string }) {
  const value = (status in INQUIRY_STATUS_LABELS ? status : "NEW") as InquiryStatus;
  return (
    <span
      className={`inline-flex rounded-full border px-2 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.08em] ${tones[value]}`}
    >
      {INQUIRY_STATUS_LABELS[value]}
    </span>
  );
}
