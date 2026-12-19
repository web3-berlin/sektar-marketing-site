/* The site's languages and where each page is in them: English at the root
   (`/docs/vat`), German under `/de` (`/de/docs/vat`). i18n/routing.ts gives
   next-intl the same languages. Plain module (no Next.js imports), so node can
   test it as is. */

export const LOCALES = ["en", "de"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

/** Each language's name in itself, for the language switch. */
export const LANGUAGE_NAMES: Record<Locale, string> = { en: "English", de: "Deutsch" };

/** The request header proxy.ts puts the page's path in, for the header's
    language switch. */
export const PATHNAME_HEADER = "x-sektar-pathname";

const PREFIX = new RegExp(`^/(${LOCALES.join("|")})(?=$|[/?#])`);

/** A path without its language: `/de/docs/vat` → `/docs/vat`, `/de` → `/`. */
function bare(path: string): string {
  const rest = path.replace(PREFIX, "");
  return rest.startsWith("/") ? rest : `/${rest}`;
}

/** `/docs/vat` → `/de/docs/vat`; the home page `/` → `/de`, `/#week` → `/de#week`. */
function prefixed(path: string, locale: Locale): string {
  return `/${locale}${path.replace(/^\/(?=$|[?#])/, "")}`;
}

/** The page at `path` in `locale`: the default language without a prefix. */
export function localizedPath(path: string, locale: Locale): string {
  const page = bare(path);
  return locale === DEFAULT_LOCALE ? page : prefixed(page, locale);
}

/** The language switch's link to the page in `locale`. Always prefixed, as
    next-intl's own links to another language are: the proxy then remembers the
    choice (its locale cookie) and redirects to the page's own address. */
export function switchPath(path: string, locale: Locale): string {
  return prefixed(bare(path), locale);
}

/** The page's address in every language, and the default one, for hreflang. */
export function languageAlternates(path: string): Record<Locale | "x-default", string> {
  return {
    ...(Object.fromEntries(LOCALES.map((locale) => [locale, localizedPath(path, locale)])) as Record<
      Locale,
      string
    >),
    "x-default": localizedPath(path, DEFAULT_LOCALE),
  };
}

export type SitemapPage = {
  path: string;
  changeFrequency: "weekly";
  priority: number;
};

/** The sitemap's entries: each page once per language, each naming the others. */
export function sitemapEntries(siteUrl: string, pages: readonly SitemapPage[]) {
  return pages.flatMap(({ path, ...entry }) => {
    const languages = Object.fromEntries(
      Object.entries(languageAlternates(path)).map(([locale, page]) => [locale, `${siteUrl}${page}`]),
    );
    return LOCALES.map((locale) => ({
      url: `${siteUrl}${localizedPath(path, locale)}`,
      ...entry,
      alternates: { languages },
    }));
  });
}

function escapeAttribute(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** A verbatim section's links to the site's pages, pointed at the pages in
    `locale`. Assets (`/sk/`), the API and other sites keep their addresses. */
export function localizeLinks(html: string, locale: Locale): string {
  if (locale === DEFAULT_LOCALE) return html;
  return html.replace(
    /(<a\b[^>]*?\shref=")(\/(?!\/|api\/|sk\/)[^"]*)"/g,
    (_, start: string, path: string) => `${start}${localizedPath(path, locale)}"`,
  );
}

/** The header with the language switch first in its end group: a link to the
    same page in each other language, named in that language. */
export function withLanguageSwitch(header: string, path: string, locale: Locale): string {
  const links = LOCALES.filter((other) => other !== locale)
    .map(
      (other) =>
        `<a class="sk-btn sk-btn--ghost sk-btn--sm" href="${escapeAttribute(switchPath(path, other))}" ` +
        `hreflang="${other}" lang="${other}" data-site-lang="${other}">${LANGUAGE_NAMES[other]}</a>`,
    )
    .join("");
  return header.replace(/<div class="site-header__end">/, (end) => `${end}${links}`);
}
