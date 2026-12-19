import test from "node:test";
import assert from "node:assert/strict";
import { headingId } from "./heading-id.ts";

test("spells out German umlauts and ß in a heading's id", () => {
  assert.equal(headingId("Bereit für die E-Rechnung"), "bereit-fuer-die-e-rechnung");
  assert.equal(headingId("Größe, Ärger & Öl"), "groesse-aerger-oel");
});

test("leaves English ids as they were", () => {
  assert.equal(headingId("The E-invoices setting"), "the-e-invoices-setting");
  assert.equal(headingId("Self-hosted Sektar"), "self-hosted-sektar");
  assert.equal(headingId("Selbst gehostetes Sektar"), "selbst-gehostetes-sektar");
});
