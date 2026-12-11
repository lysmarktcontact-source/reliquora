"use server";

import { z } from "zod";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const schemaEmail = z.object({
  email: z.string().trim().email().max(320),
});

export async function subscribeNewsletter(
  formData: FormData,
): Promise<{ ok: true; message: string } | { ok: false; message: string }> {
  const parsed = schemaEmail.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { ok: false, message: "Please enter a valid email address." };

  const ip = await clientIp();
  if (!rateLimit(`newsletter:${ip}`, 8, 60_000)) {
    return { ok: false, message: "Too many attempts. Please try again later." };
  }

  const db = await getDb();
  if (!db) {
    return {
      ok: true,
      message: "Thanks — newsletter storage activates once the database is configured.",
    };
  }

  const email = parsed.data.email.toLowerCase();
  const existing = await db
    .select({ email: schema.newsletterSubscribers.email })
    .from(schema.newsletterSubscribers)
    .where(eq(schema.newsletterSubscribers.email, email))
    .limit(1);

  if (existing[0]) {
    await db
      .update(schema.newsletterSubscribers)
      .set({ unsubscribedAt: null, optedInAt: new Date() })
      .where(eq(schema.newsletterSubscribers.email, email));
  } else {
    await db.insert(schema.newsletterSubscribers).values({ email });
  }

  return { ok: true, message: "You’re on the list. Welcome." };
}
