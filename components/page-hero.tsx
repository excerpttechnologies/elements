import { cn } from "@/lib/format";

export function PageHero({
  eyebrow,
  title,
  intro,
  aside,
  tone = "light",
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  aside?: React.ReactNode;
  tone?: "light" | "dark";
}) {
  const dark = tone === "dark";
  return (
    <section
      className={cn(
        "border-b",
        dark ? "border-line-dark bg-ink text-white" : "border-line bg-paper",
      )}
    >
      <div className="container-x grid gap-8 py-12 md:grid-cols-12 md:py-16 lg:py-20">
        <div className="md:col-span-8">
          <p className={cn("eyebrow", dark && "eyebrow-inverse")}>
            <span
              aria-hidden="true"
              className="mr-2 inline-block h-1.5 w-1.5 translate-y-[-2px] bg-orange"
            />
            {eyebrow}
          </p>
          <h1 className="mt-5 max-w-3xl text-[2.5rem] leading-[1.04] sm:text-5xl lg:text-[4rem]">
            {title}
          </h1>
          {intro && (
            <p
              className={cn(
                "mt-6 max-w-2xl text-[1.02rem] leading-7",
                dark ? "text-white/70" : "text-ink-muted",
              )}
            >
              {intro}
            </p>
          )}
        </div>
        {aside && (
          <div
            className={cn(
              "md:col-span-4 md:border-l md:pl-8",
              dark ? "md:border-white/15" : "md:border-line",
            )}
          >
            {aside}
          </div>
        )}
      </div>
    </section>
  );
}
