import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/format";
import { site } from "@/lib/site";

export function BrandMark({
  inverse = false,
  compact = false,
  className,
}: {
  inverse?: boolean;
  compact?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-[5px] bg-white ring-1 ring-black/10">
        <Image
          src={site.logo}
          alt=""
          width={234}
          height={225}
          className="h-[38px] w-[38px] object-contain"
          priority
        />
      </span>
      <span className="leading-none">
        <span
          className={cn(
            "block text-[1.02rem] font-semibold tracking-[0.19em]",
            inverse ? "text-white" : "text-ink",
          )}
        >
          {site.wordmark}
        </span>
        {!compact && (
          <span
            className={cn(
              "mt-1.5 block text-[0.58rem] uppercase tracking-[0.2em]",
              inverse ? "text-white/60" : "text-muted",
            )}
          >
            {site.descriptor}
          </span>
        )}
      </span>
    </span>
  );
}

export function BrandLink({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link href="/" aria-label={`${site.legalName} — home`} className="inline-flex">
      <BrandMark inverse={inverse} />
    </Link>
  );
}
