"use server";

import { cookies } from "next/headers";
import { COUNTRY_COOKIE, getCountry } from "@/config/markets";

export async function setCountry(code: string): Promise<{ ok: boolean }> {
  const country = getCountry(code);
  if (!country) return { ok: false };
  (await cookies()).set(COUNTRY_COOKIE, country.code, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  return { ok: true };
}
