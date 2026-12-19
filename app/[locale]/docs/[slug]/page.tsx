import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";
import { DocsPage } from "@/components/docs-page";
import { loadDoc } from "@/lib/doc-fallback";
import { DOCS, docBySlug, docText, docsMetadata } from "@/lib/docs";
import type { Locale } from "@/lib/localized-path";

type Props = { params: Promise<{ slug: string }> };

// Only the pages lib/docs.ts lists exist.
export const dynamicParams = false;

export function generateStaticParams() {
  return DOCS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const doc = docBySlug(slug);
  if (!doc) return {};
  const locale = (await getLocale()) as Locale;
  const { title, description } = docText(doc, locale);
  return docsMetadata(title, description, `/docs/${doc.slug}`, locale);
}

export default async function DocPage({ params }: Props) {
  const { slug } = await params;
  if (!docBySlug(slug)) notFound();
  const locale = (await getLocale()) as Locale;
  // German pages are docs/de/<slug>.mdx; without one, the English page with a note.
  const {
    page: { default: Page },
    untranslated,
  } = await loadDoc(locale, (language) =>
    language === "de" ? import(`@/docs/de/${slug}.mdx`) : import(`@/docs/${slug}.mdx`),
  );
  return (
    <DocsPage slug={slug} untranslated={untranslated}>
      <Page />
    </DocsPage>
  );
}
