import assert from "node:assert/strict";
import { report } from "./growth-report.mjs";
// Synthetic fixtures only. Never checked into a traffic dataset.
const rows = Array.from(
  { length: 56 },
  (_, i) =>
    new Date(Date.UTC(2024, 1, i + 1)).toISOString().slice(0, 10) +
    "," +
    (i < 28 ? 1 : 2),
);
const csv = (lines) => ["date,visitors", ...lines].join("\n");
const r = report(csv(rows.toReversed()));
assert.equal(r.previousDailyMean, 1);
assert.equal(r.dailyMean, 2);
assert.equal(r.gap, 9998);
assert.equal(report(csv(rows.slice(28))).previousDailyMean, null);
for (const invalid of [
  rows.slice(0, 27),
  [...rows, rows[0]],
  rows.filter((_, i) => i !== 18),
  [...rows, "2024-02-30,1"],
  [...rows, "2024-03-28,-1"],
])
  assert.throws(() => report(csv(invalid)));
console.log("Growth report fixtures passed");
