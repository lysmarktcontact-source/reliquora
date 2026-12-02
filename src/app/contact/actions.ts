"use server";

import { z } from "zod";
import { siteConfig } from "@/config/site";
import { getDb, schema } from "@/lib/db";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export interface ContactState {
  ok?: boolean;
  error?: string;
  fieldErrors?: Partial<Record<"name" | "email" | "topic" | "message", string>>;
}

const topics = ["order", "product", "returns", "wholesale", "other"] as const;

const contactSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(120),
  email: z.string().trim().toLowerCase().email("Enter a valid email address.").max(320),
  topic: z.enum(topics, { message: "Choose a topic." }),
  orderReference: z.string().trim().max(32).optional(),
  message: z.string().trim().min(10, "Please write at least a few words.").max(5000),
});

async function sendEmail(data: z.infer<typeof contactSchema>): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!key || !to || !from) return false;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: data.email,
      subject: `[${siteConfig.name}] ${data.topic}${data.orderReference ? ` · ${data.orderReference}` : ""} — ${data.name}`,
      text: `From: ${data.name} <${data.email}>\nTopic: ${data.topic}\nOrder: ${data.orderReference || "—"}\n\n${data.message}`,
    }),
  });
  return res.ok;
}

export async function submitContact(_: ContactState, form: FormData): Promise<ContactState> {
  // Honeypot: real visitors never fill this hidden field.
  if (form.get("company")) return { ok: true };
  if (!rateLimit(`contact:${await clientIp()}`, 5, 10 * 60_000)) {
    return { error: "You've sent several messages in a short time. Please try again later." };
  }
  const parsed = contactSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    const fe: ContactState["fieldErrors"] = {};
    for (const i of parsed.error.issues) fe[i.path[0] as keyof typeof fe] ??= i.message;
    return { fieldErrors: fe };
  }

  let stored = false;
  try {
    const db = await getDb();
    if (db) {
      await db.insert(schema.contactMessages).values({ ...parsed.data, orderReference: parsed.data.orderReference || null });
      stored = true;
    }
  } catch (e) {
    console.error("[contact] could not store message", e);
  }
  let emailed = false;
  try {
    emailed = await sendEmail(parsed.data);
  } catch (e) {
    console.error("[contact] could not send email", e);
  }

  if (!stored && !emailed) {
    return { error: `Our contact form isn't connected yet. Please email us directly at ${siteConfig.contact.email}.` };
  }
  return { ok: true };
}
