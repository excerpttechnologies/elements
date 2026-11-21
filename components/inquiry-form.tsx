"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { INQUIRY_TYPES } from "@/lib/constants";

type FormState = {
  status: "idle" | "submitting" | "success" | "error";
  message?: string;
  errors?: Record<string, string>;
  reference?: string;
};

export function InquiryForm() {
  const [state, setState] = useState<FormState>({ status: "idle" });
  const alertRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state.status === "submitting") return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: String(data.get("name") ?? ""),
      company: String(data.get("company") ?? ""),
      email: String(data.get("email") ?? ""),
      phone: String(data.get("phone") ?? ""),
      inquiryType: String(data.get("inquiryType") ?? ""),
      projectLocation: String(data.get("projectLocation") ?? ""),
      message: String(data.get("message") ?? ""),
      consent: data.get("consent") === "on",
      website: String(data.get("website") ?? ""),
    };

    setState({ status: "submitting" });

    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json().catch(() => null)) as
        | { ok: true; reference: string }
        | { ok: false; message: string; errors?: Record<string, string> }
        | null;

      if (!response.ok || !result || result.ok === false) {
        setState({
          status: "error",
          message:
            result && result.ok === false
              ? result.message
              : "Your enquiry could not be sent. Please try again.",
          errors: result && result.ok === false ? result.errors : undefined,
        });
        requestAnimationFrame(() => alertRef.current?.focus());
        return;
      }

      setState({ status: "success", reference: result.reference });
      form.reset();
    } catch {
      setState({
        status: "error",
        message:
          "We could not reach the server. Check your connection and try again, or come back shortly.",
      });
      requestAnimationFrame(() => alertRef.current?.focus());
    }
  }

  if (state.status === "success") {
    return (
      <div
        className="border border-green/30 bg-green-soft p-7"
        role="status"
        aria-live="polite"
      >
        <p className="eyebrow text-[#31592d]">Enquiry recorded</p>
        <h2 className="mt-3 text-2xl text-ink">Thank you — your enquiry has been saved.</h2>
        <p className="mt-3 max-w-xl text-sm leading-6 text-ink-muted">
          The EEPL team will review your message and respond using the details you
          provided. Please do not send confidential documents through this form.
        </p>
        {state.reference && (
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.12em] text-[#31592d]">
            Reference: {state.reference}
          </p>
        )}
        <button
          type="button"
          className="btn-dark mt-6"
          onClick={() => setState({ status: "idle" })}
        >
          Send another enquiry
        </button>
      </div>
    );
  }

  const errors = state.errors ?? {};
  const submitting = state.status === "submitting";

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate={false}
      aria-busy={submitting}
      className="border border-line bg-white p-6 md:p-8"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
        <h2 className="text-2xl">Project enquiry</h2>
        <p className="text-xs text-muted">Fields marked * are required.</p>
      </div>

      {state.status === "error" && (
        <div
          ref={alertRef}
          tabIndex={-1}
          role="alert"
          className="mt-5 border border-[#a5261b]/30 bg-[#fbeae8] p-4 text-sm text-[#7a1c14]"
        >
          <p className="font-semibold">Your enquiry was not sent.</p>
          <p className="mt-1">{state.message}</p>
          {errors.form && <p className="mt-1">{errors.form}</p>}
        </div>
      )}

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="inquiry-name" className="field-label">
            Name <span aria-hidden="true">*</span>
          </label>
          <input
            id="inquiry-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            maxLength={100}
            className="field"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "error-name" : undefined}
          />
          {errors.name && (
            <p id="error-name" className="field-error">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="inquiry-company" className="field-label">
            Company <span className="font-normal text-muted">(optional)</span>
          </label>
          <input
            id="inquiry-company"
            name="company"
            type="text"
            autoComplete="organization"
            maxLength={120}
            className="field"
          />
        </div>

        <div>
          <label htmlFor="inquiry-email" className="field-label">
            Work email <span aria-hidden="true">*</span>
          </label>
          <input
            id="inquiry-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            maxLength={200}
            className="field"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "error-email" : undefined}
          />
          {errors.email && (
            <p id="error-email" className="field-error">
              {errors.email}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="inquiry-phone" className="field-label">
            Phone <span className="font-normal text-muted">(optional)</span>
          </label>
          <input
            id="inquiry-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            maxLength={40}
            className="field"
          />
        </div>

        <div>
          <label htmlFor="inquiry-type" className="field-label">
            Enquiry type <span aria-hidden="true">*</span>
          </label>
          <select
            id="inquiry-type"
            name="inquiryType"
            required
            defaultValue="Project enquiry"
            className="field"
            aria-invalid={Boolean(errors.inquiryType)}
          >
            {INQUIRY_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          {errors.inquiryType && (
            <p className="field-error">{errors.inquiryType}</p>
          )}
        </div>

        <div>
          <label htmlFor="inquiry-location" className="field-label">
            Project / location{" "}
            <span className="font-normal text-muted">(optional)</span>
          </label>
          <input
            id="inquiry-location"
            name="projectLocation"
            type="text"
            maxLength={160}
            placeholder="e.g. residential project, Pune"
            className="field"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="inquiry-message" className="field-label">
            Message <span aria-hidden="true">*</span>
          </label>
          <textarea
            id="inquiry-message"
            name="message"
            required
            rows={6}
            minLength={20}
            maxLength={4000}
            className="field min-h-36 resize-y"
            placeholder="Describe the project type, scope and services you are considering."
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? "error-message" : "hint-message"}
          />
          {errors.message ? (
            <p id="error-message" className="field-error">
              {errors.message}
            </p>
          ) : (
            <span id="hint-message" className="field-hint">
              Please provide at least 20 characters. Do not include confidential documents.
            </span>
          )}
        </div>
      </div>

      <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor="inquiry-website">Leave this field empty</label>
        <input id="inquiry-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="mt-6 border-t border-line pt-5">
        <label htmlFor="inquiry-consent" className="flex items-start gap-3 text-sm">
          <input
            id="inquiry-consent"
            name="consent"
            type="checkbox"
            required
            className="mt-0.5 h-4 w-4 shrink-0 accent-[#d97424]"
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={errors.consent ? "error-consent" : undefined}
          />
          <span className="text-ink-muted">
            I have read the{" "}
            <Link href="/privacy" className="font-semibold underline underline-offset-2">
              privacy notice
            </Link>{" "}
            and agree that EEPL may use these details to respond to my enquiry.
            <span aria-hidden="true"> *</span>
          </span>
        </label>
        {errors.consent && (
          <p id="error-consent" className="field-error ml-7">
            {errors.consent}
          </p>
        )}
      </div>

      <button type="submit" className="btn-primary mt-6 w-full sm:w-auto" disabled={submitting}>
        {submitting ? "Sending…" : "Send enquiry"}
      </button>
      <p className="mt-3 text-xs leading-5 text-muted">
        If email notification is unavailable, your enquiry is still stored for the EEPL
        team to review.
      </p>
    </form>
  );
}
