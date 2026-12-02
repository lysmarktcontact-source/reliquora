"use client";

import { useActionState } from "react";
import type { AuthFormState } from "./actions";

export function AuthForm({
  action,
  mode,
  next,
}: {
  action: (s: AuthFormState, f: FormData) => Promise<AuthFormState>;
  mode: "login" | "register";
  next?: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const fe = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {next && <input type="hidden" name="next" value={next} />}
      {state.error && <p role="alert" className="rounded-sm bg-danger/10 px-4 py-3 text-sm text-danger">{state.error}</p>}
      {mode === "register" && (
        <div>
          <label htmlFor="name" className="label">Name</label>
          <input id="name" name="name" autoComplete="name" required defaultValue={state.values?.name} aria-invalid={!!fe.name} aria-describedby={fe.name ? "name-err" : undefined} className="field" />
          {fe.name && <p id="name-err" className="mt-1.5 text-xs text-danger">{fe.name}</p>}
        </div>
      )}
      <div>
        <label htmlFor="email" className="label">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required defaultValue={state.values?.email} aria-invalid={!!fe.email} aria-describedby={fe.email ? "email-err" : undefined} className="field" />
        {fe.email && <p id="email-err" className="mt-1.5 text-xs text-danger">{fe.email}</p>}
      </div>
      <div>
        <label htmlFor="password" className="label">Password</label>
        <input id="password" name="password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} required minLength={mode === "register" ? 10 : undefined} aria-invalid={!!fe.password} aria-describedby={fe.password ? "pw-err" : mode === "register" ? "pw-hint" : undefined} className="field" />
        {fe.password ? <p id="pw-err" className="mt-1.5 text-xs text-danger">{fe.password}</p> : mode === "register" && <p id="pw-hint" className="mt-1.5 text-xs text-stone-500">At least 10 characters.</p>}
      </div>
      <button type="submit" disabled={pending} className="btn btn-primary w-full">
        {pending ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}
      </button>
    </form>
  );
}
