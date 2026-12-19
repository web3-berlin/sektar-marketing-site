import { expect, test } from "@playwright/test";
import { SITE_URL } from "../playwright.config";

// English at /, German under /de: the site's own texts, the language switch,
// and what search engines are told.

test("keeps the English addresses", async ({ page }) => {
  for (const path of ["/", "/docs", "/docs/e-invoices", "/download", "/login"]) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    await expect(page).toHaveURL(new RegExp(`${path === "/" ? "/" : path}$`));
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  }
});

test("serves the site in German under /de", async ({ page }) => {
  await page.goto("/de/download");
  await expect(page.locator("html")).toHaveAttribute("lang", "de");
  await expect(page).toHaveTitle("Download · Sektar");
  await expect(page.getByRole("heading", { level: 1, name: "Sektar herunterladen" })).toBeVisible();
  await expect(page.getByText("Noch zu schreiben")).toBeVisible();
  // The header and footer in German, their links to the German pages.
  const nav = page.locator(".site-nav");
  await expect(nav.getByRole("link", { name: "Doku" })).toHaveAttribute("href", "/de/docs");
  await expect(nav.getByRole("link", { name: "Loslegen" })).toHaveAttribute("href", "/de#start");
  await expect(page.locator(".site-header__login")).toHaveText("Anmelden");
  await expect(page.locator(".site-header__login")).toHaveAttribute("href", "/de/login");
  await expect(page.locator(".site-footer__fine")).toContainText("Anmeldung über Renown");
  // The API keeps its address.
  expect((await page.request.get("/de/api/oauth/callback")).status()).toBe(404);
  // And the real one still answers: 400 without its parameters.
  expect((await page.request.get("/api/oauth/callback")).status()).toBe(400);
});

test("signs in in German", async ({ page }) => {
  await page.goto("/de/login");
  await expect(page).toHaveTitle("Anmelden · Sektar");
  await expect(page.getByRole("heading", { level: 1, name: "Ihr Sektar öffnen" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Weiter mit Renown" })).toBeEnabled();
});

test("serves the home page in German under /de, and in English at /", async ({ page }) => {
  await page.goto("/de");
  await expect(page).toHaveTitle(/Automatisierung für die Büroarbeit/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Local-first-Automatisierung für die Büroarbeit von Selbstständigen.");
  const hero = page.locator(".site-hero");
  await expect(hero.getByRole("link", { name: "Kostenlos starten" })).toHaveAttribute("href", "#start");
  await expect(hero.getByRole("link", { name: "Anmelden" })).toHaveAttribute("href", "/de/login");
  await expect(page.getByRole("heading", { level: 2, name: "Starten Sie so, wie es zu Ihnen passt." })).toBeVisible();
  // The cards the page wires up in the browser are in German too.
  await expect(page.getByRole("link", { name: "In der Cloud nutzen" })).toHaveAttribute("href", "/de/login?want=vetra");
  await expect(page.getByRole("link", { name: "Im Browser öffnen" })).toBeVisible();
  await expect(page.locator("main")).not.toContainText("Start for free");

  // The visit to /de is remembered: forget it to see the English default.
  await page.context().clearCookies();
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Local-first automation for freelance admin.");
  await expect(page.locator(".site-hero").getByRole("link", { name: "Start for free" })).toBeVisible();
});

test("switches language on the same page, and remembers the choice", async ({ browser }) => {
  // A German browser is sent to German pages until the visitor picks English.
  const context = await browser.newContext({ locale: "de-DE" });
  const page = await context.newPage();
  await page.goto("/docs/vat");
  await expect(page).toHaveURL(/\/de\/docs\/vat$/);

  await page.locator("[data-site-lang]").click();
  await expect(page).toHaveURL(/\/docs\/vat$/);
  await expect(page).not.toHaveURL(/\/de\//);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");

  // Remembered: an English page stays English.
  await page.goto("/docs/e-invoices");
  await expect(page).not.toHaveURL(/\/de\//);

  await page.getByRole("link", { name: "Deutsch" }).click();
  await expect(page).toHaveURL(/\/de\/docs\/e-invoices$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "de");
  await context.close();
});

test("the switch follows a page opened from the docs' navigation", async ({ page }) => {
  await page.goto("/de/docs/vat");
  await page.getByRole("navigation", { name: "Dokumentation" }).getByRole("link", { name: "E-Rechnungen" }).click();
  await expect(page).toHaveURL(/\/de\/docs\/e-invoices$/);
  await expect(page.locator("[data-site-lang]")).toHaveAttribute("href", "/en/docs/e-invoices");
});

test("tells search engines about both languages", async ({ page, request }) => {
  await page.goto("/de/docs/vat");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${SITE_URL}/de/docs/vat`);
  const alternate = (lang: string) => page.locator(`link[rel="alternate"][hreflang="${lang}"]`);
  await expect(alternate("en")).toHaveAttribute("href", `${SITE_URL}/docs/vat`);
  await expect(alternate("de")).toHaveAttribute("href", `${SITE_URL}/de/docs/vat`);
  await expect(alternate("x-default")).toHaveAttribute("href", `${SITE_URL}/docs/vat`);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/de/docs/vat</loc>");
  expect(sitemap).toMatch(/hreflang="de" href="[^"]*\/de\/docs\/vat"/);
});

test("serves the docs in German, with German links", async ({ page }) => {
  await page.goto("/de/docs/where-sektar-runs");
  await expect(page.getByRole("heading", { level: 1, name: "Wo Sektar läuft" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Herunterladen" })).toHaveAttribute("href", "/de/download");
  await expect(page.getByText("Diese Seite gibt es noch nicht auf Deutsch.")).toHaveCount(0);
  await page.goto("/de/docs/languages");
  await expect(page.getByRole("heading", { level: 1, name: "Sprachen" })).toBeVisible();
  await page.goto("/de/docs");
  await expect(page.getByRole("link", { name: /Umsatzsteuer/ }).first()).toHaveAttribute("href", "/de/docs/vat");
});
