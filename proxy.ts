import createMiddleware from "next-intl/middleware";
import type { NextRequest } from "next/server";
import { routing } from "@/i18n/routing";
import { PATHNAME_HEADER } from "@/lib/localized-path";

const i18nRouting = createMiddleware(routing);

/* Every page is in app/[locale]: next-intl sends `/de/…` there as it is, and
   `/…` as English (or redirects a first visit to the visitor's language). The
   page's path goes along, for the header's language switch. */
export default function proxy(request: NextRequest) {
  request.headers.set(PATHNAME_HEADER, request.nextUrl.pathname);
  return i18nRouting(request);
}

export const config = {
  // Not the API (the OAuth relay and the session keep their addresses), Next's
  // own files, or any file (robots.txt, sitemap.xml, the design system's /sk/).
  matcher: "/((?!api/|_next/|_vercel/|.*\\..*).*)",
};
