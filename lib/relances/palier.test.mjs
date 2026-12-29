// Quelle relance proposer pour un devis sans réponse.
//
//   node --test lib/relances/palier.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { palierRelance } from "./palier.ts";

const LE = "2026-11-10T08:00:00Z";

test("rien avant 5 jours, la douce à 5, la dernière à 10", () => {
  assert.equal(palierRelance({}, 4), null);
  assert.equal(palierRelance({}, 5), 5);
  assert.equal(palierRelance({ notifie_relance_j5_le: LE }, 7), null);
  assert.equal(palierRelance({ notifie_relance_j5_le: LE }, 10), 10);
});

test("la première n'est jamais partie : la dernière d'abord, puis plus rien", () => {
  assert.equal(palierRelance({}, 12), 10);
  assert.equal(palierRelance({ notifie_relance_j10_le: LE }, 13), null);
});
