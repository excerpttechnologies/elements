import { z } from "zod";

const text = z.string().trim().max(5000).default("");
const short = z.string().trim().max(300).default("");
const href = z.string().trim().max(500).default("");
const count = (max = 24) =>
  z.coerce.number().int().min(0).max(max).catch(6).default(6);

const base = z.object({
  eyebrow: short,
  title: short,
  intro: text,
});

export const sectionSchemas = {
  HERO: base.extend({
    imageUrl: href,
    imageAlt: short,
    imageCaption: short,
    primaryLabel: short,
    primaryHref: href,
    secondaryLabel: short,
    secondaryHref: href,
    align: z.enum(["left", "center"]).default("left"),
    overlay: z.coerce.number().int().min(0).max(90).catch(55).default(55),
    showSourceNote: z.boolean().default(true),
  }),
  STATISTICS: base.extend({
    limit: count(12),
    variant: z.enum(["light", "dark"]).default("light"),
  }),
  SERVICES: base.extend({
    limit: count(12),
  }),
  PROJECTS: base.extend({
    limit: count(12),
    featuredOnly: z.boolean().default(true),
  }),
  ABOUT: base.extend({
    body: text,
    imageUrl: href,
    imageAlt: short,
    imageSide: z.enum(["right", "left"]).default("right"),
    quote: text,
    quoteAttribution: short,
    buttonLabel: short,
    buttonHref: href,
  }),
  POLICIES: base.extend({
    limit: count(8),
    variant: z.enum(["dark", "light"]).default("dark"),
  }),
  CLIENTS: base.extend({
    note: text,
    limit: count(30),
    showAction: z.boolean().default(true),
  }),
  CTA: base.extend({
    primaryLabel: short,
    primaryHref: href,
    variant: z.enum(["orange", "dark"]).default("orange"),
  }),
  IMAGE_TEXT: base.extend({
    body: text,
    imageUrl: href,
    imageAlt: short,
    imageSide: z.enum(["right", "left"]).default("right"),
    buttonLabel: short,
    buttonHref: href,
  }),
  GALLERY: base.extend({
    limit: count(18),
  }),
  TEAM: base.extend({
    limit: count(12),
  }),
  TESTIMONIALS: base.extend({
    limit: count(12),
  }),
  ACHIEVEMENTS: base.extend({
    limit: count(12),
  }),
  FAQ: base.extend({
    items: z
      .array(
        z.object({
          question: z.string().trim().min(1).max(300),
          answer: z.string().trim().min(1).max(3000),
        }),
      )
      .max(30)
      .default([]),
  }),
  CONTACT: base.extend({
    variant: z.enum(["light", "paper"]).default("light"),
  }),
  VIDEO: base.extend({
    videoUrl: href,
    posterUrl: href,
    caption: short,
  }),
  RICH_TEXT: base.extend({
    body: text,
  }),
} as const;

export type SectionType = keyof typeof sectionSchemas;
export type SectionSettings = z.infer<typeof sectionSchemas[SectionType]> &
  Record<string, unknown>;

export const SECTION_TYPES = Object.keys(sectionSchemas) as SectionType[];

export function isSectionType(value: string): value is SectionType {
  return value in sectionSchemas;
}

export function parseSectionSettings(
  type: string,
  value: string | null | undefined,
): SectionSettings {
  if (!isSectionType(type)) return {} as SectionSettings;
  let raw: unknown = {};
  if (value) {
    try {
      raw = JSON.parse(value);
    } catch {
      raw = {};
    }
  }
  const parsed = sectionSchemas[type].safeParse(raw);
  return (parsed.success
    ? parsed.data
    : sectionSchemas[type].parse({})) as unknown as SectionSettings;
}

export type SectionField = {
  name: string;
  label: string;
  type:
    | "text"
    | "textarea"
    | "number"
    | "checkbox"
    | "select"
    | "media"
    | "faq";
  options?: Array<{ value: string; label: string }>;
  help?: string;
  full?: boolean;
};

export const SECTION_DEFINITIONS: Record<
  SectionType,
  {
    label: string;
    description: string;
    fields: SectionField[];
  }
> = {
  HERO: {
    label: "Hero",
    description: "Dark introductory banner with optional project image and calls to action.",
    fields: [
      { name: "eyebrow", label: "Eyebrow", type: "text" },
      { name: "title", label: "Heading", type: "text", full: true },
      { name: "intro", label: "Introduction", type: "textarea", full: true },
      { name: "imageUrl", label: "Background image", type: "media" },
      { name: "imageAlt", label: "Image alternative text", type: "text" },
      { name: "imageCaption", label: "Image caption", type: "text" },
      { name: "align", label: "Alignment", type: "select", options: [
        { value: "left", label: "Left" },
        { value: "center", label: "Centred" },
      ] },
      { name: "overlay", label: "Image overlay (%)", type: "number" },
      { name: "primaryLabel", label: "Primary button label", type: "text" },
      { name: "primaryHref", label: "Primary button link", type: "text" },
      { name: "secondaryLabel", label: "Secondary button label", type: "text" },
      { name: "secondaryHref", label: "Secondary button link", type: "text" },
      { name: "showSourceNote", label: "Show source note", type: "checkbox" },
    ],
  },
  STATISTICS: {
    label: "Statistics",
    description: "Published company metrics such as experience, staff and workmen.",
    fields: [
      { name: "eyebrow", label: "Eyebrow", type: "text" },
      { name: "title", label: "Heading", type: "text" },
      { name: "intro", label: "Introduction", type: "textarea", full: true },
      { name: "limit", label: "Maximum metrics", type: "number" },
      { name: "variant", label: "Background", type: "select", options: [
        { value: "light", label: "Light" },
        { value: "dark", label: "Dark" },
      ] },
    ],
  },
  SERVICES: {
    label: "Services grid",
    description: "Published service lines with links to service detail pages.",
    fields: [
      { name: "eyebrow", label: "Eyebrow", type: "text" },
      { name: "title", label: "Heading", type: "text" },
      { name: "intro", label: "Introduction", type: "textarea", full: true },
      { name: "limit", label: "Maximum services", type: "number" },
    ],
  },
  PROJECTS: {
    label: "Project gallery",
    description: "Selected or featured projects from the project catalogue.",
    fields: [
      { name: "eyebrow", label: "Eyebrow", type: "text" },
      { name: "title", label: "Heading", type: "text" },
      { name: "intro", label: "Introduction", type: "textarea", full: true },
      { name: "limit", label: "Maximum projects", type: "number" },
      { name: "featuredOnly", label: "Featured projects only", type: "checkbox" },
    ],
  },
  ABOUT: {
    label: "About / image + text",
    description: "Editorial introduction with optional image, quote and link.",
    fields: [
      { name: "eyebrow", label: "Eyebrow", type: "text" },
      { name: "title", label: "Heading", type: "text" },
      { name: "intro", label: "Lead paragraph", type: "textarea", full: true },
      { name: "body", label: "Body copy", type: "textarea", full: true },
      { name: "imageUrl", label: "Image", type: "media" },
      { name: "imageAlt", label: "Image alternative text", type: "text" },
      { name: "imageSide", label: "Image position", type: "select", options: [
        { value: "right", label: "Right" },
        { value: "left", label: "Left" },
      ] },
      { name: "quote", label: "Pull quote", type: "textarea", full: true },
      { name: "quoteAttribution", label: "Quote attribution", type: "text" },
      { name: "buttonLabel", label: "Link label", type: "text" },
      { name: "buttonHref", label: "Link destination", type: "text" },
    ],
  },
  POLICIES: {
    label: "HSE & quality",
    description: "Published policy commitments for health, safety and quality.",
    fields: [
      { name: "eyebrow", label: "Eyebrow", type: "text" },
      { name: "title", label: "Heading", type: "text" },
      { name: "intro", label: "Introduction", type: "textarea", full: true },
      { name: "limit", label: "Commitments per policy", type: "number" },
      { name: "variant", label: "Background", type: "select", options: [
        { value: "dark", label: "Dark" },
        { value: "light", label: "Light" },
      ] },
    ],
  },
  CLIENTS: {
    label: "Client showcase",
    description: "Published client names. Logos appear only when uploaded.",
    fields: [
      { name: "eyebrow", label: "Eyebrow", type: "text" },
      { name: "title", label: "Heading", type: "text" },
      { name: "intro", label: "Introduction", type: "textarea", full: true },
      { name: "note", label: "Disclaimer note", type: "textarea", full: true },
      { name: "limit", label: "Maximum clients", type: "number" },
      { name: "showAction", label: "Show link to all clients", type: "checkbox" },
    ],
  },
  CTA: {
    label: "Call to action",
    description: "Compact banner with a single action.",
    fields: [
      { name: "eyebrow", label: "Eyebrow", type: "text" },
      { name: "title", label: "Heading", type: "text" },
      { name: "intro", label: "Supporting text", type: "textarea", full: true },
      { name: "primaryLabel", label: "Button label", type: "text" },
      { name: "primaryHref", label: "Button destination", type: "text" },
      { name: "variant", label: "Style", type: "select", options: [
        { value: "orange", label: "Orange" },
        { value: "dark", label: "Dark" },
      ] },
    ],
  },
  IMAGE_TEXT: {
    label: "Image + text split",
    description: "Two-column editorial block with image and rich paragraphs.",
    fields: [
      { name: "eyebrow", label: "Eyebrow", type: "text" },
      { name: "title", label: "Heading", type: "text" },
      { name: "intro", label: "Introduction", type: "textarea", full: true },
      { name: "body", label: "Body copy", type: "textarea", full: true },
      { name: "imageUrl", label: "Image", type: "media" },
      { name: "imageAlt", label: "Image alternative text", type: "text" },
      { name: "imageSide", label: "Image position", type: "select", options: [
        { value: "right", label: "Right" },
        { value: "left", label: "Left" },
      ] },
      { name: "buttonLabel", label: "Link label", type: "text" },
      { name: "buttonHref", label: "Link destination", type: "text" },
    ],
  },
  GALLERY: {
    label: "Image gallery",
    description: "Grid of published media assets with captions and alt text.",
    fields: [
      { name: "eyebrow", label: "Eyebrow", type: "text" },
      { name: "title", label: "Heading", type: "text" },
      { name: "intro", label: "Introduction", type: "textarea", full: true },
      { name: "limit", label: "Maximum images", type: "number" },
    ],
  },
  TEAM: {
    label: "Team",
    description: "Published team members and portraits.",
    fields: [
      { name: "eyebrow", label: "Eyebrow", type: "text" },
      { name: "title", label: "Heading", type: "text" },
      { name: "intro", label: "Introduction", type: "textarea", full: true },
      { name: "limit", label: "Maximum members", type: "number" },
    ],
  },
  TESTIMONIALS: {
    label: "Testimonials",
    description: "Only testimonials marked approved and published are displayed.",
    fields: [
      { name: "eyebrow", label: "Eyebrow", type: "text" },
      { name: "title", label: "Heading", type: "text" },
      { name: "intro", label: "Introduction", type: "textarea", full: true },
      { name: "limit", label: "Maximum testimonials", type: "number" },
    ],
  },
  ACHIEVEMENTS: {
    label: "Achievement timeline",
    description: "Published recognitions and milestones from the company profile.",
    fields: [
      { name: "eyebrow", label: "Eyebrow", type: "text" },
      { name: "title", label: "Heading", type: "text" },
      { name: "intro", label: "Introduction", type: "textarea", full: true },
      { name: "limit", label: "Maximum achievements", type: "number" },
    ],
  },
  FAQ: {
    label: "FAQ",
    description: "Accessible expandable questions and answers.",
    fields: [
      { name: "eyebrow", label: "Eyebrow", type: "text" },
      { name: "title", label: "Heading", type: "text" },
      { name: "intro", label: "Introduction", type: "textarea", full: true },
      {
        name: "items",
        label: "Questions and answers",
        type: "faq",
        full: true,
        help: "Write one pair per block as: Question | Answer",
      },
    ],
  },
  CONTACT: {
    label: "Contact form",
    description: "Secure enquiry form with validation and rate limiting.",
    fields: [
      { name: "eyebrow", label: "Eyebrow", type: "text" },
      { name: "title", label: "Heading", type: "text" },
      { name: "intro", label: "Introduction", type: "textarea", full: true },
      { name: "variant", label: "Background", type: "select", options: [
        { value: "light", label: "White" },
        { value: "paper", label: "Warm paper" },
      ] },
    ],
  },
  VIDEO: {
    label: "Video",
    description: "Accessible embedded video with a caption.",
    fields: [
      { name: "eyebrow", label: "Eyebrow", type: "text" },
      { name: "title", label: "Heading", type: "text" },
      { name: "intro", label: "Introduction", type: "textarea", full: true },
      { name: "videoUrl", label: "Video URL", type: "text", full: true },
      { name: "posterUrl", label: "Poster image", type: "media" },
      { name: "caption", label: "Caption", type: "text" },
    ],
  },
  RICH_TEXT: {
    label: "Rich text",
    description: "Paragraph-based editorial content; no raw HTML or scripts.",
    fields: [
      { name: "eyebrow", label: "Eyebrow", type: "text" },
      { name: "title", label: "Heading", type: "text" },
      { name: "body", label: "Body copy", type: "textarea", full: true },
    ],
  },
};
