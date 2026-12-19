import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { phrasebook, translateHtml } from "./translate-html.ts";

const root = join(import.meta.dirname, "..");
const messages = (lang) => JSON.parse(readFileSync(join(root, "messages", `${lang}.json`), "utf8"));
const section = (name) => readFileSync(join(root, "content", "sections", `${name}.html`), "utf8");

test("translates the texts and labels whose English it knows, and keeps the markup", () => {
  const phrases = phrasebook(
    { nav: { week: "A week with Sektar", site: "Site" }, renown: "Continue with Renown", fine: "Fish & chips" },
    { nav: { week: "Eine Woche mit Sektar", site: "Website" }, renown: "Weiter mit Renown", fine: "Fisch & Pommes" },
  );
  assert.equal(
    translateHtml(
      '<nav aria-label="Site"><a href="#week">A week with Sektar</a></nav>' +
        '<button>Continue with Renown <svg><use href="#i"/></svg></button>' +
        "<p>\n  Fish & chips\n</p><p>Not known</p>",
      phrases,
    ),
    '<nav aria-label="Website"><a href="#week">Eine Woche mit Sektar</a></nav>' +
      '<button>Weiter mit Renown <svg><use href="#i"/></svg></button>' +
      "<p>\n  Fisch &amp; Pommes\n</p><p>Not known</p>",
  );
});

test("keeps the English where there is no translation", () => {
  const phrases = phrasebook({ a: "Log in", b: "Back" }, { a: "", b: "Zurück" });
  assert.equal(translateHtml("<a>Log in</a><a>Back</a>", phrases), "<a>Log in</a><a>Zurück</a>");
});

test("refuses one English text with two translations", () => {
  assert.throws(
    () => phrasebook({ a: "Open", b: "Open" }, { a: "Öffnen", b: "Offen" }),
    /"Open"/,
  );
});

test("the messages: every language has every key, and no value is empty", () => {
  const flat = (tree, prefix = "") =>
    Object.entries(tree).flatMap(([key, value]) =>
      typeof value === "string" ? [[`${prefix}${key}`, value]] : flat(value, `${prefix}${key}.`),
    );
  const en = Object.fromEntries(flat(messages("en")));
  const de = Object.fromEntries(flat(messages("de")));
  assert.deepEqual(Object.keys(de).sort(), Object.keys(en).sort());
  for (const [key, value] of [...Object.entries(en), ...Object.entries(de)])
    assert.ok(value.trim(), `${key} is empty`);
});

test("every English text of the verbatim sections is on the page as the design system wrote it", () => {
  const { Verbatim: en } = messages("en");
  const { Verbatim: de } = messages("de");
  phrasebook(en, de); // no English text with two translations
  const html = ["preamble", "header", "main", "footer", "login"].map(section).join("\n");
  const flat = (tree) => Object.values(tree).flatMap((value) => (typeof value === "string" ? [value] : flat(value)));
  for (const text of flat(en))
    assert.notEqual(translateHtml(html, new Map([[text, "\u0000"]])), html, `"${text}" is not in the sections`);
});

test("the English home page title and description in the messages are the design system's", () => {
  const meta = JSON.parse(readFileSync(join(root, "content", "sections", "meta.json"), "utf8"));
  const { Home } = messages("en");
  assert.equal(Home.metaTitle, meta.title);
  assert.equal(Home.metaDescription, meta.description);
});

// Names and addresses that are the same in every language.
const UNTRANSLATED = new Set(["MV", "app.marit.studio", "Adobe", "Café Loetje"]);

test("every text, aria-label, title and alt in the verbatim sections has a German phrase", () => {
  const phrases = phrasebook(messages("en").Verbatim, messages("de").Verbatim);
  const html = ["preamble", "header", "main", "footer", "login"]
    .map(section)
    .join("\n")
    .replace(/<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1>/g, "");
  const found = [
    ...[...html.matchAll(/>([^<]+)</g)].map((m) => m[1]),
    ...[...html.matchAll(/\s(?:aria-label|title|alt)="([^"]*)"/g)].map((m) => m[1]),
  ]
    .map((text) => text.trim())
    .filter((text) => /[\p{L}]/u.test(text)) // not whitespace, numbers or symbols
    .filter((text) => !/^(https?:\/\/|[\w.-]+\.(io|studio|com|org)\b)/.test(text)); // URLs and addresses
  const missing = [...new Set(found)].filter((text) => !phrases.has(text) && !UNTRANSLATED.has(text));
  assert.deepEqual(missing, [], "texts in the sections with no German in messages/de.json (Verbatim)");
});
