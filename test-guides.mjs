import assert from "node:assert/strict";
import fs from "node:fs";
import { chromium } from "playwright";
import { serveBuild } from "./static-preview.mjs";
import { key, changes, notify } from "./indexnow.mjs";
import { guidePaths, durations } from "./journeys.js";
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
  assert.deepEqual(errors, []);
  console.log("Guide pages, saved trip and IndexNow mock tests passed");
} finally {
  await browser.close();
}
