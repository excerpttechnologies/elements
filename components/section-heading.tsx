import Link from "next/link";
import { cn } from "@/lib/format";

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  inverse = false,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: { href: string; label: string };
  inverse?: boolean;
}) {
  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        {eyebrow && (
          <p className={cn("eyebrow", inverse && "eyebrow-inverse")}>{eyebrow}</p>
        )}
        <h2
          className={cn(
            "mt-3 text-3xl leading-tight sm:text-4xl",
            inverse ? "text-white" : "text-ink",
          )}
        >
          {title}
        </h2>
        {description && (
          <p
            className={cn(
              "mt-4 text-[0.98rem] leading-7",
              inverse ? "text-white/65" : "text-muted",
            )}
          >
            {description}
          </p>
        )}
      </div>
      {action && (
        <Link
          href={action.href}
          className={cn(
            "text-link shrink-0",
            inverse
              ? "text-white decoration-white/30 hover:text-amber"
              : "text-ink",
          )}
        >
          {action.label}
          <span aria-hidden="true">→</span>
        </Link>
      )}
    </div>
  );
}
