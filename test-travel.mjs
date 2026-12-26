import { chromium } from "playwright";
import assert from "node:assert/strict";
import { serveBuild } from "./static-preview.mjs";
import { languages } from "./locale.js";
import { topics } from "./guide-data.js";
import { mkdirSync } from "node:fs";
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "chrome",
});
const base = "http://127.0.0.1:4173/";
const errors = [];
mkdirSync("audit/travel", { recursive: true });
try {
  const p = await browser.newPage();
  p.setDefaultTimeout(3500);
  p.on("pageerror", (e) => errors.push(e.message));
  await serveBuild(p, base);
  const go = async (route) => {
    await p.goto(base + route);
    await p.waitForSelector("main");
    await p.evaluate(() => document.fonts.ready);
  };
  const shot = (name) =>
    p.screenshot({ path: "audit/travel/" + name + ".png" });
  const fits = async () =>
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      p.url(),
    );
  for (const [width, height] of [
    [1440, 900],
    [1280, 800],
    [768, 1024],
    [390, 844],
    [375, 812],
  ]) {
    await p.setViewportSize({ width, height });
    const mobile = width <= 800;
    await go("en/#atlas");
    await fits();
    if (mobile && (await p.isHidden(".map-panel"))) await p.click("#switchMap");
    await p.waitForSelector(".pin-label");
    if (width === 1440 || width === 390) await shot("atlas-" + width);
    await p.click("[data-tag=wildlife]");
    await p.fill(".lookup input", "panda");
    assert.equal(await p.locator(".pin-label").count(), 1);
    await p.click(".pin-label");
    await p.waitForSelector(".peek");
    await p.click(".peek .heart-btn");
    assert.equal(
      await p.getAttribute(".results .heart-btn", "aria-pressed"),
      "true",
    );
    await p.click(".peek .heart-btn");
    await p.keyboard.press("Escape");
    assert(await p.isHidden(".peek"));
    await p.reload();
    await p.waitForSelector(".results [data-spot]",{state:"attached"});
    assert.equal(await p.inputValue(".lookup input"), "panda");
    if (await p.isHidden(".locate")) await p.click("#switchMap");
    await p.click(".locate");
    await p.click(".peek h3 a");
    await p.waitForURL("**/panda/");
    await fits();
    await p.locator(".practical").evaluate((el) => el.scrollIntoView());
    if (width === 1440) await shot("panda");
    await p.click(".showPhrase");
    await p.waitForSelector("#largeText[open]");
    await p.keyboard.press("Escape");
    const download = p.waitForEvent("download");
    await p.click("[data-download]");
    assert((await download).suggestedFilename().endsWith(".txt"));
    await p.click(".practical [data-action=add]");
    await p.waitForURL("**/saved/");
    assert.equal(await p.locator(".stop").count(), 1);
    await p.evaluate(() => localStorage.clear());
    await go("zh/essentials/");
    await fits();
    await p.locator(".checklist input").first().check();
    await p.selectOption("#language", "en");
    await p.waitForURL("**/en/essentials/");
    assert.equal(await p.locator("progress").getAttribute("value"), "1");
    await p.click("[data-reset]");
    assert.equal(await p.locator("progress").getAttribute("value"), "0");
    if (width === 1440) await shot("essentials");
    console.log(width, "passed");
  }
  for (const lang of languages) {
    for (const key of [
      "#atlas",
      "panda/",
      "essentials/",
      ...topics.map((t) => "essentials/" + t + "/"),
    ]) {
      await go(lang + "/" + key);
      await fits();
      if (key === "essentials/budget/") {
        await p.fill("#daily", "30");
        assert.equal(await p.textContent("#total"), "CNY 210");
      }
      if (key === "essentials/entry/")
        assert((await p.locator("#nation option").count()) > 200);
    }
    console.log(lang, "passed");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
