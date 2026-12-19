import test from "node:test";
import assert from "node:assert/strict";
import { loadDoc } from "./doc-fallback.ts";

const files = { en: ["vat", "only-english"], de: ["vat"] };
const load = (slug) => async (locale) => {
  if (!files[locale].includes(slug)) throw new Error(`no ${locale} page for ${slug}`);
  return `${slug} in ${locale}`;
};

test("gives the German page when there is one", async () => {
  assert.deepEqual(await loadDoc("de", load("vat")), { page: "vat in de", untranslated: false });
});

test("falls back to the English page, and says it is untranslated", async () => {
  assert.deepEqual(await loadDoc("de", load("only-english")), {
    page: "only-english in en",
    untranslated: true,
  });
});

test("gives the English page for English, without the note", async () => {
  assert.deepEqual(await loadDoc("en", load("vat")), { page: "vat in en", untranslated: false });
});

test("still fails when even the English page is missing", async () => {
  await assert.rejects(loadDoc("de", load("nothing")));
});
