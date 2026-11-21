import type { Prisma } from "@prisma/client";
import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";

type ClientWithLogo = Prisma.ClientGetPayload<{ include: { logo: true } }>;

export function ClientsShowcase({
  clients,
  headingLevel = "h2",
  action,
  note,
  eyebrow = "Our clients & associations",
  title,
  intro = "Names from the company profile. Inclusion does not imply endorsement, a current contract or a testimonial.",
}: {
  clients: ClientWithLogo[];
  headingLevel?: "h1" | "h2";
  action?: { href: string; label: string };
  note?: string | null;
  eyebrow?: string;
  title?: string;
  intro?: string;
}) {
  const Heading = headingLevel;
  const CardHeading = headingLevel === "h1" ? "h2" : "h3";
  const count = String(clients.length).padStart(2, "0");
  const titleWords = title?.trim().split(/\s+/).filter(Boolean) ?? [];
  const lastTitleWord = titleWords.at(-1);

  return (
    <section
      aria-labelledby="clients-heading"
      className="relative overflow-hidden bg-[#081426] text-white"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(135deg, #081426 0%, #101F36 52%, #171D27 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(circle at 16% 18%, rgba(242,140,40,0.14), transparent 34%), radial-gradient(circle at 88% 82%, rgba(35,155,112,0.11), transparent 30%)",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(220,228,238,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(220,228,238,0.055) 1px, transparent 1px)",
          backgroundSize: "76px 76px",
          maskImage: "linear-gradient(to bottom, black, transparent 92%)",
          WebkitMaskImage: "linear-gradient(to bottom, black, transparent 92%)",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F28C28]/70 to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute -right-24 top-16 h-72 w-72 rounded-full bg-[#F28C28]/10 blur-[110px]"
      />

      <div className="container-x relative py-20 md:py-24 lg:py-28">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="flex items-center gap-3 font-mono text-[0.68rem] uppercase tracking-[0.22em] text-[#F5BD45]">
              <span aria-hidden="true" className="h-px w-8 bg-[#F28C28]" />
              {eyebrow}
            </p>
            <Heading
              id="clients-heading"
              className="mt-6 max-w-4xl font-display text-[2.6rem] leading-[1.03] tracking-[-0.02em] text-white sm:text-5xl lg:text-[4.25rem]"
            >
              {title ? (
                <>
                  {titleWords.slice(0, -1).join(" ")}{" "}
                  <span className="text-[#F28C28]">{lastTitleWord}</span>
                </>
              ) : (
                <>
                  Trusted Relationships.{" "}
                  <span className="block">
                    Stronger <span className="text-[#F28C28]">Engineering</span>.
                  </span>
                </>
              )}
            </Heading>
            <p className="mt-6 max-w-2xl text-sm leading-7 text-[#A7B0BE] sm:text-base">
              {intro}
            </p>
          </div>

          <div className="lg:col-span-4 lg:justify-self-end">
            <div className="border-l border-white/15 pl-5">
              <p className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-[#A7B0BE]">
                Profile listing
              </p>
              <p className="mt-2 font-display text-5xl leading-none text-white">{count}</p>
              <p className="mt-2 text-xs leading-5 text-[#A7B0BE]">
                names as at 6 November 2026
              </p>
            </div>
          </div>
        </div>

        {clients.length ? (
          <ul className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {clients.map((client, index) => (
              <li key={client.id}>
                <article className="group relative flex min-h-[196px] flex-col justify-between overflow-hidden border border-white/[0.09] bg-white/[0.035] p-5 backdrop-blur-sm transition-[transform,background-color,border-color,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:border-[#F28C28]/60 hover:bg-white/[0.065] hover:shadow-[0_28px_60px_-34px_rgba(242,140,40,0.55)] motion-reduce:hover:translate-y-0 md:p-6">
                  <div
                    aria-hidden="true"
                    className="absolute -right-14 -top-14 h-32 w-32 rounded-full bg-[#F28C28]/0 blur-2xl transition-colors duration-500 group-hover:bg-[#F28C28]/20"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F28C28]/70 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  />

                  <div className="relative flex items-start justify-between gap-4">
                    <span className="font-mono text-[0.62rem] tracking-[0.22em] text-white/55">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span
                      aria-hidden="true"
                      className="mt-1 h-1.5 w-1.5 bg-[#F28C28]/45 transition-colors duration-300 group-hover:bg-[#F28C28]"
                    />
                  </div>

                  <div className="relative mt-8 flex flex-1 items-center">
                    {client.logo ? (
                      <div className="inline-flex max-w-full items-center border border-white/10 bg-[#F4F6F8] px-4 py-3">
                        <Image
                          src={client.logo.url}
                          alt={client.logo.alt}
                          width={client.logo.width ?? 180}
                          height={client.logo.height ?? 80}
                          className="h-9 w-auto max-w-[180px] object-contain"
                        />
                      </div>
                    ) : (
                      <CardHeading className="text-balance font-display text-[1.35rem] leading-snug text-white/90 transition-colors duration-300 group-hover:text-white">
                        {client.name}
                      </CardHeading>
                    )}
                  </div>

                  <div className="relative mt-7 flex items-center justify-between gap-4 border-t border-white/10 pt-4">
                    <span className="font-mono text-[0.56rem] uppercase tracking-[0.2em] text-white/55">
                      Client / consultant
                    </span>
                    <span
                      aria-hidden="true"
                      className="h-px w-7 bg-white/20 transition-all duration-300 group-hover:w-12 group-hover:bg-[#F28C28]"
                    />
                  </div>
                </article>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-12 border border-white/10 bg-white/[0.035] p-6 text-sm text-[#A7B0BE]">
            Client names are being reviewed and are not currently published.
          </p>
        )}

        <div className="mt-10 flex flex-col gap-6 border-t border-white/15 pt-6 md:flex-row md:items-center md:justify-between">
          <p className="max-w-3xl text-xs leading-5 text-[#A7B0BE]">
            {note ??
              `Names are reproduced from the ${site.sourceLabel.toLowerCase()}. Inclusion does not imply endorsement, a current contract or a testimonial.`}
          </p>

          {action && (
            <Link
              href={action.href}
              className="group inline-flex shrink-0 items-center gap-3 text-sm font-semibold text-[#F5BD45] transition-colors hover:text-white"
            >
              <span className="border-b border-[#F28C28]/50 pb-1">{action.label}</span>
              <span
                aria-hidden="true"
                className="grid h-9 w-9 place-items-center border border-[#F28C28]/50 text-[#F28C28] transition-colors duration-300 group-hover:bg-[#F28C28] group-hover:text-[#081426]"
              >
                →
              </span>
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
