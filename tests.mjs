import test from "node:test";
import assert from "node:assert/strict";
const sample = [
  [3500, 1, "12-02T17:50"],
  [300, 0, "12-02T14:00"],
  [1000, 2, "12-02T11:00"],
  [250, 0, "12-01T21:00"],
  [100, 0, "11-30T21:00"],
  [459, 1, "11-29T11:12"],
].map(([sum, cat, time], id) => ({
  id,
  cat,
  time: "2025-" + time,
  cents: sum * 100,
}));
import { lookup, total, stats, money } from "./model.mjs";
test("Итог за четыре дня", () =>
  assert.deepEqual(stats(sample), { sum: 560900, days: 4, types: [0, 1, 2] }));
test("Питание", () => assert.equal(total(lookup(sample, "", 0)), 65000));
test("Поиск по сумме", () => assert.equal(lookup(sample, "3 500,00", -1)[0].id, 0));
test("Пустой список", () =>
  assert.deepEqual(stats([]), { sum: 0, types: [], days: 0 }));
test("Копейки", () => assert.equal(money(1599), "15,99 ₽"));
