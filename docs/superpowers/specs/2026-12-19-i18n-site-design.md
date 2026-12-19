# sektar.io in English and German

Date: 2026-12-19. Status: approved. Fork-only (web3-berlin/sektar-marketing-site).

## Intent

The website and its docs are English-only. German visitors should get a German
site and German docs; more languages should only need translation files and
translated pages.

## Goals

1. **Routing**: next-intl with locales `en` (default, no prefix: `/`) and `de`
   (`/de/...`); the first visit is redirected by `Accept-Language`, an explicit
   choice is remembered (next-intl's locale cookie).
2. **Site chrome**: header, footer, navigation, login and download pages use
   `messages/<lang>.json`; a language switch (English / Deutsch) in the header
   keeps the current page.
3. **Home page**: a German version of the home page content.
4. **Docs**: German docs live next to the English ones as
   `docs/de/<slug>.mdx`; a page without a German version shows the English one
   with a short German note that it isn't translated yet. Translate the
   current pages: index, where-sektar-runs, e-invoices, vat. `<Planned />`
   marks carry over unchanged.
5. **New page** `languages` (en + de): Sektar's language setting (Settings →
   Language, default from the browser, English and German), marked
   `<Planned />`, with GAPS.md rows; it is the page the app's language PR
   follows.
6. **SEO**: `<html lang>`, `hreflang` alternates and the sitemap list both
   languages.

## Non-goals

- Translating the design-system HTML beyond what the pages render; more
  languages than English and German.

## Constraints

- Next.js 16 app router; keep existing tests green (`pnpm test`, `pnpm lint`,
  `pnpm typecheck`); existing files keep their formatting (only changed
  lines).
- German register: formal "Sie"; same glossary as the app's design
  (`sektar` repo, `docs/superpowers/specs/2026-12-19-i18n-app-design.md`).
- Docs practice (`docs/README.md`) applies to both languages; GAPS.md stays
  one file.
- No personal or business data in committed files.
- Stacked on `docs/vat`; PR only in the fork.

## Approaches

| | What | Trade-off |
|---|---|---|
| **next-intl (chosen)** | `[locale]` segment + middleware + message files | Standard for the app router; small |
| Next's built-in i18n config | — | Not available in the app router |
| Separate German site | Copy of the site | Two codebases to maintain |
