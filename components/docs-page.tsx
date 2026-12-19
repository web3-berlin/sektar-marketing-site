import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { DOCS, docBySlug, docText } from "@/lib/docs";
import type { Locale } from "@/lib/localized-path";

/** A documentation page: the section's navigation beside the page itself. */
export function DocsPage({
  slug,
  untranslated,
  children,
}: {
  slug?: string;
  /** The page is the English one, because there is no translation yet. */
  untranslated?: boolean;
  children: ReactNode;
}) {
  const locale = useLocale() as Locale;
  const doc = slug ? docBySlug(slug) : undefined;
  const t = useTranslations("Docs");
  return (
    <div className="sk-container site-docs">
      <nav className="site-docs__nav" aria-label={t("nav")}>
        <p className="sk-eyebrow">{t("nav")}</p>
        <ul className="sk-nav">
          <li>
            <Link className="sk-nav__item" href="/docs" aria-current={slug ? undefined : "page"}>
              {t("overview")}
            </Link>
          </li>
          {DOCS.map((page) => (
            <li key={page.slug}>
              <Link
                className="sk-nav__item"
                href={`/docs/${page.slug}`}
                aria-current={page.slug === slug ? "page" : undefined}
              >
                {docText(page, locale).title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <main id="top" className="site-docs__main">
        {doc?.preliminary && (
          <div className="sk-alert sk-alert--warning site-docs__notice">
            <svg className="sk-icon" aria-hidden="true">
              <use href="#i-info" />
            </svg>
            <div>
              <div className="sk-alert__title">{t("preliminary")}</div>
              {t("preliminaryText")}
            </div>
          </div>
        )}
        {untranslated && (
          <div className="sk-alert site-docs__notice">
            <svg className="sk-icon" aria-hidden="true">
              <use href="#i-info" />
            </svg>
            <div>{t("untranslated")}</div>
          </div>
        )}
        <article className="site-docs__article" lang={untranslated ? "en" : undefined}>{children}</article>
      </main>
    </div>
  );
}
