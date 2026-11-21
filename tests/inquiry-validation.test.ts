import { describe, expect, it } from "vitest";
import { inquiryInputSchema } from "@/lib/validation";

const valid = {
  name: "Asha Rao",
  company: "",
  email: "asha@example.com",
  phone: "",
  inquiryType: "Project enquiry",
  projectLocation: "Pune",
  message:
    "We are planning a residential development and would like to discuss plumbing and fire protection scope.",
  consent: true,
};

describe("inquiryInputSchema", () => {
  it("accepts a valid enquiry and converts blank optional fields", () => {
    const parsed = inquiryInputSchema.safeParse(valid);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.company).toBeUndefined();
      expect(parsed.data.phone).toBeUndefined();
      expect(parsed.data.consent).toBe(true);
    }
  });

  it("rejects an invalid email and short message", () => {
    const parsed = inquiryInputSchema.safeParse({
      ...valid,
      email: "not-an-email",
      message: "Too short",
    });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      const fields = parsed.error.issues.map((issue) => issue.path[0]);
      expect(fields).toContain("email");
      expect(fields).toContain("message");
    }
  });

  it("requires privacy consent", () => {
    const parsed = inquiryInputSchema.safeParse({ ...valid, consent: false });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(parsed.error.issues[0]?.path).toEqual(["consent"]);
    }
  });

  it("rejects an unknown enquiry type", () => {
    const parsed = inquiryInputSchema.safeParse({
      ...valid,
      inquiryType: "Sales lead",
    });
    expect(parsed.success).toBe(false);
  });

  it("flags a filled honeypot", () => {
    const parsed = inquiryInputSchema.safeParse({ ...valid, website: "spam" });
    expect(parsed.success).toBe(false);
  });
});
