"use client";

import { useActionState } from "react";
import type { AuthFormState } from "../actions";

export function ResetForm({
  action,
  token,
}: {
  action: (s: AuthFormState, f: FormData) => Promise<AuthFormState>;
  token: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const fe = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <input type="hidden" name="token" value={token} />
      {state.error && (
        <p role="alert" className="bg-danger/10 px-4 py-3 text-sm text-danger">
          {state.error}
        </p>
      )}
      <div>
        <label htmlFor="password" className="label">
          New password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={10}
          aria-invalid={!!fe.password}
          className="field"
        />
        {fe.password ? (
          <p className="mt-1.5 text-xs text-danger">{fe.password}</p>
        ) : (
          <p className="mt-1.5 text-xs text-stone-500">At least 10 characters.</p>
        )}
      </div>
      <button type="submit" disabled={pending} className="btn btn-primary w-full">
        {pending ? "Please wait…" : "Update password"}
      </button>
    </form>
  );
}
