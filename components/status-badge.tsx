import { cn } from "@/lib/format";
import {
  PROJECT_STATUS_LABELS,
  type ProjectStatus,
  VERIFICATION_STATUS_LABELS,
  type VerificationStatus,
} from "@/lib/constants";

const tones: Record<ProjectStatus, string> = {
  COMPLETED: "border-green/30 bg-green-soft text-[#31592d]",
  ONGOING: "border-amber/50 bg-[#fbf0d7] text-[#79530d]",
  ON_HOLD: "border-blue/30 bg-[#e6eff5] text-[#245a7d]",
  ARCHIVED: "border-line bg-paper-deep text-muted",
};

export function StatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const value = (status in PROJECT_STATUS_LABELS ? status : "ARCHIVED") as ProjectStatus;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.66rem] font-semibold uppercase tracking-[0.1em]",
        tones[value],
        className,
      )}
    >
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
      {PROJECT_STATUS_LABELS[value]}
    </span>
  );
}

export function VerificationBadge({ status }: { status: string }) {
  const value = (
    status in VERIFICATION_STATUS_LABELS ? status : "SOURCE_ONLY"
  ) as VerificationStatus;
  return (
    <span className="inline-flex items-center rounded-sm border border-line bg-paper-warm px-2 py-1 text-[0.66rem] font-semibold uppercase tracking-[0.1em] text-muted">
      {value === "VERIFIED" ? "Verified" : value === "NEEDS_REVIEW" ? "Needs review" : "Source-dated"}
      <span className="sr-only">
        {" — "}
        {VERIFICATION_STATUS_LABELS[value]}
      </span>
    </span>
  );
}
