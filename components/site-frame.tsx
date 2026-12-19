import type { ReactNode } from "react";
import { SiteController } from "@/components/site-controller";
import { linkHome, localizedSiteHtml } from "@/lib/site-html";

function Verbatim({ html }: { html: string }) {
  return <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** A page away from home, inside the site's own header and footer. */
export async function SiteFrame({ children }: { children: ReactNode }) {
  const site = await localizedSiteHtml();
  return (
    <>
      <Verbatim html={site.preamble} />
      <Verbatim html={linkHome(site.header, site.home)} />
      {children}
      <Verbatim html={linkHome(site.footer, site.home)} />
      <SiteController />
    </>
  );
}
