import { z } from "zod";
import {
  INQUIRY_STATUSES,
  INQUIRY_TYPES,
  PROJECT_STATUSES,
  VERIFICATION_STATUSES,
} from "@/lib/constants";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Please use ${max} characters or fewer`)
    .optional()
    .transform((value) => (value && value.length ? value : undefined));

export const inquiryInputSchema = z.object({
  name: z
    .string({ required_error: "Please enter your name" })
    .trim()
    .min(2, "Please enter your name")
    .max(100, "Please use 100 characters or fewer"),
  company: optionalText(120),
  email: z
    .string({ required_error: "Please enter your work email" })
    .trim()
    .email("Please enter a valid email address")
    .max(200, "Please use 200 characters or fewer"),
  phone: optionalText(40),
  inquiryType: z.enum(INQUIRY_TYPES, {
    errorMap: () => ({ message: "Please choose an enquiry type" }),
  }),
  projectLocation: optionalText(160),
  message: z
    .string({ required_error: "Please tell us about your enquiry" })
    .trim()
    .min(20, "Please provide at least 20 characters")
    .max(4000, "Please use 4,000 characters or fewer"),
  consent: z.boolean().refine((value) => value, {
    message: "Please acknowledge the privacy notice to continue",
  }),
  // Honeypot field. Must remain empty; legitimate clients never see it.
  website: z.string().max(0).optional(),
});

export type InquiryInput = z.infer<typeof inquiryInputSchema>;

export const projectInputSchema = z.object({
  name: z.string().trim().min(2, "Project name is required").max(160),
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required")
    .max(90)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens"),
  location: optionalText(160),
  projectType: optionalText(200),
  clientName: optionalText(160),
  status: z.enum(PROJECT_STATUSES),
  description: optionalText(5000),
  seoTitle: optionalText(70),
  seoDescription: optionalText(320),
  featured: z.boolean(),
  published: z.boolean(),
  sourceDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use a YYYY-MM-DD date")
    .optional()
    .or(z.literal("")),
  verificationStatus: z.enum(VERIFICATION_STATUSES),
  verificationNotes: optionalText(1000),
  sortOrder: z.coerce.number().int().min(0).max(9999),
  serviceIds: z.array(z.string().min(1)).max(20),
});

export type ProjectInput = z.infer<typeof projectInputSchema>;

export const serviceInputSchema = z.object({
  name: z.string().trim().min(2, "Service name is required").max(120),
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required")
    .max(90)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens"),
  summary: z.string().trim().min(10, "Add a short summary").max(400),
  body: z.string().trim().min(20, "Add the service description").max(6000),
  imageUrl: optionalText(300),
  seoTitle: optionalText(70),
  seoDescription: optionalText(320),
  featured: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(9999),
  published: z.boolean(),
});

export type ServiceInput = z.infer<typeof serviceInputSchema>;

export const mediaMetaSchema = z.object({
  alt: z
    .string()
    .trim()
    .min(3, "Describe the image for screen-reader users")
    .max(300, "Please use 300 characters or fewer"),
  projectId: optionalText(60),
  caption: optionalText(240),
  folder: optionalText(60),
});

export const inquiryStatusSchema = z.object({
  status: z.enum(INQUIRY_STATUSES),
  internalNotes: optionalText(4000),
});

export function fieldErrors(error: z.ZodError) {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!errors[key]) errors[key] = issue.message;
  }
  return errors;
}

export function firstError(error: z.ZodError) {
  return error.issues[0]?.message ?? "Please check the form and try again.";
}
