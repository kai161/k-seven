import { chromium } from "playwright";
import { serveBuild } from "./static-preview.mjs";
import assert from "node:assert/strict";
import { languages } from "./locale.js";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const retina = await browser.newPage({
    viewport: { width: 360, height: 800 },
    deviceScaleFactor: 3,
    isMobile: true,
  });
  await serveBuild(retina, "http://localhost:4173/");
  await retina.goto("http://localhost:4173/en/Beijing/");
  const full = retina.locator('.destination[data-slug="wall-jingshan"] img');
  await full.scrollIntoViewIfNeeded();
  await full.evaluate((i) => i.decode());
  assert.match(await full.evaluate((i) => i.currentSrc), /-900\.webp$/);
  await retina.close();
  for (const lang of process.env.ALL_LANGS ? languages : ["en"]) {
    for (const width of [360, 1280]) {
      const p = await browser.newPage({
        viewport: { width, height: 800 },
        isMobile: width < 600,
        hasTouch: width < 600,
      });
      p.setDefaultTimeout(5000);
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      const base = "http://localhost:4173/" + lang + "/";
      await serveBuild(p, base);
      const fits = async () =>
        assert(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
          p.url(),
        );
      await p.goto(base + "guides/beijing-3-days/");
      await fits();
      if (lang === "en")
        console.log(
          width,
          await p.title(),
          await p.innerText("h1"),
          await p.locator(".journey-lead img").evaluate((i) => i.currentSrc),
        );
      await p.click(".journey-lead a[href='#day-2']");
      await p.click("#day-2 h3 a");
      await p.waitForURL("**/wall/");
      await p.goBack();
      await p.reload();
      assert(p.url().endsWith("#day-2"));
      if (lang === "en") {
        assert.match(
          await p.title(),
          /Beijing 3-Day Itinerary for First-Time Visitors/,
        );
        assert.match(await p.innerText("h1"), /Beijing 3-Day Itinerary/);
        await p.goto(base + "essentials/budget/");
        assert.match(await p.innerText("h1"), /Budget Calculator/);
        await fits();
      }
      await p.goto(base + "Beijing/");
      console.log(
        lang,
        width,
        "region routes",
        await p.locator('main a[href*="/guides/"]').count(),
      );
      assert.equal(await p.locator(".region-itineraries a").count(), 4);
      await fits();
      await p.goto(base + "Sichuan/");
      assert.equal(await p.locator(".region-itineraries a").count(), 2);
      await p.click('.region-itineraries a[href*="china-14-days"]');
      await p.waitForURL("**/china-14-days/#day-8");
      assert(await p.isVisible("#day-8"));
      await p.goBack();
      await p.reload();
      await fits();
      await p.goto(base + "guides/");
      console.log("comparison", await p.locator(".pace").count());
      if (lang === "en") {
        await p.click('a[href="#length"]');
        assert.equal(await p.locator(".pace").count(), 3);
      }
      await p.click('.journey-options a[href*="china-10-days"]');
      await p.waitForSelector(".day-ranges");
      assert.equal(await p.locator(".day-ranges a").count(), 3);
      await p.click('.day-ranges a[href="#day-5"]');
      assert(p.url().endsWith("#day-5"));
      await fits();
      await p.goto(base + "Beijing/");
      const photo = p
        .locator('.destination[data-slug="wall-jingshan"] img')
        .first();
      await photo.scrollIntoViewIfNeeded();
      await photo.evaluate((i) => i.decode());
      console.log(
        "photo",
        await photo.evaluate((i) => [i.currentSrc, i.clientWidth]),
      );
      if (width === 360)
        assert.match(await photo.evaluate((i) => i.currentSrc), /-card\.webp$/);
      await fits();

      assert.deepEqual(errors, []);
      await p.close();
    }
  }
} finally {
  await browser.close();
}
