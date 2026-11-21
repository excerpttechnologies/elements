import { cn } from "@/lib/format";
import { site } from "@/lib/site";

export function SourceNote({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "border-l-2 border-line pl-3 text-xs leading-5 text-muted",
        className,
      )}
    >
      {children ?? (
        <>
          Source-dated content: figures and project statuses are as stated in the{" "}
          {site.sourceLabel.toLowerCase()} and are not presented as current.
        </>
      )}
    </p>
  );
}
