// Dates et montants écrits par le serveur, qui tourne en UTC.
//
//   node --test lib/formatFr.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { ajouterMois, dateFr, jourIsoParis, montantFr } from "./formatFr.ts";

test("le bilan de novembre s'appelle novembre (il commence à 23 h UTC la veille)", () => {
  assert.equal(dateFr("2026-10-31T23:00:00Z", { month: "long", year: "numeric" }), "novembre 2026");
});

test("facture faite à 0 h 30 à Paris : le bon jour, le bon mois, la bonne année", () => {
  assert.equal(dateFr("2026-07-31T22:30:00Z"), "01/08/2026");
  assert.equal(dateFr("2026-12-31T23:30:00Z"), "01/01/2027");
  assert.equal(jourIsoParis("2026-12-31T23:30:00Z"), "2027-01-01");
});

test("autour des changements d'heure", () => {
  assert.equal(dateFr("2026-10-24T22:00:00Z"), "25/10/2026");
  assert.equal(dateFr("2026-10-25T23:00:00Z"), "26/10/2026");
  assert.equal(dateFr("2026-03-28T23:00:00Z"), "29/03/2026");
});

test("montants à la française", () => {
  assert.equal(montantFr(386.1).replace(/\s/g, " "), "386,10 €");
  assert.equal(montantFr(1689.6).replace(/\s/g, " "), "1 689,60 €");
});

test("rappel dans 6 mois : le 31 août donne fin février, pas mars", () => {
  const f = (d) => [d.getFullYear(), d.getMonth() + 1, d.getDate()];
  assert.deepEqual(f(ajouterMois(new Date(2026, 7, 31, 9), 6)), [2027, 2, 28]);
  assert.deepEqual(f(ajouterMois(new Date(2026, 9, 6, 9), 3)), [2027, 1, 6]);
  assert.deepEqual(f(ajouterMois(new Date(2027, 1, 28, 9), 12)), [2028, 2, 28]);
});
