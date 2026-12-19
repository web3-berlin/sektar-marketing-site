import type { Locale } from "@/lib/localized-path";
import { pageMetadata } from "@/lib/page-metadata";

/* The documentation's pages, in reading order. Each one is docs/<slug>.mdx; how
   these pages relate to the product is in docs/README.md. */

export type DocPage = {
  slug: string;
  title: string;
  description: string;
  /** The title and/or description in German, for the pages that have been translated;
      what is missing is the English. */
  de?: { title?: string; description?: string };
  /** Shows the notice that the page is still being written. */
  preliminary?: boolean;
};

export const DOCS: readonly DocPage[] = [
  {
    slug: "where-sektar-runs",
    de: {
      title: "Wo Sektar läuft",
      description:
        "Die Sektar Desktop-App, Sektar Cloud und selbst gehostetes Sektar im Vergleich: wer sie betreibt und wo Ihre Dokumente liegen.",
    },
    title: "Where Sektar runs",
    description:
      "The Sektar Desktop App, Sektar Cloud and Self-hosted Sektar compared: who runs each one, and where your documents are.",
    preliminary: true,
  },
  {
    slug: "crypto-wallets",
    title: "Crypto wallets",
    description:
      "Bring stablecoin payments from your Ethereum wallets into Sektar next to your bank transactions, valued in your currency and matched to invoices.",
    de: {
      title: "Stablecoin-Zahlungen",
      description:
        "Stablecoin-Zahlungen von Ihren Ethereum-Wallets in Sektar übernehmen: neben Ihren Banktransaktionen, in Ihrer Währung bewertet und Rechnungen zugeordnet.",
    },
    preliminary: true,
  },
  {
    slug: "e-invoices",
    de: {
      title: "E-Rechnungen",
      description:
        "Deutsche E-Rechnungen (ZUGFeRD) aus Sektar: wann sie angeboten werden, wie Sie eine herunterladen und was zuvor ausgefüllt sein muss.",
    },
    title: "E-invoices",
    description:
      "German e-invoices (ZUGFeRD) from Sektar: when they are offered, how to download one, and what has to be filled in first.",
    preliminary: true,
  },
  {
    slug: "vat",
    de: {
      title: "Umsatzsteuer",
      description:
        "Das USt-Land in Sektar: die Steuersätze und rechtlichen Hinweise für Deutschland und Belgien, und wie Sie die Steuersätze ändern.",
    },
    title: "VAT",
    description:
      "The VAT country in Sektar: the rates and legal mentions for Germany and Belgium, and how to change the rates.",
    preliminary: true,
  },
  {
    slug: "business",
    de: {
      title: "Ihr Unternehmen",
      description:
        "Ihre Unternehmensdaten in Sektar: wo Sie sie eingeben und wie neue Rechnungen, der Verkäufer-Editor und das USt-Land sie verwenden.",
    },
    title: "Your business",
    description:
      "Your business details in Sektar: where you enter them, and how new invoices, the seller editor and the VAT country use them.",
    preliminary: true,
  },
  {
    slug: "languages",
    title: "Languages",
    description:
      "Sektar's language setting: English or German, chosen in Settings, and the browser's language by default.",
    de: {
      title: "Sprachen",
      description:
        "Die Spracheinstellung von Sektar: Englisch oder Deutsch, in den Einstellungen gewählt, standardmäßig die Sprache Ihres Browsers.",
    },
    preliminary: true,
  },
];

export const docBySlug = (slug: string) => DOCS.find((doc) => doc.slug === slug);

/** A page's title and description in `locale`. */
export const docText = (doc: DocPage, locale: Locale) => ({
  title: (locale === "de" && doc.de?.title) || doc.title,
  description: (locale === "de" && doc.de?.description) || doc.description,
});

export const docsMetadata = (title: string, description: string, path: string, locale: Locale) =>
  pageMetadata(title, description, path, locale, "Sektar docs");
