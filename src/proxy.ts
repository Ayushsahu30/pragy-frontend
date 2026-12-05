import { NextResponse, type NextRequest } from "next/server";
import { CONSENT_COUNTRIES, REGION_COOKIE, REGION_TEST_COOKIE } from "@/lib/region";

/**
 * Runs before every page. Notes whether the visitor is in a country where
 * tracking needs consent first (Europe: EU, Norway, Iceland, Liechtenstein, UK,
 * Switzerland), in the `acn_region` cookie ("eu" or "world"), so the page can
 * decide at once whether to show the cookie banner. The country comes from
 * Vercel (x-vercel-ip-country); locally there is none, so it is "world".
 *
 * Testing: open any page with ?region=eu (or ?region=world) to pretend to be
 * there; ?region=auto goes back to the real country.
 */
export function proxy(request: NextRequest) {
  const response = NextResponse.next();
  const secure = request.nextUrl.protocol === "https:";

  let test = request.cookies.get(REGION_TEST_COOKIE)?.value;
  const asked = request.nextUrl.searchParams.get("region");
  if (asked === "eu" || asked === "world") {
    test = asked;
    response.cookies.set(REGION_TEST_COOKIE, asked, { path: "/", sameSite: "lax", secure, maxAge: 86_400 });
  } else if (asked === "auto") {
    test = undefined;
    response.cookies.delete(REGION_TEST_COOKIE);
  }

  const country = request.headers.get("x-vercel-ip-country")?.toUpperCase() ?? "";
  const region = test === "eu" || test === "world" ? test : CONSENT_COUNTRIES.has(country) ? "eu" : "world";
  if (request.cookies.get(REGION_COOKIE)?.value !== region) {
    response.cookies.set(REGION_COOKIE, region, { path: "/", sameSite: "lax", secure, maxAge: 30 * 86_400 });
  }
  return response;
}

export const config = {
  // Pages only: not /api (the backend), Next.js files or images and icons.
  matcher: ["/((?!api/|_next/|.*\\.[a-zA-Z0-9]+$).*)"],
};
