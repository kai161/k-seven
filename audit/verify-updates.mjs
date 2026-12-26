import { chromium } from "playwright";
import sharp from "sharp";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  const t = await b.newPage({ viewport: { width: 1440, height: 900 } });
  t.setDefaultTimeout(4500);
  t.on("pageerror", (e) => console.log(e.message));
  t.on("console", (e) => {
    if (e.type() === "error") console.log(e.text().slice(-350));
  });
  await t.goto("http://127.0.0.1:4173/zh/");
  await t.locator(".frame").hover();
  await t.mouse.wheel(0, -260);
  await t.waitForSelector(".frame.zoom");
  await t.click("[data-full]");
  await t.waitForSelector(".map-panel.expanded");
  await t.click("[data-full]");
  await t.waitForSelector(".map-panel:not(.expanded)");
  console.log("wheel, fullscreen OK");
  await t.locator("#find").evaluate((el) => el.scrollIntoView());
  await t.waitForTimeout(300);
  await sharp(await t.screenshot())
    .resize(800)
    .toFile("audit/cards.jpg");
  await t.locator(".favorite").first().click();
  await t.click('nav a[href$="/saved/"]');
  await t.waitForSelector(".stop");
  await t.goBack();
  console.log("saved OK");
  await t.click(".toggle");
  await t.click('[data-mode="satellite"]');
  await t.waitForSelector(".landmark:not(:empty)");
  await t.waitForTimeout(500);
  await sharp(await t.locator(".terrain-view").screenshot())
    .resize(800)
    .toFile("audit/hd.jpg");
  await sharp(await t.locator("canvas").screenshot())
    .resize(960, 620)
    .webp()
    .toFile("audit/terrain.webp");
  await t.setViewportSize({ width: 3840, height: 2160 });
  for (const i of [0, 1, 2, 3]) {
    await t.click('[data-slide="' + i + '"]');
    await t.waitForSelector('[data-slide="' + i + '"][aria-pressed="true"]');
    await t.waitForFunction(() =>
      document.querySelector(".backdrop img").currentSrc.includes("3840"),
    );
    console.log(
      await t.locator(".backdrop img").evaluate((el) => el.currentSrc),
    );
  }
} finally {
  await b.close();
}
