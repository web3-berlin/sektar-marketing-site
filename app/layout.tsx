import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { getLocale, getTranslations } from "next-intl/server";
import { verifySession } from "@/lib/dal";
import { SITE_URL } from "@/lib/config";
import { DEFAULT_LOCALE, languageAlternates, localizedPath, type Locale } from "@/lib/localized-path";
import { loadSiteMeta } from "@/lib/site-html";
import { Providers } from "./providers";
import "./setup.css";

/* Inter, self-hosted at build time (no request to Google from the visitor's
   browser), under the family name the design system's tokens use. */
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

// The prototype's own <title> and description (scripts/sync-design-system.mjs),
// in English; the other languages' are in messages/<lang>.json.
const siteMeta = loadSiteMeta();

// The home page's, in the request's language; other pages set their own.
const homeMetadata = (locale: Locale, { title, description }: { title: string; description: string }): Metadata => ({
  metadataBase: new URL(SITE_URL),
  title,
  description,
  icons: { icon: { url: "/sk/assets/favicon.svg", type: "image/svg+xml" } },
  alternates: { canonical: localizedPath("/", locale), languages: languageAlternates("/") },
  openGraph: {
    type: "website",
    url: localizedPath("/", locale),
    siteName: "Sektar",
    title,
    description,
    images: [{ url: "/sk/assets/photos/laptop-workspace-with-coffee.jpg" }],
  },
});

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  if (locale === DEFAULT_LOCALE) return homeMetadata(locale, siteMeta);
  const t = await getTranslations({ locale, namespace: "Home" });
  return homeMetadata(locale, { title: t("metaTitle"), description: t("metaDescription") });
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F5F7F3" },
    { media: "(prefers-color-scheme: dark)", color: "#0D1411" },
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // A valid session cookie renders the signed-in header straight away.
  const session = await verifySession();
  // The page's language, from the proxy (app/[locale]).
  const locale = await getLocale();
  return (
    // No data-theme: the design system follows the OS (light / dark).
    <html lang={locale} className={inter.variable}>
      <head>
        {/* The design system, vendored unmodified (scripts/sync-design-system.mjs)
            and served as files, so its @imports and relative font URLs work as
            they do in the design system itself. */}
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link rel="stylesheet" href="/sk/css/sektar.css" />
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link rel="stylesheet" href="/sk/css/doc-browser.css" />
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link rel="stylesheet" href="/sk/css/site.css" />
        <style>{`:root { --sk-font-sans: var(--font-inter), "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }`}</style>
      </head>
      <body className={session ? "site-body is-signed-in" : "site-body"}>
        <Providers session={session}>{children}</Providers>
      </body>
    </html>
  );
}
