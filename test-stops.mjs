import { readFileSync } from "node:fs";
import { serveBuild } from "./static-preview.mjs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { languages } from "./locale.js";
const b = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "chrome",
});
try {
  const cases = process.env.ALL_LANGS
    ? languages.flatMap((lang) => [
        [lang, 1280],
        [lang, 360],
      ])
    : [
        ["en", 1280],
        ["ar", 360],
      ];
  for (const [lang, width] of cases) {
    const p = await b.newPage({
      viewport: { width, height: 800 },
      isMobile: width < 600,
      hasTouch: width < 600,
    });
    await p.addInitScript(() =>
      Object.defineProperty(navigator, "share", { value: undefined }),
    );
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(4000);
    const base = "http://localhost:4173/" + lang + "/";
    await serveBuild(p, base);
    const go = async (path) => {
      await p.goto(base + path);
      await p.waitForSelector('#nav a[href$="/saved/"] span', {
        state: "attached",
      });
    };
    const count = (s) => p.locator(s).count();
    const fits = async () =>
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        p.url(),
      );
    await go("guides/xian-3-days/");
    await p.click(".journey-lead .dark");
    await p.waitForSelector(".saved .resume a");
    assert.equal(await count(".stop"), 5);
    await fits();
    await p.click(".saved .resume a");
    await p.waitForURL("**/guides/xian-3-days/");
    await p.goBack();
    await p.reload();
    await p.waitForSelector(".saved .resume a");
    await go("trip/?stops=army,unknown,wall");
    assert.equal(await count("[role=alert]"), 1);
    assert.equal(await count(".stop"), 2);
    await fits();
    await go("trip/?stops=unknown");
    assert.equal(await count("[data-action=import]"), 0);
    assert(await p.isVisible("[role=alert]"));
    await go("trip/?stops=army,army,wall");
    await p.reload();
    assert.match(await p.innerText("[role=alert]"), /\(1\)/);
    await p.click("[data-action=import]");
    await p.waitForURL("**/saved/");
    await p.waitForSelector(".stop");
    assert.equal(await count(".stop"), 2);
    await p.click("[data-action=remove-0]");
    await p.waitForFunction(
      () => document.querySelectorAll(".stop").length === 1,
    );
    assert.equal(await count("[data-undo]"), 1);
    await p.reload();
    await p.click("[data-undo]");
    await p.waitForFunction(
      () => document.querySelectorAll(".stop").length === 2,
    );
    assert.match(await p.getAttribute(".stop a", "href"), /army\/$/);
    assert.equal(await count("[data-undo]"), 0);

    assert.equal(await count("[data-action=down-1]"), 0);
    await p.focus("[data-action=down-0]");
    await p.keyboard.press("Enter");
    await p.waitForFunction(() =>
      document.querySelector(".stop a")?.pathname.endsWith("/wall/"),
    );
    await p.waitForSelector(".stop a:focus");
    assert.match(await p.getAttribute(".stop a:focus", "href"), /army\/$/);
    await p.reload();
    await p.waitForSelector(".stop");
    assert.match(await p.getAttribute(".stop a", "href"), /wall\/$/);
    assert.equal(await count(".stop [data-show]"), 2);
    await p.click("[data-pocket]");
    assert.match(await p.innerText("#pocket b"), /慕田峪/);
    await p.keyboard.press("Escape");
    await p.click('[data-show="1"]');
    assert.match(await p.innerText("#pocket b"), /兵马俑/);
    await fits();
    await p.keyboard.press("Escape");
    const download = p.waitForEvent("download");
    await p.click("[data-offline]");
    const txt = readFileSync(await (await download).path(), "utf8");
    assert(
      txt.includes("慕田峪") && txt.indexOf("兵马俑") > txt.indexOf("慕田峪"),
    );
    await go("trip/?stops=army,wall");
    await p.click('[data-show="1"]');
    assert.match(await p.innerText("#pocket b"), /慕田峪/);
    await p.keyboard.press("Escape");
    await fits();
    await go("saved/");
    await p.click("[data-action=remove-0]");
    await p.waitForSelector("[data-undo]");
    const other = lang === "en" ? "zh" : "en";
    await p.selectOption("#language", other);
    await p.waitForURL("**/" + other + "/saved/");
    await p.click("[data-undo]");
    await p.waitForFunction(
      () => document.querySelectorAll(".stop").length === 2,
    );
    assert.match(await p.getAttribute(".stop a", "href"), /wall\/$/);
    await p.evaluate(() => {
      Storage.prototype.setItem = () => {
        throw new Error("quota");
      };
    });
    const alert = p.waitForEvent("dialog");
    p.once("dialog", (dialog) => dialog.dismiss());
    await p.click("[data-action=remove-0]");
    assert.equal((await alert).type(), "alert");
    await p.click(".saved [data-action=share]");
    assert.match(await p.inputValue("textarea"), /stops=wall,army$/);
    console.log(lang, width, "passed");
    assert.deepEqual(errors, []);
    await p.close();
  }
} finally {
  await b.close();
}
