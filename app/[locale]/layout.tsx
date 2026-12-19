import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";

type Props = { children: React.ReactNode; params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

/** Every page, in English or German (proxy.ts picks which). The root layout
    holds the document; this gives the pages and their client parts the
    language's messages. */
export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  // Only what the client parts read: the sign-in's texts (components/login-controller.tsx)
  // and the home page's cards (components/site-controller.tsx).
  const { Login, Home, Verbatim } = await getMessages();
  const { chrome, login } = Verbatim;
  return (
    <NextIntlClientProvider messages={{ Login, Home, Verbatim: { chrome, login } }}>
      {children}
    </NextIntlClientProvider>
  );
}
