"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { createSession, destroySession, getDummyHash, hashPassword, verifyPassword } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export interface AuthFormState {
  error?: string;
  fieldErrors?: Partial<Record<"name" | "email" | "password", string>>;
  values?: { name?: string; email?: string };
}

const email = z.string().trim().toLowerCase().email("Enter a valid email address.").max(320);

const registerSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(120),
  email,
  password: z.string().min(10, "Use at least 10 characters.").max(200),
});

const loginSchema = z.object({ email, password: z.string().min(1, "Enter your password.").max(200) });

/** Only allow same-site relative redirects. */
function safeNext(v: FormDataEntryValue | null): string {
  const s = typeof v === "string" ? v : "";
  return s.startsWith("/") && !s.startsWith("//") && !s.startsWith("/\\") ? s : "/account";
}

function fieldErrors(err: z.ZodError) {
  const out: AuthFormState["fieldErrors"] = {};
  for (const issue of err.issues) {
    const k = issue.path[0] as "name" | "email" | "password";
    out[k] ??= issue.message;
  }
  return out;
}

export async function register(_: AuthFormState, form: FormData): Promise<AuthFormState> {
  const values = { name: String(form.get("name") ?? ""), email: String(form.get("email") ?? "") };
  if (!rateLimit(`register:${await clientIp()}`, 5, 15 * 60_000)) return { error: "Too many attempts. Please try again later.", values };
  const parsed = registerSchema.safeParse({ name: form.get("name"), email: form.get("email"), password: form.get("password") });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), values };

  const db = await getDb();
  if (!db) return { error: "Accounts are not available yet.", values };

  const existing = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.email, parsed.data.email)).limit(1);
  if (existing.length) return { fieldErrors: { email: "An account with this email already exists. Try signing in." }, values };

  const [user] = await db
    .insert(schema.users)
    .values({ name: parsed.data.name, email: parsed.data.email, passwordHash: await hashPassword(parsed.data.password) })
    .returning({ id: schema.users.id });
  await createSession(user.id);
  redirect(safeNext(form.get("next")));
}

export async function login(_: AuthFormState, form: FormData): Promise<AuthFormState> {
  const values = { email: String(form.get("email") ?? "") };
  const ip = await clientIp();
  const parsed = loginSchema.safeParse({ email: form.get("email"), password: form.get("password") });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), values };
  if (!rateLimit(`login:${ip}`, 10, 15 * 60_000) || !rateLimit(`login:${parsed.data.email}`, 8, 15 * 60_000)) {
    return { error: "Too many sign-in attempts. Please wait 15 minutes and try again.", values };
  }

  const db = await getDb();
  if (!db) return { error: "Accounts are not available yet.", values };

  const [user] = await db.select().from(schema.users).where(eq(schema.users.email, parsed.data.email)).limit(1);
  // Always run a hash comparison to avoid revealing which emails exist via timing.
  const ok = await verifyPassword(parsed.data.password, user?.passwordHash ?? (await getDummyHash()));
  if (!user || !ok) return { error: "Email or password is incorrect.", values };

  await createSession(user.id);
  redirect(safeNext(form.get("next")));
}

export async function logout() {
  await destroySession();
  redirect("/");
}
