/* The verbatim sections (lib/site-html.ts) in another language. The page's
   markup is the design system's and is never edited, so its texts are swapped
   as it is served: the `Verbatim` messages hold each text, in English exactly as
   the design system wrote it, and in each other language. Plain module (no
   Next.js imports), so node can test it as is. */

export type MessageTree = { [key: string]: string | MessageTree };

function flatten(tree: MessageTree, prefix = ""): [string, string][] {
  return Object.entries(tree).flatMap(([key, value]) =>
    typeof value === "string" ? [[`${prefix}${key}`, value] as [string, string]] : flatten(value, `${prefix}${key}.`),
  );
}

/** English text → its translation, from the same keys in two languages. A
    missing or empty translation leaves the English. */
export function phrasebook(english: MessageTree, translated: MessageTree): Map<string, string> {
  const other = new Map(flatten(translated));
  const phrases = new Map<string, string>();
  for (const [key, text] of flatten(english)) {
    const translation = other.get(key);
    if (!translation) continue;
    const before = phrases.get(text);
    if (before !== undefined && before !== translation)
      throw new Error(`"${text}" has two translations: "${before}" and "${translation}"`);
    phrases.set(text, translation);
  }
  return phrases;
}

const escapeText = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escapeAttribute = (text: string) => escapeText(text).replace(/"/g, "&quot;");

/** The markup with each text between tags, and each aria-label, title or alt,
    whose English is in the phrasebook, translated; the whitespace around a
    text stays. */
export function translateHtml(html: string, phrases: Map<string, string>): string {
  if (!phrases.size) return html;
  return html
    .replace(/>([^<]+)</g, (whole, text: string) => {
      const translation = phrases.get(text.trim());
      return translation === undefined ? whole : `>${text.replace(text.trim(), () => escapeText(translation))}<`;
    })
    .replace(/(\s(?:aria-label|title|alt)=")([^"]*)"/g, (whole, start: string, text: string) => {
      const translation = phrases.get(text);
      return translation === undefined ? whole : `${start}${escapeAttribute(translation)}"`;
    });
}
