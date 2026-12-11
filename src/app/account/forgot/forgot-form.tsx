"use client";

import { useActionState } from "react";
import type { AuthFormState } from "../actions";

export function ForgotForm({
  action,
}: {
  action: (s: AuthFormState, f: FormData) => Promise<AuthFormState>;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const fe = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {state.error && (
        <p role="alert" className="bg-danger/10 px-4 py-3 text-sm text-danger">
          {state.error}
        </p>
      )}
      {state.message && (
        <p role="status" className="bg-success/10 px-4 py-3 text-sm text-success">
          {state.message}
        </p>
      )}
      {state.devResetUrl && (
        <p className="border border-sand-300 bg-sand-100 px-4 py-3 text-xs leading-relaxed text-stone-600">
          Development only — email is not configured. Use this one-time link:{" "}
          <a href={state.devResetUrl} className="underline underline-offset-2">
            reset password
          </a>
        </p>
      )}
      <div>
        <label htmlFor="email" className="label">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={state.values?.email}
          aria-invalid={!!fe.email}
          className="field"
        />
        {fe.email && <p className="mt-1.5 text-xs text-danger">{fe.email}</p>}
      </div>
      <button type="submit" disabled={pending} className="btn btn-primary w-full">
        {pending ? "Please wait…" : "Send reset link"}
      </button>
    </form>
  );
}
