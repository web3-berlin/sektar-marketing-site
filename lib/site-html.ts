import { readFileSync } from "node:fs";
import { join } from "node:path";
import { headers } from "next/headers";
import { getLocale, getMessages } from "next-intl/server";
import { cache } from "react";
import {
  DEFAULT_LOCALE,
  localizeLinks,
  localizedPath,
  PATHNAME_HEADER,
  withLanguageSwitch,
} from "@/lib/localized-path";
import { phrasebook, translateHtml } from "@/lib/translate-html";
import english from "@/messages/en.json";

/**
 * The page is the design system's site prototype, rendered verbatim. Its
 * sections are cut out of site.html by scripts/sync-design-system.mjs into
 * content/sections/, with asset paths pointed at the vendored copy under /sk.
 * A design change is one `pnpm sync:design-system` away, with no hand-ported
 * markup to drift; the sync fails when a section goes missing.
 *
 * Left out by the sync: the prototype bar, the prototype notes and js/site.js.
 * The sign-in and forwarding behaviour lives in components/login-controller.tsx,
 * on the Renown SDK.
 */
const SECTIONS = ["preamble", "header", "main", "footer", "login"] as const;

export type SiteHtml = Record<(typeof SECTIONS)[number], string>;

export const loadSiteHtml = cache(
  (): SiteHtml =>
    Object.fromEntries(
      SECTIONS.map((name) => [
        name,
        readFileSync(join(process.cwd(), "content", "sections", `${name}.html`), "utf8"),
      ]),
    ) as SiteHtml,
);

/** A section as it reads away from the home page: its `#week` links go to the
    home page's sections. Links only: an icon's `<use href="#…">` stays on this page. */
export function linkHome(html: string, home = "/"): string {
  return html.replace(/(<a\b[^>]*\shref=")#/g, `$1${home}#`);
}

/**
 * The sections in the request's language. The site's own texts (skip link,
 * header, footer, sign-in) come from messages/<lang>.json, whose `Verbatim`
 * keys hold the design system's English (lib/translate-html.ts); links to the
 * site's pages go to the pages in that language; the header gets the language
 * switch, for the page the proxy names. The home page's content (`main`) is
 * translated the same way. `home` is the home page in the language, for `linkHome`.
 */
export const localizedSiteHtml = cache(async (): Promise<SiteHtml & { home: string }> => {
  const site = loadSiteHtml();
  const locale = await getLocale();
  const phrases =
    locale === DEFAULT_LOCALE ? new Map<string, string>() : phrasebook(english.Verbatim, (await getMessages()).Verbatim);
  const path = (await headers()).get(PATHNAME_HEADER) ?? localizedPath("/", locale);
  const chrome = (html: string) => localizeLinks(translateHtml(html, phrases), locale);
  return {
    preamble: chrome(site.preamble),
    header: withLanguageSwitch(chrome(site.header), path, locale),
    main: chrome(site.main),
    footer: chrome(site.footer),
    login: chrome(site.login),
    home: localizedPath("/", locale),
  };
});

/** The prototype's <title> and meta description, for the page metadata. */
export function loadSiteMeta(): { title: string; description: string } {
  return JSON.parse(
    readFileSync(join(process.cwd(), "content", "sections", "meta.json"), "utf8"),
  ) as { title: string; description: string };
}
