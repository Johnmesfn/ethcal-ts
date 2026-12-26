import test from "node:test";
import assert from "node:assert/strict";
import {
  addDays,
  createEthDate,
  fasika,
  formatDate,
  fromDate,
  fromGregorian,
  holidays,
  toDate,
  toGregorian,
} from "../src/index.ts";

test("converts known Ethiopian and Gregorian dates both ways", () => {
  const cases = [
    { name: "Enkutatash 2016", eth: { year: 2016, month: 1, day: 1 }, gy: 2023, gm: 9, gd: 12 },
    { name: "Pagume 6 2015 (leap)", eth: { year: 2015, month: 13, day: 6 }, gy: 2023, gm: 9, gd: 11 },
    { name: "Enkutatash 2017", eth: { year: 2017, month: 1, day: 1 }, gy: 2024, gm: 9, gd: 11 },
    { name: "Enkutatash 2018", eth: { year: 2018, month: 1, day: 1 }, gy: 2025, gm: 9, gd: 11 },
    { name: "Enkutatash 2019", eth: { year: 2019, month: 1, day: 1 }, gy: 2026, gm: 9, gd: 11 },
    { name: "Enkutatash 2020", eth: { year: 2020, month: 1, day: 1 }, gy: 2027, gm: 9, gd: 12 },
    { name: "Genna 2016", eth: { year: 2016, month: 4, day: 28 }, gy: 2024, gm: 1, gd: 7 },
    { name: "Genna 2017", eth: { year: 2017, month: 4, day: 29 }, gy: 2025, gm: 1, gd: 7 },
    { name: "Timket 2017", eth: { year: 2017, month: 5, day: 11 }, gy: 2025, gm: 1, gd: 19 },
    { name: "Adwa 2017", eth: { year: 2017, month: 6, day: 23 }, gy: 2025, gm: 3, gd: 2 },
    { name: "Meskel 2017", eth: { year: 2017, month: 1, day: 17 }, gy: 2024, gm: 9, gd: 27 },
    { name: "Gregorian leap day 2024", eth: { year: 2016, month: 6, day: 21 }, gy: 2024, gm: 2, gd: 29 },
  ];

  for (const c of cases) {
    assert.deepEqual(fromGregorian(c.gy, c.gm, c.gd), c.eth, c.name);
    assert.deepEqual(toGregorian(c.eth), { year: c.gy, month: c.gm, day: c.gd }, c.name);
  }
});

test("round-trips 50 years of daily dates", () => {
  const start = Date.UTC(1990, 0, 1);
  const end = Date.UTC(2040, 11, 31);
  const dayMs = 86_400_000;

  for (let ms = start; ms <= end; ms += dayMs) {
    const cur = new Date(ms);
    const eth = fromDate(cur);
    createEthDate(eth.year, eth.month, eth.day);
    assert.equal(toDate(eth).getTime(), cur.getTime());
  }
});

test("validates Ethiopian dates", () => {
  assert.doesNotThrow(() => createEthDate(2015, 13, 6));
  assert.throws(() => createEthDate(2016, 13, 6), RangeError);
  assert.throws(() => createEthDate(2016, 14, 1), RangeError);
});

test("formats dates in English and Amharic", () => {
  const d = { year: 2017, month: 1, day: 1 };
  assert.equal(formatDate(d, "en"), "Meskerem 1, 2017");
  assert.equal(formatDate(d, "am"), "መስከረም 1, 2017");
});

test("computes Fasika accurately", () => {
  const cases = [
    { ethYear: 2015, gy: 2023, gm: 4, gd: 16 },
    { ethYear: 2016, gy: 2024, gm: 5, gd: 5 },
    { ethYear: 2017, gy: 2025, gm: 4, gd: 20 },
    { ethYear: 2018, gy: 2026, gm: 4, gd: 12 },
    { ethYear: 2019, gy: 2027, gm: 5, gd: 2 },
  ];

  for (const c of cases) {
    assert.deepEqual(toGregorian(fasika(c.ethYear)), { year: c.gy, month: c.gm, day: c.gd });
  }
});

test("returns holidays in chronological order including Islamic holidays", () => {
  const list = holidays(2017);
  assert.ok(list.length >= 13);
  assert.ok(list.some((h) => h.estimated === true));
  for (let i = 1; i < list.length; i++) {
    assert.ok(toDate(list[i].date).getTime() >= toDate(list[i - 1].date).getTime());
  }
  assert.deepEqual(addDays({ year: 2015, month: 13, day: 6 }, 1), { year: 2016, month: 1, day: 1 });
});
