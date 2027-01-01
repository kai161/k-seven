import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
export function report(csv) {
  const [header, ...lines] = csv.trim().split(/\r?\n/);
  if (header !== "date,visitors" || lines.length < 28)
    throw Error("Expected date,visitors and at least 28 complete daily rows");
  const entries = lines
    .map((line) => {
      const match = /^(\d{4}-\d\d-\d\d),(\d+)$/.exec(line);
      if (!match) throw Error("Invalid CSV row");
      const [, date, count] = match;
      const timestamp = Date.parse(date);
      if (
        !Number.isFinite(timestamp) ||
        new Date(timestamp).toISOString().slice(0, 10) !== date ||
        !Number.isSafeInteger(Number(count))
      )
        throw Error("Invalid date or visitor count");
      return { date, timestamp, count: Number(count) };
    })
    .sort((a, b) => a.timestamp - b.timestamp);
  for (let i = 1; i < entries.length; i++)
    if (entries[i].timestamp - entries[i - 1].timestamp !== 86400000)
      throw Error("Duplicate or missing day");
  const mean = (rows) => rows.reduce((sum, row) => sum + row.count, 0) / 28;
  const current = mean(entries.slice(-28)),
    previous = entries.length >= 56 ? mean(entries.slice(-56, -28)) : null;
  return {
    from: entries.at(-28).date,
    to: entries.at(-1).date,
    dailyMean: current,
    previousDailyMean: previous,
    gap: Math.max(0, 10000 - current),
    meanAtTarget: current >= 10000,
    daily: entries
      .slice(-28)
      .map(({ date, count }) => ({
        date,
        visitors: count,
        atTarget: count >= 10000,
      })),
    daysAtTarget: entries.slice(-28).filter((row) => row.count >= 10000).length,
  };
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  if (!process.argv[2])
    throw Error("Pass a local CSV path. See docs/GROWTH.md");
  console.log(
    JSON.stringify(report(readFileSync(process.argv[2], "utf8")), null, 2),
  );
}
