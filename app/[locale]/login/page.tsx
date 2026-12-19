import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { LoginController } from "@/components/login-controller";
import { SiteFrame } from "@/components/site-frame";
import { pageMetadata } from "@/lib/page-metadata";
import { linkHome, localizedSiteHtml } from "@/lib/site-html";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Login");
  return {
    ...pageMetadata(t("metaTitle"), t("metaDescription"), "/login", await getLocale()),
    robots: { index: false },
  };
}

export default async function Login() {
  const { login, home } = await localizedSiteHtml();
  return (
    <SiteFrame>
      {/* The verbatim sign-in steps of the design system's site prototype. */}
      <main id="top" dangerouslySetInnerHTML={{ __html: linkHome(login, home) }} />
      <LoginController />
    </SiteFrame>
  );
}
