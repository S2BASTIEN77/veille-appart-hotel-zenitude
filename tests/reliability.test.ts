import test from "node:test";
import assert from "node:assert/strict";
import { calculateReliability } from "../app/lib/reliability";

test("additionne les cinq critères sur 10", () => {
  assert.equal(calculateReliability({
    author: 1.5,
    date: 2,
    sources: 1.5,
    proposals: 1.5,
    intention: 1,
  }), 7.5);
});

test("refuse une note hors limites", () => {
  assert.equal(calculateReliability({
    author: 3,
    date: 2,
    sources: 1,
    proposals: 1,
    intention: 1,
  }), null);
});

test("retourne À noter lorsque tous les critères ne sont pas disponibles", () => {
  assert.equal(calculateReliability({
    author: Number.NaN,
    date: 2,
    sources: 1,
    proposals: 1,
    intention: 1,
  }), null);
});
