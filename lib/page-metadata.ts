import type { Metadata } from "next";
import { languageAlternates, localizedPath, type Locale } from "@/lib/localized-path";

/** A page's metadata. The root layout's canonical URL and Open Graph block
    describe the home page, and Next replaces them whole, so all of it is set.
    `path` is the English one; the page's address in `locale` is canonical. */
export function pageMetadata(
  title: string,
  description: string,
  path: string,
  locale: Locale,
  site = "Sektar",
): Metadata {
  return {
    title: `${title} · ${site}`,
    description,
    alternates: { canonical: localizedPath(path, locale), languages: languageAlternates(path) },
    openGraph: {
      type: "website",
      url: localizedPath(path, locale),
      siteName: "Sektar",
      title,
      description,
      images: [{ url: "/sk/assets/photos/laptop-workspace-with-coffee.jpg" }],
    },
  };
}
