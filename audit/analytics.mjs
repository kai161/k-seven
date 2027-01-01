import assert from "node:assert/strict";
import { build } from "vite";
import { chromium } from "playwright";

// Check Vercel's runtime injection locally, without contacting its collection endpoint.
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const env of ["production", "preview", ""]) {
    process.env.VITE_VERCEL_ENV = env;
    process.env.VITE_GROWTH_EVENTS = "true";
    const result = await build({
      logLevel: "silent",
      build: { write: false, copyPublicDir: false },
    });
    const files = new Map(
      result.output.map((item) => ["/" + item.fileName, item]),
    );
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    let loads = 0;
    await page.route("**/*", async (route) => {
      const path = new URL(route.request().url()).pathname;
      if (path === "/_vercel/insights/script.js") {
        loads++;
        return route.fulfill({
          contentType: "text/javascript",
          body: "window.analyticsLoaded = true;",
        });
      }
      if (route.request().isNavigationRequest())
        return route.fulfill({
          contentType: "text/html",
          body: files.get("/index.html").source,
        });
      const f = files.get(path);
      if (f)
        return route.fulfill({
          contentType: f.type === "chunk" ? "text/javascript" : "text/css",
          body: f.code || f.source,
        });
      await route.fulfill({ status: 204 });
    });
    for (const url of [
      "/zh/?q=private#atlas",
      "/en/trip/?stops=wall,panda",
      "/es/army/",
    ]) {
      loads = 0;
      await page.goto("http://127.0.0.1:4173" + url);
      assert.equal(await page.locator("main").count(), 1);
      if (env === "production") {
        await page.waitForFunction(() => window.analyticsLoaded, null, {
          timeout: 4000,
        });
        const path = await page.evaluate(
          () =>
            window.vaq.find(([k]) => k === "beforeSend")[1]({
              url: location.href,
              type: "pageview",
            }).url,
        );
        assert.equal(
          path,
          new URL(url, "http://127.0.0.1:4173").origin + url.split("?")[0],
        );
      }
      assert.equal(loads, env === "production" ? 1 : 0);
    }
    await page.goto(
      "http://127.0.0.1:4173/en/essentials/budget/?route=private-input",
    );
    await page.fill("#daily", "12345.67");
    await page.focus("#days");
    const events = await page.evaluate(() =>
      (window.vaq || [])
        .filter(([type]) => type === "event")
        .map(([, event]) => [event.name, event.data]),
    );
    assert.deepEqual(
      events,
      env === "production"
        ? [["budget_calculated", { lang: "en", page: "essentials/budget" }]]
        : [],
    );
    for (const [id, selector, name] of [
      ["Beijing", ".region-itineraries a", "region_guide_open"],
      ["guides", ".journey-options a", "length_guide_open"],
      ["guides/china-10-days", ".day-ranges a", "guide_city_jump"],
    ]) {
      await page.goto("http://127.0.0.1:4173/en/" + id + "/?q=private");
      await page
        .locator(selector)
        .first()
        .evaluate((a) => {
          a.addEventListener("click", (e) => e.preventDefault());
          a.click();
        });
      assert.deepEqual(
        await page.evaluate(() =>
          (window.vaq || [])
            .filter(([type]) => type === "event")
            .map(([, event]) => [event.name, event.data]),
        ),
        env === "production" ? [[name, { lang: "en", page: id }]] : [],
      );
    }
    assert.deepEqual(errors, []);
    console.log(env || "local", "passed");
    await page.close();
  }
} finally {
  await browser.close();
}
