import { serveBuild } from "./static-preview.mjs";
import { testLanguageRouting } from "./test-language.mjs";
import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
import { pages, languages } from "./locale.js";
import { readFileSync, existsSync } from "node:fs";
import { href } from "./pages.js";
const server = await preview({ preview: { host: "127.0.0.1", port: 4280 } });
const base = server.resolvedUrls.local[0];
let browser;
try {
  for (const l of languages)
    for (const id of pages) {
      let s = readFileSync("dist" + href(l, id) + "index.html", "utf8");
      assert(!/class="seasons"|id="scene"|src="\/prints\//.test(s), l + id);
      for (const [, path] of s.matchAll(/href="(\/[^"?#]+)/g))
        assert(
          existsSync("dist" + path + (path.endsWith("/") ? "index.html" : "")),
          path,
        );
      assert(
        s.includes("<main>") && !s.includes("undefined") && !s.includes("NaN"),
        l + id,
      );
    }
  browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "chrome",
  });
  await testLanguageRouting(browser, base);
  for (const [width, lang] of languages.map((l) => [
    l === "en" ? 1280 : l === "zh" ? 390 : 360,
    l,
  ])) {
    const tab = await browser.newPage({
      viewport: { width, height: 870 },
      hasTouch: width < 600,
      isMobile: width < 600,
    });
    if (process.env.STATIC_TEST) await serveBuild(tab, base);
    tab.setDefaultTimeout(4000);
    const errors = [];
    tab.on("pageerror", (e) => errors.push(e.message));
    await tab.addInitScript(() =>
      Object.defineProperty(navigator, "share", { value: undefined }),
    );
    const open = async (id) => {
      await tab.goto(base.slice(0, -1) + href(lang, id));
      await tab.waitForSelector("main");
    };
    await open("home");

    await tab.locator(".backdrop img").evaluate((el) => el.decode());
    if (!process.env.STATIC_TEST) await tab.screenshot({ path: lang + ".png" });
    if (width < 600) {
      await tab.focus("#menu");
      await tab.keyboard.press("Enter");
      assert(await tab.locator("nav").isVisible());
      await tab.keyboard.press("Escape");
      assert(await tab.evaluate(() => document.activeElement.id === "menu"));
    }
    await tab.locator('[data-slide="1"]').click();
    await tab.waitForSelector('[data-img="bund"]:visible');
    await tab.locator(".backdrop img").evaluate((img) => img.decode());
    assert(
      await tab
        .locator(".backdrop img")
        .evaluate((img) => img.currentSrc.includes("bund")),
    );
    await tab.locator(".ts-button").click();
    await tab.waitForURL("**/#atlas");
    await tab.locator('header [data-action="share"]').focus();
    await tab.keyboard.press("Enter");
    await tab.waitForSelector("dialog[open]");
    await tab.keyboard.press("Escape");
    assert(
      await tab.evaluate(
        () => document.activeElement.dataset.action === "share",
      ),
    );
    await tab.locator("#expand").click();
    assert.equal(await tab.locator(".grid a:visible").count(), 145);
    await tab.locator("#expand").click();
    assert.equal(await tab.locator(".grid a:visible").count(), 8);

    const click = (s) => tab.locator(s).first().click();
    const action = (s) => click('[data-action="' + s + '"]');
    const view = (s) => click('[data-view="' + s + '"]');
    if (await tab.locator(".map-panel").isHidden()) await click("#switchMap");
    // The map image loads only when its frame approaches the viewport.
    await tab.locator(".map-panel .frame").scrollIntoViewIfNeeded();
    await tab.waitForFunction(
      () => document.querySelector(".paper img").naturalWidth === 2183,
    );
    assert.equal(await tab.locator(".zone").count(), 34);
    assert(
      await tab.evaluate(
        () =>
          document.documentElement.scrollWidth <= innerWidth &&
          document.querySelector(".paper img").naturalWidth === 2183,
      ),
    );
    for (const [mode, points] of [
      [
        "reset",
        [
          [0, 0],
          [759, 926],
        ],
      ],
      [
        "east",
        [
          [635, 522],
          [649, 491],
          [673, 488],
        ],
      ],
      [
        "south",
        [
          [479, 602],
          [548, 813],
          [605, 699],
        ],
      ],
    ]) {
      await view(mode);
      assert(
        await tab.evaluate((points) => {
          const a = document.querySelector(".frame").getBoundingClientRect(),
            b = document.querySelector(".paper").getBoundingClientRect();
          return points.every(([x, y]) => {
            let u = b.left + (b.width * x) / 760,
              v = b.top + (b.height * y) / 927;
            return (
              u >= a.left - 1 &&
              u <= a.right + 1 &&
              v >= a.top - 1 &&
              v <= a.bottom + 1
            );
          });
        }, points),
        mode,
      );
    }
    await click(".toggle");
    await click('[data-mode="ground"]');
    await tab.waitForFunction(
      () => document.querySelector(".relief canvas")?.width > 300,
      null,
      { timeout: 6000 },
    );
    await click(".reset");
    await click(".toggle");
    await view("east");
    await click('.zone[href*="Taiwan"]');
    await tab.waitForURL("**/Taiwan/");
    await click(".card");
    await tab.waitForURL("**/sun-moon-lake/");
    await action("save");
    await tab.selectOption("#language", lang === "en" ? "zh" : "en");
    await tab.waitForURL(
      "**/" + (lang === "en" ? "zh" : "en") + "/sun-moon-lake/",
    );
    await open("saved");
    await action("share");
    const shared = await tab.locator("textarea").inputValue();
    assert(shared.includes("trip/?stops=sun-moon-lake"), shared);
    const guest = await browser.newPage();
    if (process.env.STATIC_TEST) await serveBuild(guest, base);
    await guest.goto(shared);
    assert.equal(await guest.locator(".stop").count(), 1);
    await guest.close();
    await open("home");
    await tab.fill("input", "九寨沟");
    assert.equal(await tab.locator(".grid a:visible").count(), 3);
    await open("routes");
    await click("article a.dark");
    await tab.waitForSelector(".stop");
    assert.equal(await tab.locator(".stop").count(), 4);
    await action("import");
    await tab.waitForURL("**/saved/");
    assert.equal(await tab.locator(".stop").count(), 5);
    await action("up-1");
    await tab.waitForFunction(() =>
      document.querySelector(".stop a")?.pathname.endsWith("/army/"),
    );
    await action("remove-0");
    await tab.waitForFunction(
      () => document.querySelectorAll(".stop").length === 4,
    );
    assert.deepEqual(errors, []);
    console.log(lang, width, "passed");
    await tab.close();
  }
} finally {
  await browser?.close();
  await server.close();
}
