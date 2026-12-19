import test from "node:test";
import assert from "node:assert/strict";
import {
  languageAlternates,
  localizeLinks,
  localizedPath,
  sitemapEntries,
  switchPath,
  withLanguageSwitch,
} from "./localized-path.ts";

test("puts a page in German under /de, and back in English at the root", () => {
  assert.equal(localizedPath("/docs/vat", "de"), "/de/docs/vat");
  assert.equal(localizedPath("/de/docs/vat", "en"), "/docs/vat");
  assert.equal(localizedPath("/docs/vat", "en"), "/docs/vat");
  assert.equal(localizedPath("/de/docs/vat", "de"), "/de/docs/vat");
  assert.equal(localizedPath("/en/docs/vat", "en"), "/docs/vat");
});

test("keeps the home page, the query and the fragment", () => {
  assert.equal(localizedPath("/", "de"), "/de");
  assert.equal(localizedPath("/de", "en"), "/");
  assert.equal(localizedPath("/#week", "de"), "/de#week");
  assert.equal(localizedPath("/de#week", "en"), "/#week");
  assert.equal(localizedPath("/login?want=vetra", "de"), "/de/login?want=vetra");
  assert.equal(localizedPath("/de/login?want=vetra", "en"), "/login?want=vetra");
  assert.equal(localizedPath("/de?env=x", "en"), "/?env=x");
});

test("leaves a page that only starts like a language alone", () => {
  assert.equal(localizedPath("/design", "de"), "/de/design");
  assert.equal(localizedPath("/delta", "en"), "/delta");
  assert.equal(localizedPath("/end", "de"), "/de/end");
});

test("the language switch names the language, so the choice is remembered", () => {
  // next-intl's own links to another language do the same: the prefixed path
  // sets the locale cookie, then redirects to the language's own address.
  assert.equal(switchPath("/docs/vat", "de"), "/de/docs/vat");
  assert.equal(switchPath("/de/docs/vat", "en"), "/en/docs/vat");
  assert.equal(switchPath("/de", "en"), "/en");
  assert.equal(switchPath("/", "de"), "/de");
  assert.equal(switchPath("/login?want=vetra", "de"), "/de/login?want=vetra");
});

test("names each page's address in every language, English by default", () => {
  assert.deepEqual(languageAlternates("/docs/vat"), {
    en: "/docs/vat",
    de: "/de/docs/vat",
    "x-default": "/docs/vat",
  });
  assert.deepEqual(languageAlternates("/"), { en: "/", de: "/de", "x-default": "/" });
});

test("lists each page in the sitemap in both languages, each with its alternates", () => {
  const entries = sitemapEntries("https://sektar.io", [
    { path: "/", changeFrequency: "weekly", priority: 1 },
    { path: "/docs/vat", changeFrequency: "weekly", priority: 0.5 },
  ]);
  const home = {
    en: "https://sektar.io/",
    de: "https://sektar.io/de",
    "x-default": "https://sektar.io/",
  };
  const vat = {
    en: "https://sektar.io/docs/vat",
    de: "https://sektar.io/de/docs/vat",
    "x-default": "https://sektar.io/docs/vat",
  };
  assert.deepEqual(entries, [
    { url: "https://sektar.io/", changeFrequency: "weekly", priority: 1, alternates: { languages: home } },
    { url: "https://sektar.io/de", changeFrequency: "weekly", priority: 1, alternates: { languages: home } },
    { url: "https://sektar.io/docs/vat", changeFrequency: "weekly", priority: 0.5, alternates: { languages: vat } },
    { url: "https://sektar.io/de/docs/vat", changeFrequency: "weekly", priority: 0.5, alternates: { languages: vat } },
  ]);
});

test("points the verbatim sections' links at the pages in the language", () => {
  const html =
    '<a href="/docs">Docs</a><a class="x" href="/#week">Week</a><a href="#top">Top</a>' +
    '<a href="/login" data-site-open>Log in</a><a href="/api/oauth/hosts/a">API</a>' +
    '<a href="/sk/assets/a.pdf">File</a><a href="https://renown.id/">Renown</a>' +
    '<a href="//cdn.example/x">CDN</a><svg><use href="#i-info"/></svg><img src="/sk/a.png">';
  assert.equal(localizeLinks(html, "en"), html);
  assert.equal(
    localizeLinks(html, "de"),
    '<a href="/de/docs">Docs</a><a class="x" href="/de#week">Week</a><a href="#top">Top</a>' +
      '<a href="/de/login" data-site-open>Log in</a><a href="/api/oauth/hosts/a">API</a>' +
      '<a href="/sk/assets/a.pdf">File</a><a href="https://renown.id/">Renown</a>' +
      '<a href="//cdn.example/x">CDN</a><svg><use href="#i-info"/></svg><img src="/sk/a.png">',
  );
});

test("adds the language switch to the header, for the same page", () => {
  const header = '<header><div class="site-header__end"><a href="/login">Log in</a></div></header>';
  assert.equal(
    withLanguageSwitch(header, "/docs/vat", "en"),
    '<header><div class="site-header__end">' +
      '<a class="sk-btn sk-btn--ghost sk-btn--sm" href="/de/docs/vat" hreflang="de" lang="de" data-site-lang="de">Deutsch</a>' +
      '<a href="/login">Log in</a></div></header>',
  );
  assert.equal(
    withLanguageSwitch(header, "/de/docs/vat", "de"),
    '<header><div class="site-header__end">' +
      '<a class="sk-btn sk-btn--ghost sk-btn--sm" href="/en/docs/vat" hreflang="en" lang="en" data-site-lang="en">English</a>' +
      '<a href="/login">Log in</a></div></header>',
  );
  // The address goes into markup: escaped.
  assert.match(withLanguageSwitch(header, '/a"b<c&d', "en"), /href="\/de\/a&quot;b&lt;c&amp;d"/);
});
