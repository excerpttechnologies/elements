"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";

export function LoginForm({
  callbackUrl,
  credentialsInUrl = false,
}: {
  callbackUrl: string;
  credentialsInUrl?: boolean;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setError(null);
    setSubmitting(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
        callbackUrl,
      });

      if (!result || result.error) {
        setError(
          "Those credentials were not accepted. Check your email and password, or wait a few minutes if there have been repeated attempts.",
        );
        setSubmitting(false);
        return;
      }

      window.location.assign(result.url || callbackUrl || "/admin");
    } catch {
      setError("Sign-in could not be completed. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-5">
      {credentialsInUrl && (
        <div role="alert" className="border border-[#a5261b]/30 bg-[#fbeae8] p-3 text-sm text-[#7a1c14]">
          Credentials in the URL are not used to sign in. The URL has been cleared; enter
          your email and password in the fields below.
        </div>
      )}
      {error && (
        <div role="alert" className="border border-[#a5261b]/30 bg-[#fbeae8] p-3 text-sm text-[#7a1c14]">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="login-email" className="field-label">
          Email
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          required
          autoComplete="username"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="field"
        />
      </div>

      <div>
        <label htmlFor="login-password" className="field-label">
          Password
        </label>
        <input
          id="login-password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="field"
        />
      </div>

      <button type="submit" className="btn-primary w-full" disabled={submitting}>
        {submitting ? "Signing in…" : "Sign in"}
      </button>

      <p className="text-xs leading-5 text-muted">
        This area is for authorised EEPL staff. There is no public registration. Accounts
        are created by the site administrator using the documented bootstrap command.
      </p>
    </form>
  );
}
