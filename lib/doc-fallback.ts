/* A documentation page in the visitor's language, or in English when there is no
   translation yet. Plain module (no Next.js imports), so node can test it as is. */

const ENGLISH = "en";

/** Loads a page in a language; it throws when the page has no file in it. */
export type DocLoader<T> = (locale: string) => Promise<T>;

/** The page in `locale`; when that language has no file, the English page, with
    `untranslated` set so the page can say so. */
export async function loadDoc<T>(
  locale: string,
  load: DocLoader<T>,
): Promise<{ page: T; untranslated: boolean }> {
  if (locale === ENGLISH) return { page: await load(locale), untranslated: false };
  try {
    return { page: await load(locale), untranslated: false };
  } catch {
    return { page: await load(ENGLISH), untranslated: true };
  }
}
