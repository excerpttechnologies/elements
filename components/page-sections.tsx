import Image from "next/image";
import Link from "next/link";
import { ClientsShowcase } from "@/components/clients-showcase";
import { InquiryForm } from "@/components/inquiry-form";
import { ProjectCard } from "@/components/project-card";
import { SectionHeading } from "@/components/section-heading";
import { SourceNote } from "@/components/source-note";
import {
  getPageContent,
  getPolicyCommitments,
  getServices,
  getTeam,
  getMetrics,
  getAccomplishments,
  getClients,
  getSiteSettings,
} from "@/lib/content";
import {
  getGalleryMedia,
  getPublishedProjects,
  getTestimonials,
  safeVideoEmbedUrl,
} from "@/lib/cms";
import { paragraphs } from "@/lib/format";
import { parseSectionSettings } from "@/lib/page-sections";
import { site } from "@/lib/site";

type SectionRecord = {
  id: string;
  type: string;
  label: string | null;
  settings: string;
};

function safeHref(value: string, fallback = "/contact") {
  const trimmed = value.trim();
  if (
    trimmed.startsWith("/") ||
    trimmed.startsWith("#") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("mailto:") ||
    trimmed.startsWith("tel:")
  ) {
    return trimmed;
  }
  return fallback;
}

function safeImage(value: string) {
  const trimmed = value.trim();
  return trimmed.startsWith("/") && !trimmed.startsWith("//") ? trimmed : "";
}

function imageUrlFor(
  settings: Record<string, unknown>,
  key: string,
  fallback?: { url: string; alt: string } | null,
) {
  const value = safeImage(String(settings[key] ?? ""));
  if (value) return { url: value, alt: String(settings.imageAlt ?? "") };
  return fallback ?? null;
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  if (!children) return null;
  return <p className="eyebrow">{children}</p>;
}

export async function PageSections({
  sections,
  preview = false,
}: {
  sections: SectionRecord[];
  preview?: boolean;
}) {
  const [
    content,
    services,
    metrics,
    projects,
    clients,
    team,
    hse,
    quality,
    achievements,
    testimonials,
    gallery,
    settings,
  ] = await Promise.all([
    getPageContent(),
    getServices(),
    getMetrics(),
    getPublishedProjects(),
    getClients(),
    getTeam(),
    getPolicyCommitments("HSE"),
    getPolicyCommitments("QUALITY"),
    getAccomplishments(),
    getTestimonials(),
    getGalleryMedia(48),
    getSiteSettings(),
  ]);

  const heroProject =
    projects.find((project) => project.media[0]?.media) ?? projects[0] ?? null;
  const heroFallback = heroProject?.media[0]?.media
    ? {
        url: heroProject.media[0].media.url,
        alt: heroProject.media[0].media.alt,
      }
    : null;

  return (
    <>
      {sections.map((section, index) => {
        const s = parseSectionSettings(section.type, section.settings) as Record<
          string,
          unknown
        >;
        const heading = String(s.title ?? "").trim();
        const intro = String(s.intro ?? "").trim();
        const eyebrow = String(s.eyebrow ?? "").trim();
        const inlineLink =
          String(s.buttonLabel ?? "").trim() && String(s.buttonHref ?? "").trim()
            ? {
                href: safeHref(String(s.buttonHref)),
                label: String(s.buttonLabel),
              }
            : undefined;

        switch (section.type) {
          case "HERO": {
            const image = imageUrlFor(s, "imageUrl", heroFallback);
            const align = s.align === "center" ? "center" : "left";
            const overlay = Math.min(90, Math.max(0, Number(s.overlay ?? 55)));
            const primaryLabel = String(s.primaryLabel ?? "").trim();
            const primaryHref = String(s.primaryHref ?? "").trim();
            const secondaryLabel = String(s.secondaryLabel ?? "").trim();
            const secondaryHref = String(s.secondaryHref ?? "").trim();
            const HeadingTag = index === 0 ? "h1" : "h2";

            return (
              <section
                key={section.id}
                className="relative overflow-hidden bg-ink text-white"
                aria-labelledby={`section-${section.id}`}
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-0 opacity-[0.12]"
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, rgba(255,255,255,.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,.25) 1px, transparent 1px)",
                    backgroundSize: "96px 96px",
                  }}
                />
                {image && align === "center" && (
                  <>
                    <Image
                      src={image.url}
                      alt={image.alt}
                      fill
                      priority={index === 0}
                      sizes="100vw"
                      className="object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-ink"
                      style={{ opacity: overlay / 100 }}
                    />
                  </>
                )}
                <div
                  className={
                    align === "center"
                      ? "container-x relative py-20 text-center md:py-28"
                      : "container-x relative grid gap-12 py-14 lg:grid-cols-12 lg:gap-10 lg:py-24"
                  }
                >
                  <div className={align === "center" ? "mx-auto max-w-4xl" : "lg:col-span-7"}>
                    {eyebrow && (
                      <p className="eyebrow eyebrow-inverse">
                        <span
                          aria-hidden="true"
                          className="mr-2 inline-block h-1.5 w-1.5 translate-y-[-2px] bg-amber"
                        />
                        {eyebrow}
                      </p>
                    )}
                    {heading && (
                      <HeadingTag
                        id={`section-${section.id}`}
                        className={
                          align === "center"
                            ? "mt-6 text-[2.75rem] leading-[1.02] sm:text-6xl"
                            : "mt-6 max-w-3xl text-[2.75rem] leading-[1.02] sm:text-6xl lg:text-[4.6rem]"
                        }
                      >
                        {heading}
                      </HeadingTag>
                    )}
                    {intro && (
                      <p
                        className={
                          align === "center"
                            ? "mx-auto mt-7 max-w-2xl text-[1.02rem] leading-7 text-white/75"
                            : "mt-7 max-w-xl text-[1.02rem] leading-7 text-white/70"
                        }
                      >
                        {intro}
                      </p>
                    )}
                    {(primaryLabel || secondaryLabel) && (
                      <div
                        className={
                          align === "center"
                            ? "mt-9 flex flex-wrap justify-center gap-3"
                            : "mt-9 flex flex-wrap gap-3"
                        }
                      >
                        {primaryLabel && (
                          <Link href={safeHref(primaryHref)} className="btn-primary">
                            {primaryLabel}
                          </Link>
                        )}
                        {secondaryLabel && (
                          <Link href={safeHref(secondaryHref, "/projects")} className="btn-inverse">
                            {secondaryLabel}
                          </Link>
                        )}
                      </div>
                    )}
                    {Boolean(s.showSourceNote) && align !== "center" && (
                      <div className="mt-10 max-w-xl border-t border-white/15 pt-5">
                        <p className="text-xs leading-5 text-white/55">
                          Company and project information is sourced from the{" "}
                          {site.sourceLabel.toLowerCase()}. Figures and statuses are shown as
                          stated at that date, not as current claims.
                        </p>
                      </div>
                    )}
                  </div>

                  {align !== "center" && (
                    <div className="lg:col-span-5">
                      <div className="relative ml-auto max-w-[460px]">
                        <div
                          aria-hidden="true"
                          className="absolute -left-3 -top-3 h-20 w-20 border-l border-t border-amber/70"
                        />
                        <div className="relative aspect-[4/5] overflow-hidden border border-white/20 bg-ink-soft">
                          {image ? (
                            <Image
                              src={image.url}
                              alt={image.alt}
                              fill
                              priority={index === 0}
                              sizes="(min-width: 1024px) 460px, 100vw"
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center px-8 text-center text-sm text-white/60">
                              Project photography is being catalogued.
                            </div>
                          )}
                          {String(s.imageCaption ?? "").trim() && (
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/95 via-ink/60 to-transparent p-5 pt-16">
                              <p className="text-sm font-semibold text-white">
                                {String(s.imageCaption)}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </section>
            );
          }

          case "STATISTICS": {
            const limit = Number(s.limit ?? 6);
            const items = metrics.slice(0, limit);
            const dark = s.variant === "dark";
            return (
              <section
                key={section.id}
                className={
                  dark
                    ? "bg-ink text-white"
                    : "border-b border-line bg-white"
                }
              >
                <div className="container-x py-10 md:py-12">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
                    <div>
                      <Eyebrow>{eyebrow || "The company at a glance"}</Eyebrow>
                      {heading && (
                        <h2
                          className={`mt-2 text-2xl ${dark ? "text-white" : "text-ink"}`}
                        >
                          {heading}
                        </h2>
                      )}
                    </div>
                    <p className={`text-xs ${dark ? "text-white/55" : "text-muted"}`}>
                      As stated in the {site.sourceLabel.toLowerCase()}
                    </p>
                  </div>
                  <dl
                    className={`mt-7 grid gap-px overflow-hidden border sm:grid-cols-2 lg:grid-cols-4 ${
                      dark ? "border-white/15 bg-white/15" : "border-line bg-line"
                    }`}
                  >
                    {items.length ? (
                      items.map((metric) => (
                        <div
                          key={metric.id}
                          className={dark ? "bg-ink-soft p-5 md:p-6" : "bg-paper p-5 md:p-6"}
                        >
                          <dt className={`text-sm font-semibold ${dark ? "text-white" : "text-ink"}`}>
                            {metric.label}
                          </dt>
                          <dd
                            className={`mt-3 font-display text-4xl leading-none ${
                              dark ? "text-amber" : "text-ink"
                            }`}
                          >
                            {metric.value}
                          </dd>
                          {metric.note && (
                            <p
                              className={`mt-3 text-xs leading-5 ${
                                dark ? "text-white/55" : "text-muted"
                              }`}
                            >
                              {metric.note}
                            </p>
                          )}
                        </div>
                      ))
                    ) : (
                      <div
                        className={`p-6 text-sm sm:col-span-2 lg:col-span-4 ${
                          dark ? "bg-ink-soft text-white/65" : "bg-paper text-muted"
                        }`}
                      >
                        Company figures are being reviewed and will be published here.
                      </div>
                    )}
                  </dl>
                </div>
              </section>
            );
          }

          case "SERVICES": {
            const items = services.slice(0, Number(s.limit ?? 6));
            return (
              <section key={section.id} className="container-x py-16 md:py-20">
                <SectionHeading
                  eyebrow={eyebrow || "Service lines"}
                  title={heading || "Five disciplines, kept distinct."}
                  description={intro}
                  action={{ href: "/services", label: "All services" }}
                />
                <div className="mt-10 border-t border-line">
                  {items.length ? (
                    items.map((service, serviceIndex) => (
                      <Link
                        key={service.id}
                        href={`/services/${service.slug}`}
                        className="group grid gap-3 border-b border-line py-6 transition-colors hover:bg-white md:grid-cols-12 md:items-center md:gap-6 md:px-4"
                      >
                        <span className="font-mono text-xs text-muted md:col-span-1">
                          {String(serviceIndex + 1).padStart(2, "0")}
                        </span>
                        <h3 className="text-xl text-ink md:col-span-4 group-hover:text-orange-dark">
                          {service.name}
                        </h3>
                        <p className="max-w-2xl text-sm leading-6 text-muted md:col-span-6">
                          {service.summary}
                        </p>
                        <span
                          aria-hidden="true"
                          className="hidden text-right text-lg text-line transition-all group-hover:translate-x-1 group-hover:text-orange md:col-span-1 md:block"
                        >
                          →
                        </span>
                      </Link>
                    ))
                  ) : (
                    <p className="border-b border-line py-8 text-sm text-muted">
                      Service information is being updated.
                    </p>
                  )}
                </div>
              </section>
            );
          }

          case "PROJECTS": {
            const limit = Number(s.limit ?? 6);
            const featuredOnly = Boolean(s.featuredOnly);
            const items = (featuredOnly
              ? projects.filter((project) => project.featured)
              : projects
            ).slice(0, limit);
            return (
              <section
                key={section.id}
                className="border-y border-line bg-paper-deep"
              >
                <div className="container-x py-16 md:py-20">
                  <SectionHeading
                    eyebrow={eyebrow || "Selected projects"}
                    title={heading || "Work across residential, commercial and institutional sites."}
                    description={intro}
                    action={{ href: "/projects", label: "Browse the project catalogue" }}
                  />
                  {items.length ? (
                    <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      {items.map((project) => (
                        <ProjectCard key={project.id} project={project} />
                      ))}
                    </div>
                  ) : (
                    <p className="mt-10 border border-line bg-paper p-6 text-sm text-muted">
                      No matching published projects are available yet.
                    </p>
                  )}
                  <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <SourceNote>
                      Project records and photographs are from the{" "}
                      {site.sourceLabel.toLowerCase()}. Statuses are source-dated.
                    </SourceNote>
                    <Link href="/projects" className="btn-dark shrink-0">
                      View the catalogue
                    </Link>
                  </div>
                </div>
              </section>
            );
          }

          case "ABOUT": {
            const image = imageUrlFor(s, "imageUrl");
            const body = String(s.body ?? "").trim();
            const lead = intro || content["about.intro"]?.body || "";
            const quote = String(s.quote ?? "").trim() || content["vision"]?.body || "";
            return (
              <section key={section.id} className="container-x py-16 md:py-20">
                <div className="grid gap-12 lg:grid-cols-12">
                  <div className={`lg:col-span-7 ${s.imageSide === "left" ? "lg:order-2" : ""}`}>
                    {eyebrow && <p className="eyebrow">{eyebrow}</p>}
                    <h2 className="mt-3 text-3xl leading-tight sm:text-4xl">
                      {heading || "Built around disciplined delivery."}
                    </h2>
                    <div className="prose-site mt-6">
                      {paragraphs(body || lead)
                        .slice(0, body ? 8 : 3)
                        .map((paragraph, paragraphIndex) => (
                          <p key={`${paragraph.slice(0, 30)}-${paragraphIndex}`}>{paragraph}</p>
                        ))}
                    </div>
                    {inlineLink && (
                      <Link href={inlineLink.href} className="text-link mt-7">
                        {inlineLink.label} <span aria-hidden="true">→</span>
                      </Link>
                    )}
                  </div>
                  <div className={`lg:col-span-5 ${s.imageSide === "left" ? "lg:order-1" : ""}`}>
                    {image && (
                      <div className="relative mb-4 aspect-[4/3] overflow-hidden border border-line bg-white">
                        <Image
                          src={image.url}
                          alt={image.alt}
                          fill
                          sizes="(min-width: 1024px) 400px, 100vw"
                          className="object-cover"
                        />
                      </div>
                    )}
                    <figure className="border border-line bg-white p-7 md:p-8">
                      <div aria-hidden="true" className="mb-6 h-1 w-12 bg-orange" />
                      <blockquote className="font-display text-2xl leading-snug text-ink">
                        “{quote || "Vision statement pending publication."}”
                      </blockquote>
                      <figcaption className="mt-6 text-[0.68rem] uppercase tracking-[0.16em] text-muted">
                        {String(s.quoteAttribution ?? "").trim() || "Vision"} · {site.sourceLabel}
                      </figcaption>
                    </figure>
                  </div>
                </div>
              </section>
            );
          }

          case "POLICIES": {
            const limit = Number(s.limit ?? 3);
            const dark = s.variant !== "light";
            return (
              <section
                key={section.id}
                className={dark ? "bg-ink text-white" : "border-y border-line bg-paper-deep"}
              >
                <div className="container-x py-16 md:py-20">
                  <SectionHeading
                    eyebrow={eyebrow || "HSE & quality"}
                    title={heading || "Commitments that govern the work."}
                    description={intro}
                    inverse={dark}
                  />
                  <div className="mt-10 grid gap-5 lg:grid-cols-2">
                    {[
                      { label: "Health, safety & environment", items: hse, href: "/hse", accent: "bg-amber" },
                      { label: "Quality", items: quality, href: "/quality", accent: "bg-blue" },
                    ].map((policy) => (
                      <article
                        key={policy.label}
                        className={
                          dark
                            ? "border border-white/15 bg-white/[0.04] p-6 md:p-8"
                            : "border border-line bg-white p-6 md:p-8"
                        }
                      >
                        <h3 className={`text-2xl ${dark ? "text-white" : "text-ink"}`}>
                          {policy.label}
                        </h3>
                        <ul className="mt-5 space-y-4">
                          {policy.items.slice(0, limit).map((item) => (
                            <li
                              key={item.id}
                              className={`flex gap-3 text-sm leading-6 ${
                                dark ? "text-white/70" : "text-muted"
                              }`}
                            >
                              <span
                                aria-hidden="true"
                                className={`mt-2 h-1 w-4 shrink-0 ${policy.accent}`}
                              />
                              {item.text}
                            </li>
                          ))}
                        </ul>
                        <Link
                          href={policy.href}
                          className={dark ? "btn-inverse mt-7" : "btn-outline mt-7"}
                        >
                          Read the {policy.label.toLowerCase()} policy
                        </Link>
                      </article>
                    ))}
                  </div>
                </div>
              </section>
            );
          }

          case "CLIENTS": {
            const limit = Number(s.limit ?? 30);
            return (
              <ClientsShowcase
                key={section.id}
                clients={clients.slice(0, limit)}
                eyebrow={eyebrow || undefined}
                title={heading || undefined}
                intro={intro || undefined}
                note={String(s.note ?? "").trim() || content["clients.note"]?.body}
                action={
                  s.showAction === false
                    ? undefined
                    : { href: "/clients", label: "See the full list" }
                }
              />
            );
          }

          case "CTA": {
            const dark = s.variant === "dark";
            return (
              <section
                key={section.id}
                className={
                  dark
                    ? "bg-ink text-white"
                    : "border-t border-line bg-orange-soft/60"
                }
              >
                <div className="container-x grid gap-8 py-14 md:grid-cols-12 md:items-center md:py-16">
                  <div className="md:col-span-8">
                    {eyebrow && (
                      <p className={dark ? "eyebrow eyebrow-inverse" : "eyebrow"}>{eyebrow}</p>
                    )}
                    <h2 className="mt-3 text-3xl leading-tight sm:text-4xl">
                      {heading || "Have a project with MEP scope?"}
                    </h2>
                    {intro && (
                      <p
                        className={`mt-4 max-w-2xl text-sm leading-6 ${
                          dark ? "text-white/65" : "text-ink-muted"
                        }`}
                      >
                        {intro}
                      </p>
                    )}
                  </div>
                  <div className="md:col-span-4 md:text-right">
                    <Link href={safeHref(String(s.primaryHref ?? "/contact"))} className="btn-primary">
                      {String(s.primaryLabel ?? "").trim() || "Start an enquiry"}
                    </Link>
                  </div>
                </div>
              </section>
            );
          }

          case "IMAGE_TEXT": {
            const image = imageUrlFor(s, "imageUrl", heroFallback);
            return (
              <section key={section.id} className="container-x py-16 md:py-20">
                <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
                  <div className={`lg:col-span-6 ${s.imageSide === "left" ? "lg:order-2" : ""}`}>
                    <Eyebrow>{eyebrow}</Eyebrow>
                    <h2 className="mt-3 text-3xl leading-tight sm:text-4xl">
                      {heading || "Engineering detail, considered."}
                    </h2>
                    {intro && <p className="mt-5 text-base leading-7 text-muted">{intro}</p>}
                    <div className="prose-site mt-5">
                      {paragraphs(String(s.body ?? "")).map((paragraph, paragraphIndex) => (
                        <p key={`${paragraph.slice(0, 30)}-${paragraphIndex}`}>{paragraph}</p>
                      ))}
                    </div>
                    {inlineLink && (
                      <Link href={inlineLink.href} className="text-link mt-7">
                        {inlineLink.label} <span aria-hidden="true">→</span>
                      </Link>
                    )}
                  </div>
                  <div className={`lg:col-span-6 ${s.imageSide === "left" ? "lg:order-1" : ""}`}>
                    <div className="relative aspect-[4/3] overflow-hidden border border-line bg-paper-deep">
                      {image ? (
                        <Image
                          src={image.url}
                          alt={image.alt}
                          fill
                          sizes="(min-width: 1024px) 50vw, 100vw"
                          className="object-cover"
                        />
                      ) : (
                        <div className="rule-grid flex h-full items-center justify-center p-8 text-center text-sm text-muted">
                          Add an image from the media library.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </section>
            );
          }

          case "GALLERY": {
            const items = gallery.slice(0, Number(s.limit ?? 18));
            return (
              <section key={section.id} className="border-y border-line bg-paper-deep">
                <div className="container-x py-16 md:py-20">
                  <SectionHeading
                    eyebrow={eyebrow || "Gallery"}
                    title={heading || "From the project archive."}
                    description={intro}
                  />
                  {items.length ? (
                    <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {items.map((item) => (
                        <li key={item.id}>
                          <figure className="group border border-line bg-white">
                            <div className="relative aspect-[4/3] overflow-hidden bg-paper">
                              <Image
                                src={item.url}
                                alt={item.alt}
                                fill
                                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                                className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                              />
                            </div>
                            {(item.caption || item.alt) && (
                              <figcaption className="p-4 text-xs leading-5 text-muted">
                                {item.caption || item.alt}
                              </figcaption>
                            )}
                          </figure>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-10 border border-line bg-white p-6 text-sm text-muted">
                      No gallery images are published yet.
                    </p>
                  )}
                </div>
              </section>
            );
          }

          case "TEAM": {
            const items = team.slice(0, Number(s.limit ?? 12));
            return (
              <section key={section.id} className="container-x py-16 md:py-20">
                <SectionHeading
                  eyebrow={eyebrow || "Leadership"}
                  title={heading || "Experience across the management team."}
                  description={intro}
                />
                <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {items.map((member) => (
                    <article key={member.id} className="border border-line bg-white p-6">
                      {member.portrait && (
                        <div className="relative mb-5 aspect-square overflow-hidden bg-paper-deep">
                          <Image
                            src={member.portrait.url}
                            alt={member.portrait.alt}
                            fill
                            sizes="(min-width: 1024px) 30vw, (min-width: 768px) 50vw, 100vw"
                            className="object-cover"
                          />
                        </div>
                      )}
                      <p className="eyebrow">{member.role || "Management"}</p>
                      <h3 className="mt-3 text-xl text-ink">{member.name}</h3>
                      <p className="mt-3 text-sm leading-6 text-muted">{member.bio}</p>
                    </article>
                  ))}
                  {!items.length && (
                    <p className="border border-line bg-white p-6 text-sm text-muted md:col-span-2 lg:col-span-3">
                      Team profiles are being reviewed.
                    </p>
                  )}
                </div>
              </section>
            );
          }

          case "TESTIMONIALS": {
            const items = testimonials.slice(0, Number(s.limit ?? 12));
            if (!items.length) {
              if (!preview) return null;
              return (
                <section key={section.id} className="container-x py-12">
                  <div className="border border-dashed border-line bg-white p-6 text-sm text-muted">
                    No approved and published testimonials yet. Testimonials appear here
                    only after explicit approval.
                  </div>
                </section>
              );
            }
            return (
              <section key={section.id} className="border-y border-line bg-paper-deep">
                <div className="container-x py-16 md:py-20">
                  <SectionHeading
                    eyebrow={eyebrow || "Testimonials"}
                    title={heading || "In their words."}
                    description={intro}
                  />
                  <div className="mt-10 grid gap-5 md:grid-cols-2">
                    {items.map((item) => (
                      <figure key={item.id} className="border border-line bg-white p-7">
                        <blockquote className="text-lg leading-8 text-ink">
                          “{item.quote}”
                        </blockquote>
                        <figcaption className="mt-5 border-t border-line pt-4 text-sm text-muted">
                          <span className="font-semibold text-ink">{item.author}</span>
                          {[item.role, item.company].filter(Boolean).length
                            ? ` — ${[item.role, item.company].filter(Boolean).join(", ")}`
                            : ""}
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                </div>
              </section>
            );
          }

          case "ACHIEVEMENTS": {
            const items = achievements.slice(0, Number(s.limit ?? 12));
            return (
              <section key={section.id} className="container-x py-16 md:py-20">
                <SectionHeading
                  eyebrow={eyebrow || "Accomplishments"}
                  title={heading || "Milestones and recognition."}
                  description={intro}
                />
                <ol className="mt-10 border-l border-line">
                  {items.map((item) => (
                    <li key={item.id} className="relative pb-8 pl-6 last:pb-0">
                      <span
                        aria-hidden="true"
                        className="absolute -left-[4.5px] top-1.5 h-2 w-2 bg-orange"
                      />
                      {item.year && (
                        <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted">
                          {item.year}
                        </p>
                      )}
                      <h3 className="mt-2 text-lg text-ink">{item.title}</h3>
                      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
                        {item.description}
                      </p>
                    </li>
                  ))}
                </ol>
              </section>
            );
          }

          case "FAQ": {
            const items = Array.isArray(s.items)
              ? (s.items as Array<{ question: string; answer: string }>)
              : [];
            return (
              <section key={section.id} className="container-x py-16 md:py-20">
                <SectionHeading
                  eyebrow={eyebrow || "Questions"}
                  title={heading || "Frequently asked questions."}
                  description={intro}
                />
                <div className="mt-8 divide-y divide-line border-y border-line">
                  {items.map((item, itemIndex) => (
                    <details key={`${item.question}-${itemIndex}`} className="group py-5">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold text-ink marker:hidden">
                        {item.question}
                        <span aria-hidden="true" className="text-orange transition-transform group-open:rotate-45">
                          +
                        </span>
                      </summary>
                      <p className="mt-3 max-w-3xl whitespace-pre-line text-sm leading-7 text-muted">
                        {item.answer}
                      </p>
                    </details>
                  ))}
                  {!items.length && (
                    <p className="py-6 text-sm text-muted">Questions are being prepared.</p>
                  )}
                </div>
              </section>
            );
          }

          case "CONTACT": {
            const paper = s.variant === "paper";
            return (
              <section
                key={section.id}
                className={`border-t border-line ${paper ? "bg-paper-deep" : "bg-white"}`}
              >
                <div className="container-x grid gap-10 py-16 md:grid-cols-12 md:py-20">
                  <div className="md:col-span-5">
                    <Eyebrow>{eyebrow || "Project enquiries"}</Eyebrow>
                    <h2 className="mt-3 text-3xl leading-tight sm:text-4xl">
                      {heading || "Have a project with MEP scope?"}
                    </h2>
                    <p className="mt-5 text-sm leading-7 text-muted">
                      {intro ||
                        "Share the location, project type and services you are considering. The team will respond using the details you provide."}
                    </p>
                    <dl className="mt-8 space-y-4 border-t border-line pt-6 text-sm">
                      <div>
                        <dt className="eyebrow">Location</dt>
                        <dd className="mt-1 text-ink-muted">
                          {settings["org.profileLocations"] || site.profileLocations.join(", ")}
                        </dd>
                      </div>
                      {settings["contact.responseTime"] && (
                        <div>
                          <dt className="eyebrow">Response</dt>
                          <dd className="mt-1 text-ink-muted">
                            {settings["contact.responseTime"]}
                          </dd>
                        </div>
                      )}
                    </dl>
                  </div>
                  <div className="md:col-span-7">
                    <InquiryForm />
                  </div>
                </div>
              </section>
            );
          }

          case "VIDEO": {
            const embed = safeVideoEmbedUrl(String(s.videoUrl ?? ""));
            return (
              <section key={section.id} className="container-x py-16 md:py-20">
                <SectionHeading
                  eyebrow={eyebrow || "Video"}
                  title={heading || "See the work."}
                  description={intro}
                />
                <div className="mt-8 border border-line bg-ink">
                  {embed ? (
                    <div className="relative aspect-video">
                      <iframe
                        src={embed}
                        title={heading || "EEPL video"}
                        className="absolute inset-0 h-full w-full"
                        loading="lazy"
                        allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  ) : (
                    <div className="flex aspect-video items-center justify-center p-8 text-center text-sm text-white/60">
                      Add a YouTube or Vimeo link to display the video.
                    </div>
                  )}
                  {String(s.caption ?? "").trim() && (
                    <p className="border-t border-white/10 p-4 text-xs text-white/60">
                      {String(s.caption)}
                    </p>
                  )}
                </div>
              </section>
            );
          }

          case "RICH_TEXT": {
            return (
              <section key={section.id} className="container-x py-14 md:py-20">
                <div className="max-w-3xl">
                  <Eyebrow>{eyebrow}</Eyebrow>
                  {heading && (
                    <h2 className="mt-3 text-3xl leading-tight sm:text-4xl">{heading}</h2>
                  )}
                  <div className="prose-site mt-6">
                    {paragraphs(String(s.body ?? "")).map((paragraph, paragraphIndex) => (
                      <p key={`${paragraph.slice(0, 30)}-${paragraphIndex}`}>{paragraph}</p>
                    ))}
                  </div>
                </div>
              </section>
            );
          }

          default:
            return null;
        }
      })}
    </>
  );
}
