import { NextResponse, type NextRequest } from "next/server";
import { COUNTRY_COOKIE, DEFAULT_COUNTRY, getCountry } from "@/config/markets";

export const COUNTRY_HEADER = "x-hv-country";

/**
 * Resolves the shopping country for every page request:
 *   1. `?country=XX` (used by Merchant Center landing pages and shared links)
 *   2. the visitor's saved choice (cookie)
 *   3. Vercel's IP geolocation header, when the country is served
 *   4. DEFAULT_COUNTRY
 * The result is forwarded to the app as a request header and persisted as a cookie.
 * Customers can always change it manually in the header / footer.
 */
export function proxy(request: NextRequest) {
  const fromParam = getCountry(request.nextUrl.searchParams.get("country"));
  const fromCookie = getCountry(request.cookies.get(COUNTRY_COOKIE)?.value);
  const fromGeo = getCountry(request.headers.get("x-vercel-ip-country"));
  const country = (fromParam ?? fromCookie ?? fromGeo)?.code ?? DEFAULT_COUNTRY;

  const headers = new Headers(request.headers);
  headers.set(COUNTRY_HEADER, country);
  const response = NextResponse.next({ request: { headers } });

  // Only persist an explicit choice or a first-visit detection — never overwrite a saved choice with geo.
  if (fromParam ? fromParam.code !== fromCookie?.code : !fromCookie) {
    response.cookies.set(COUNTRY_COOKIE, country, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      httpOnly: false,
    });
  }
  return response;
}

export const config = {
  // Skip static assets, image optimisation, webhooks and feeds.
  matcher: ["/((?!_next/static|_next/image|api/webhooks|feeds|favicon.ico|icon.svg|robots.txt|sitemap.xml).*)"],
};
