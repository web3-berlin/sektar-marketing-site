import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { DocsPage } from "@/components/docs-page";
import OverviewDe from "@/docs/de/index.mdx";
import Overview from "@/docs/index.mdx";
import { Link } from "@/i18n/navigation";
import { DOCS, docText, docsMetadata } from "@/lib/docs";
import type { Locale } from "@/lib/localized-path";

export async function generateMetadata(): Promise<Metadata> {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("Docs");
  return docsMetadata(t("metaTitle"), t("metaDescription"), "/docs", locale);
}

export default async function DocsOverview() {
  const locale = (await getLocale()) as Locale;
  return (
    <DocsPage>
      {locale === "de" ? <OverviewDe /> : <Overview />}
      <ul className="site-docs__pages">
        {DOCS.map((page) => (
          <li key={page.slug}>
            <Link className="sk-card sk-card--interactive site-docs__page" href={`/docs/${page.slug}`}>
              <h2>{docText(page, locale).title}</h2>
              <p>{docText(page, locale).description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </DocsPage>
  );
}
