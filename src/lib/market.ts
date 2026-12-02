import "server-only";
import { cookies, headers } from "next/headers";
import { COUNTRY_COOKIE, resolveCountry, type Country } from "@/config/markets";

/** The shopping country for the current request (set by `src/proxy.ts`). */
export async function getMarket(): Promise<Country> {
  const h = await headers();
  const fromProxy = h.get("x-hv-country");
  if (fromProxy) return resolveCountry(fromProxy);
  const c = await cookies();
  return resolveCountry(c.get(COUNTRY_COOKIE)?.value);
}
