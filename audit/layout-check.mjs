import { chromium } from "playwright";
import { languages } from "../locale.js";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
const issues = [];
try {
  const page = await b.newPage();
  page.on("pageerror", (e) => issues.push(e.message));
  for (const lang of languages) {
    await page.goto("http://127.0.0.1:4173/" + lang + "/");
    await page.evaluate(() => document.fonts.ready);
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 840 });
      const result = await page.evaluate(() => {
        const $ = (s) => document.querySelector(s),
          ad = $(".ad-slot");
        ad.hidden = false;
        const h = ad.offsetHeight;
        ad.hidden = true;
        const rect = $(".intro h1").getBoundingClientRect();
        const nav = $("nav");
        return [
          document.documentElement.scrollWidth - innerWidth,
          h,
          rect.left < 0 || rect.right > innerWidth,
          nav.offsetHeight > 80,
        ];
      });
      if (result[0] > 1 || result[1] < 90 || result[2] || result[3])
        issues.push([lang, width, result]);
    }
  }
  await page.locator(".ts-button").focus();
  await page.keyboard.press("Enter");
  await page.waitForURL("**/#atlas");
  await page.locator(".paper img").waitFor();
  await page.locator("#menu").focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Escape");
  assert.equal(await page.evaluate(() => document.activeElement.id), "menu");
  assert.deepEqual(issues, []);
  console.log("60 layouts, ad slots and keyboard passed");
} finally {
  await b.close();
}
