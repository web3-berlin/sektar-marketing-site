/* The link target of a section heading. German umlauts and ß are spelled out
   (ä → ae, ö → oe, ü → ue, ß → ss), so "Bereit für die E-Rechnung" is
   #bereit-fuer-die-e-rechnung; English headings are unchanged. Plain module
   (no Next.js imports), so node can test it as is. */
export function headingId(text: string): string {
  return text
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
