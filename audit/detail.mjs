import { chromium } from "playwright";
import sharp from "sharp";
import assert from "node:assert/strict";
const before = process.argv.includes("--before");
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const [id, width] of [
    ["wall", 1300],
    ["peaks", 390],
    ["bund", 1280],
    ["valley", 390],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height: 850 },
      hasTouch: width < 500,
    });
    p.setDefaultTimeout(9000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto("http://127.0.0.1:4173/zh/" + id + "/#terrain");
    const frame = p.locator(".terrain-view");
    await p.waitForSelector(".terrain-view[data-mode]");
    async function snap(mode) {
      await p.waitForTimeout(250);
      await sharp(await frame.screenshot())
        .resize(Math.min(720, width))
        .jpeg()
        .toFile("audit/" + (before ? "before" : "after") + id + mode + ".jpg");
    }
    if (!before) {
      await p.waitForFunction(
        () => document.querySelector(".view-photo img")?.naturalWidth > 1000,
      );
      await snap("photo");
      await p.click(".relief-zoom button");
      assert(
        await p.evaluate(() =>
          document
            .querySelector(".view-photo img")
            .style.transform.includes("1.5"),
        ),
      );
      await p.click("[data-home]");
    }
    await p.click("[data-mode=satellite]");
    await p.waitForSelector('.terrain-view[data-mode="satellite"]');
    await snap("sat");
    await p.click("[data-top]");
    await snap("top");
    await p.click(".relief-zoom button");
    await snap("zoom");
    assert.deepEqual(errors, []);
    console.log(id, "ok");
    await p.close();
  }
} finally {
  await browser.close();
}
