import assert from "node:assert/strict";
import fs from "node:fs";
import { chromium } from "playwright";
import { serveBuild } from "./static-preview.mjs";

const browser = await chromium.launch({ channel: "chrome" });
const base = "http://localhost:4173/";
try {
  for (const [width, lang] of [
    [1280, "en"],
    [375, "zh"],
    [360, "ar"],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height: 840 },
      isMobile: width < 600,
      hasTouch: width < 600,
    });
    await serveBuild(p, base);
    p.setDefaultTimeout(4000);
    const errors = [];
    p.on("pageerror", (err) => errors.push(err.message));
    const go = (path) => p.goto(base + lang + "/" + path);
    const fits = async () =>
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        p.url(),
      );
    const save = async (selector) => {
      const download = p.waitForEvent("download");
      await p.click(selector);
      return fs.readFileSync(await (await download).path(), "utf8");
    };
    await go("");
    for (const [name, num] of [
      ["Temple of Heaven", 1],
      ["Summer Palace", 1],
      ["Mutianyu Great Wall", 1],
      ["Xi'an", 5],
      ["Xī’ān", 5],
      ["Terracotta Warriors", 1],
    ]) {
      await p.fill(".lookup input", name);
      assert.equal(await p.locator(".results .locate").count(), num, name);
      assert.equal(
        await p.locator("#find .destination:not([hidden])").count(),
        num,
        name,
      );
    }
    await p.fill(".lookup input", "forbidden ctiy");
    await p.click(".results .retry-search");
    assert.equal(await p.locator(".results .locate").count(), 1);
    await fits();
    await go("guides/");
    await p.selectOption("#plan-route", "guides/xian-3-days");
    await p.click("[data-guide-save]");
    await p.reload();
    assert.equal(
      await p.getAttribute("[data-guide-save]", "aria-pressed"),
      "true",
    );
    await go("saved/");
    assert.equal(await p.locator(".route-library a").count(), 1);
    await p.click(".route-library a");
    await p.click(".journey-lead .dark");
    await p.waitForSelector(".saved .resume a", { state: "visible" });
    assert.equal(await p.locator(".saved .resume a").count(), 1);
    await go("trip/?stops=army,wall");
    assert.equal(await p.locator(".saved .resume a").count(), 0);
    await go("");
    await p.waitForSelector(".resume a");
    await p.click("[data-dismiss]");
    await p.reload();
    assert(await p.isHidden(".resume"));
    await go("saved/");
    await p.click(".route-library button");
    assert(await p.isHidden(".route-library"));
    await fits();
    await go("guides/");
    await p.selectOption("#plan-route", "guides/beijing-3-days");
    await p.fill("#trip-start", "2027-01-01");
    await p.click("[data-pocket]");
    await p.selectOption("#pocket select", "2");
    assert.match(await p.innerText("#pocket b"), /慕田峪/);
    const html = await save("#pocket .dark");
    assert.match(html, /2027-01-03/);
    await p.keyboard.press("Escape");
    assert(await p.isHidden("#pocket"));
    await go("essentials/language/");
    const pack = await save("[data-pack]");
    for (const [content, count] of [
      [html, 5],
      [pack, 10],
    ]) {
      await p.context().setOffline(true);
      await p.setContent(content);
      assert.equal(await p.locator("section").count(), count);
      assert.equal(await p.locator("script,[src]").count(), 0);
      await fits();
      await p.context().setOffline(false);
    }
    await go("trip/?stops=army,wall");
    await p.click("[data-pocket]");
    assert.match(await p.innerText("#pocket b"), /兵马俑/);
    await fits();
    await go("guides/");
    await p.selectOption("#plan-route", "guides/china-14-days");
    await p.click(".budget-link");
    await p.waitForSelector("#budget-back");
    assert.equal(await p.inputValue("#days"), "14");
    await p.fill("#daily", "10.50");
    await p.fill("#people", "2");
    await p.fill("#rail", "50");
    await p.fill("#shared", "30");
    assert.match(await p.innerText("#total"), /424/);
    assert.match(await p.innerText("#parts"), /212/);
    await p.fill("#days", "2.5");
    assert(await p.isDisabled("#save-budget"));
    await p.fill("#days", "14");
    await p.fill("#rate", "0.15");
    await p.selectOption("#currency", "EUR");
    assert.equal(await p.inputValue("#rate"), "");
    await p.reload();
    assert.match(await save("#save-budget"), /424/);
    assert(!p.url().includes("10.50"));
    await fits();
    await p.click("#clear-budget");
    await p.reload();
    assert.equal(await p.inputValue("#daily"), "");
    assert.equal(await p.inputValue("#days"), "14");
    await go("guides/");
    await p.click(".prep-link");
    await p.waitForSelector("#checklist");
    assert.equal(await p.locator(".task-row a").count(), 12);
    await p.click('.task-row a[href*="/payments/"]');
    await p.waitForSelector(".task-footer");
    await p.check(".task-footer input");
    assert.match(await p.innerText("[data-prep-count]"), /1 \/ 12/);
    assert.match(await p.getAttribute("[data-next-task]", "href"), /internet/);
    await fits();
    await p.click("[data-next-task]");
    await p.waitForSelector(".task-footer");
    await p.check(".task-footer input");
    await go("guides/");
    assert.equal(await p.innerText("[data-prep-count]"), "2 / 12");
    await go("essentials/");
    for (const el of await p.locator("[data-task]").all()) await el.check();
    await go("essentials/apps/");
    assert(await p.isHidden("[data-next-task]"));
    await go("essentials/");
    await p.click("[data-reset]");
    assert.equal(await p.getAttribute("progress", "value"), "0");
    await fits();

    assert.deepEqual(errors, []);
    await p.close();
    console.log(width, lang, "passed");
  }
} finally {
  await browser.close();
}
