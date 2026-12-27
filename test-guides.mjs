import assert from "node:assert/strict";
import fs from "node:fs";
import { chromium } from "playwright";
import { serveBuild } from "./static-preview.mjs";
import { key, changes, notify } from "./indexnow.mjs";
import { guidePaths, durations, cityTrips } from "./journeys.js";
import { languages } from "./languages.js";
const { pages, origin } = JSON.parse(fs.readFileSync("dist/indexnow.json"));
assert.equal(fs.readFileSync("dist/" + key + ".txt", "utf8"), key);
const urls = changes({}, pages);
assert.deepEqual(
  urls,
  [
    ...fs
      .readFileSync("dist/sitemap.xml", "utf8")
      .matchAll(/<loc>(.*?)<\/loc>/g),
  ].map((m) => m[1]),
);
assert.deepEqual(changes(pages, pages), []);
assert.deepEqual(
  changes(
    { "/en/a/": "abc", "/en/b/": "d" },
    { "/en/a/": "def", "/en/c/": "g" },
  ),
  ["a", "c", "b"].map((k) => origin + "/en/" + k + "/"),
);
assert.throws(() => changes({}, { "/en/saved/": "x" }));
let batches = [];
await notify(Array(10001).fill(urls[0]), async (url, req) => {
  const payload = JSON.parse(req.body);
  assert.equal(payload.key, key);
  batches.push(payload.urlList.length);
  return { status: 202 };
});
assert.deepEqual(batches, [10000, 1]);
await assert.rejects(
  notify(urls, async () => ({ status: 429 })),
  /429/,
);
const browser = await chromium.launch({ channel: "chrome" });
fs.mkdirSync("audit", { recursive: true });
try {
  const p = await browser.newPage();
  p.setDefaultTimeout(4500);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await serveBuild(p, origin);
  for (const lang of languages) {
    await p.setViewportSize({ width: lang === "en" ? 1360 : 390, height: 840 });
    for (const [i, path] of guidePaths.entries()) {
      await p.goto(origin + "/" + lang + "/" + path + "/");
      await p.waitForSelector(".journal");
      assert.equal(
        await p.locator(".journey-city section").count(),
        durations[i - 1] || 0,
      );
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        p.url(),
      );
      if ((lang === "en" && i === 0) || (lang === "zh" && i === 2))
        await p.screenshot({ path: "audit/guides-" + lang + ".png" });
    }
  }
  await p.selectOption("#language", "en");
  await p.waitForURL("**/en/guides/china-14-days/");
  await p.click(".journey-lead a.dark");
  await p.waitForSelector(".stop");
  assert.equal(await p.locator(".stop").count(), 21);
  await p.click("[data-action=import]");
  await p.waitForURL("**/saved/");
  assert.equal(await p.locator(".stop").count(), 21);
  async function download(selector) {
    const pending = p.waitForEvent("download");
    await p.click(selector);
    return fs.readFileSync(await (await pending).path(), "utf8");
  }
  assert.match(await download("[data-offline]"), /什刹海.*武康路/s);
  for (const lang of languages) {
    await p.setViewportSize({ width: lang === "en" ? 1280 : 360, height: 820 });
    for (const trip of cityTrips) {
      await p.goto(origin + "/" + lang + "/" + trip.path + "/");
      assert.equal(await p.locator(".journey-city section").count(), 3);
      assert.equal(
        await p.locator(".journey-city h3 a").count(),
        trip.days.flat().length,
      );
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        p.url(),
      );
    }
  }
  await p.goto(origin + "/en/guides/beijing-3-days/");
  assert.ok(await p.isDisabled("[data-calendar]"));
  await p.fill("#trip-start", "2028-02-28");
  await p.reload();
  assert.deepEqual(
    await p
      .locator(".journey-city time")
      .evaluateAll((nodes) => nodes.map((n) => n.dateTime)),
    ["2028-02-28", "2028-02-29", "2028-03-01"],
  );
  const ics = await download("[data-calendar]");
  assert.equal(ics.match(/BEGIN:VEVENT/g).length, 3);
  assert.ok(ics.split("\r\n").every((line) => Buffer.byteLength(line) <= 75));
  assert.match(ics, /DTEND;VALUE=DATE:20280302/);
  const txt = await download("[data-offline]");
  assert.match(txt, /2028-02-29.*Great Wall.*慕田峪长城/s);
  await p.screenshot({ path: "audit/city-mobile.png" });
  await p.setViewportSize({ width: 1280, height: 850 });
  await p.locator(".journey-lead img").evaluate(async (img) => {
    await new Promise((resolve) => requestAnimationFrame(resolve));
    await img.decode();
  });
  await p.screenshot({ path: "audit/city-desktop.png" });
  await p.fill("#trip-start", "");
  assert.ok(await p.isDisabled("[data-calendar]"));
  await p.click(".journey-lead a.dark");
  assert.match(await download("[data-offline]"), /故宫.*慕田峪长城/s);
  await p.goto(origin + "/zh/");
  assert.equal(await p.locator(".city-photos a").count(), 4);
  assert.ok(await p.locator(".city-photos img").evaluateAll(images=> images.every(img=>img.height<=img.width)));
  await p.focus(".start-trip");
  await p.keyboard.press("Enter");
  await p.waitForURL("**/zh/guides/");
  await p.fill("#trip-start", "2028-12-30");
  for (const path of [
    ...guidePaths.slice(1),
    ...cityTrips.map((t) => t.path),
  ]) {
    await p.selectOption("#plan-route", path);
    const count = durations[guidePaths.indexOf(path) - 1] || 3;
    assert.equal(await p.locator(".plan-preview li").count(), count);
    assert.equal(
      await p.locator(".plan-preview time").nth(2).getAttribute("datetime"),
      "2029-01-01",
    );
    assert.equal(
      await p.locator(".full-plan").getAttribute("href"),
      "/zh/" + path + "/",
    );
    assert.ok(!p.url().includes("2028"));
  }
  await p.selectOption("#language", "en");
  await p.waitForURL("**/en/guides/**");
  assert.equal(await p.inputValue("#plan-route"), "guides/shanghai-3-days");
  assert.match(
    await download("[data-offline]"),
    /Shanghai.*2029-01-01.*武康路/s,
  );
  assert.match(await download("[data-calendar]"), /DTEND;VALUE=DATE:20290102/);
  await p.click(".full-plan");
  await p.waitForSelector(".journey-city");
  assert.equal(await p.inputValue("#trip-start"), "2028-12-30");
  await p.goto(origin + "/en/routes/?route=invalid");
  assert.equal(await p.inputValue("#plan-route"), "guides/beijing-3-days");
  assert.ok(await p.locator(".plan-photo img").evaluate(img=>img.height<img.width));
  assert.deepEqual(errors, []);
  console.log("Guide pages, saved trip and IndexNow mock tests passed");
} finally {
  await browser.close();
}
