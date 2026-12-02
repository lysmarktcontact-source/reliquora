"use client";

import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import { submitContact, type ContactState } from "./actions";

export function ContactForm({ defaultTopic }: { defaultTopic?: string }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(submitContact, {});
  const fe = state.fieldErrors ?? {};

  if (state.ok) {
    return (
      <div role="status" className="rounded-sm bg-sand-100 p-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-success" aria-hidden="true" />
        <p className="mt-4 font-display text-2xl">Message sent</p>
        <p className="mt-2 text-sm text-stone-600">Thank you — we&apos;ll get back to you by email.</p>
      </div>
    );
  }

  const err = (k: keyof NonNullable<ContactState["fieldErrors"]>) =>
    fe[k] ? <p id={`${k}-err`} className="mt-1.5 text-xs text-danger">{fe[k]}</p> : null;

  return (
    <form action={action} className="space-y-5" noValidate>
      {state.error && <p role="alert" className="rounded-sm bg-danger/10 px-4 py-3 text-sm text-danger">{state.error}</p>}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="company">Company</label>
        <input id="company" name="company" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="label">Name</label>
          <input id="name" name="name" autoComplete="name" required className="field" aria-invalid={!!fe.name} aria-describedby={fe.name ? "name-err" : undefined} />
          {err("name")}
        </div>
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required className="field" aria-invalid={!!fe.email} aria-describedby={fe.email ? "email-err" : undefined} />
          {err("email")}
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="topic" className="label">Topic</label>
          <select id="topic" name="topic" defaultValue={defaultTopic ?? "order"} className="field" aria-invalid={!!fe.topic}>
            <option value="order">An order</option>
            <option value="product">A product</option>
            <option value="returns">Returns &amp; refunds</option>
            <option value="wholesale">Wholesale &amp; press</option>
            <option value="other">Something else</option>
          </select>
          {err("topic")}
        </div>
        <div>
          <label htmlFor="orderReference" className="label">Order number <span className="font-normal text-stone-500">(optional)</span></label>
          <input id="orderReference" name="orderReference" placeholder="HV-XXXXXX" maxLength={32} className="field" />
        </div>
      </div>
      <div>
        <label htmlFor="message" className="label">Message</label>
        <textarea id="message" name="message" rows={6} required maxLength={5000} className="field" aria-invalid={!!fe.message} aria-describedby={fe.message ? "message-err" : undefined} />
        {err("message")}
      </div>
      <button type="submit" disabled={pending} className="btn btn-primary">{pending ? "Sending…" : "Send message"}</button>
      <p className="text-xs text-stone-500">We use your details only to answer your message. See our <a href="/privacy" className="underline">Privacy Policy</a>.</p>
    </form>
  );
}
