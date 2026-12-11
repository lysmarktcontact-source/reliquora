"use client";

import { useState, useTransition } from "react";
import { subscribeNewsletter } from "@/app/actions/newsletter";

export function NewsletterForm() {
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="mx-auto flex max-w-md flex-col gap-3 sm:flex-row"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        setMessage(null);
        setError(null);
        startTransition(async () => {
          const res = await subscribeNewsletter(fd);
          if (res.ok) {
            setMessage(res.message);
            e.currentTarget.reset();
          } else {
            setError(res.message);
          }
        });
      }}
    >
      <label className="sr-only" htmlFor="newsletter-email">
        Email
      </label>
      <input
        id="newsletter-email"
        name="email"
        type="email"
        required
        autoComplete="email"
        placeholder="you@example.com"
        className="field flex-1"
      />
      <button type="submit" className="btn btn-primary shrink-0" disabled={pending}>
        {pending ? "Saving…" : "Subscribe"}
      </button>
      {message && (
        <p className="basis-full text-sm text-success" role="status">
          {message}
        </p>
      )}
      {error && (
        <p className="basis-full text-sm text-danger" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
