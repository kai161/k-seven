import { chromium } from "playwright";
import sharp from "sharp";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  const t = await b.newPage({ viewport: { width: 1320, height: 900 } });
  t.setDefaultTimeout(10000);
  const errors = [];
  t.on("pageerror", (e) => errors.push(e.message));
  t.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(-300));
  });
  for (const id of ["peaks", "wall", "bund", "valley"]) {
    await t.goto("http://127.0.0.1:4173/zh/" + id + "/#terrain");
    await t.waitForSelector(".terrain-view[data-mode]");
    for (const mode of id === "valley"
      ? ["satellite"]
      : ["model", "satellite", "ground"]) {
      await t.click('button[data-mode="' + mode + '"]');
      await t.waitForSelector('.terrain-view[data-mode="' + mode + '"]');
      await t.waitForTimeout(250);
      await sharp(await t.locator(".terrain-view").screenshot())
        .resize(640)
        .jpeg()
        .toFile("audit/" + id + "-" + mode + ".jpg");
    }
    await t.click("[data-top]");
    await t.locator(".relief-zoom button").first().click();
    await t.click("[data-screen]");
    await t.waitForSelector(".immersive");
    await t.click("[data-screen]");
    await t.click(".reset");
    await t.setViewportSize({ width: 390, height: 844 });
    if (id !== "valley") await t.click('button[data-mode="model"]');
    await t.waitForTimeout(250);
    assert(
      await t.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await t
      .locator(".terrain-view")
      .screenshot({ path: "audit/" + id + "-mobile.png" });
    await t.setViewportSize({ width: 1320, height: 900 });
    console.log(id, errors);
  }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
