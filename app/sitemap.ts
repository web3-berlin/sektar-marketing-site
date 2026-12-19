import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";
import { DOCS } from "@/lib/docs";
import { sitemapEntries } from "@/lib/localized-path";

// Each page in English and German, each naming the other (hreflang).
export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapEntries(SITE_URL, [
    { path: "/", changeFrequency: "weekly", priority: 1 },
    { path: "/download", changeFrequency: "weekly", priority: 0.8 },
    { path: "/docs", changeFrequency: "weekly", priority: 0.5 },
    ...DOCS.map((doc) => ({
      path: `/docs/${doc.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })),
  ]);
}
