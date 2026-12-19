import { defineRouting } from "next-intl/routing";
import { DEFAULT_LOCALE, LOCALES } from "@/lib/localized-path";

/* English at the root, German under /de (lib/localized-path.ts). A first visit
   to an unprefixed page goes by Accept-Language; a language that differs from
   that (the visitor's pick in the switch, or a visit to /de) is remembered for
   a year in next-intl's locale cookie. The hreflang links are in the page's
   HTML (lib/localized-path.ts), so next-intl's Link header is off. */
export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: DEFAULT_LOCALE,
  localePrefix: "as-needed",
  localeCookie: { maxAge: 60 * 60 * 24 * 365 },
  alternateLinks: false,
});
