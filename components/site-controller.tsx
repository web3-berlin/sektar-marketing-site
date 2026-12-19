"use client";

import { useRenownAuthAsync } from "@powerhousedao/reactor-browser/renown";
import { usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useEffect } from "react";
import { DOWNLOAD_URL, FREE_URL } from "@/lib/config";
import { localizedPath, switchPath, type Locale } from "@/lib/localized-path";
import { userOf } from "@/lib/site-user";

/**
 * What every page shares, on the markup rendered verbatim from the design
 * system's site.html (lib/site-html.ts): the header shows the signed-in person,
 * its language switch follows the page, and the home page's "Get started"
 * cards are wired. Signing in itself happens on /login (login-controller.tsx).
 *
 * Renders nothing.
 */
export function SiteController() {
  const user = userOf(useRenownAuthAsync());
  const did = user?.did;
  const initials = user?.initials;
  const locale = useLocale();
  const openMine = useTranslations("Verbatim.chrome")("openMySektar");
  const home = useTranslations("Home");
  const pathname = usePathname();

  useEffect(
    () => enhanceCards(locale, { openInBrowser: home("openInBrowser"), download: home("download"), getInCloud: home("getInCloud") }),
    [locale, home],
  );

  // The language switch leads to the page as it is now, in the other language:
  // a docs link may have changed the page under the header, the sign-in its
  // query.
  useEffect(() => {
    const links = document.querySelectorAll<HTMLAnchorElement>("a[data-site-lang]");
    const follow = () =>
      links.forEach((a) => {
        a.href = switchPath(location.pathname + location.search + location.hash, a.dataset.siteLang as Locale);
      });
    follow();
    links.forEach((a) => a.addEventListener("click", follow));
    return () => links.forEach((a) => a.removeEventListener("click", follow));
  }, [pathname]);

  useEffect(() => {
    document.body.classList.toggle("is-signed-in", !!did);
    if (!did) return;
    document.querySelectorAll("[data-site-username]").forEach((el) => {
      el.textContent = openMine;
    });
    document.querySelectorAll("[data-site-initials]").forEach((el) => {
      el.textContent = initials ?? "";
    });
  }, [did, initials, openMine]);

  return null;
}

/**
 * The three "Get started" cards, wired: Free opens Sektar in the browser,
 * "On your own computer" offers the download (and Log in to reach it through
 * its tunnel), "In the cloud" opens the sign-in page on Sektar cloud.
 */
function enhanceCards(locale: Locale, text: { openInBrowser: string; download: string; getInCloud: string }) {
  const [free, local, cloud] = Array.from(document.querySelectorAll<HTMLElement>(".site-start .site-choice"));
  const disabled = free?.querySelector<HTMLElement>("[aria-disabled]");
  if (disabled) {
    const a = document.createElement("a");
    a.className = disabled.className;
    a.href = FREE_URL;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = text.openInBrowser;
    disabled.replaceWith(a);
  }
  const localLink = local?.querySelector<HTMLAnchorElement>("[data-site-open]");
  if (localLink && !local.querySelector("[data-site-download]")) {
    const a = document.createElement("a");
    a.className = "sk-btn sk-btn--primary";
    a.href = DOWNLOAD_URL;
    a.target = "_blank";
    a.rel = "noopener";
    a.dataset.siteDownload = "";
    a.textContent = text.download;
    localLink.before(a);
    localLink.className = "sk-btn sk-btn--secondary";
    localLink.href = localizedPath("/login?want=portle", locale);
  }
  const cloudLink = cloud?.querySelector<HTMLAnchorElement>("[data-site-open]");
  if (cloudLink) {
    cloudLink.href = localizedPath("/login?want=vetra", locale);
    cloudLink.textContent = text.getInCloud;
  }
}
