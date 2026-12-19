import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Placeholder } from "@/components/docs-content";
import { SiteFrame } from "@/components/site-frame";
import { DOWNLOAD_URL } from "@/lib/config";
import { pageMetadata } from "@/lib/page-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Download");
  return pageMetadata(t("metaTitle"), t("metaDescription"), "/download", await getLocale());
}

export default async function Download() {
  const t = await getTranslations("Download");
  return (
    <SiteFrame>
      <main id="top" className="sk-container site-section site-docs__main">
        <article className="site-docs__article">
          <h1>{t("title")}</h1>
          <p>{t("lead")}</p>
        </article>
        <div className="sk-mt-8">
          <Placeholder>{t("installers")}</Placeholder>
        </div>
        <div className="site-actions">
          <a className="sk-btn sk-btn--primary" href={DOWNLOAD_URL}>
            {t("latest")}
          </a>
        </div>
      </main>
    </SiteFrame>
  );
}
