import { chromium } from "playwright";
import { languages } from "../locale.js";
import sharp from "sharp";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
const base = "http://127.0.0.1:4173/";
const ids = ["wall", "bund", "army", "panda"];
const errors = [];
try {
  for (const [width, height, lang] of [
    [390, 844, "zh"],
    [1440, 900, "en"],
    [320, 710, "fr"],
    [768, 930, "ar"],
    [3840, 2160, "zh"],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height },
      hasTouch: width < 500,
      reducedMotion: "reduce",
    });
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(6000);
    const requests = [];
    p.on("request", (r) => requests.push(r.url()));
    await p.goto(base + lang + "/");
    await p.waitForSelector(".rotation");
    assert.equal(await p.locator("[data-slide]").count(), 4);
    assert(
      !requests.some((x) =>
        /\/(army|bund|panda)\d+\.webp|_vercel\/insights/.test(x),
      ),
    );
    const snap = async (sel, name) =>
      sharp(await p.locator(sel).screenshot())
        .resize(Math.min(820, width))
        .jpeg()
        .toFile("audit/" + name + width + ".jpg");
    for (let i = 0; i < ids.length; i++) {
      await p.click('[data-slide="' + i + '"]');
      await p.waitForSelector('[data-img="' + ids[i] + '"]:visible');
      const src = await p.locator(".backdrop img").evaluate(async (img) => {
        await img.decode();
        return img.currentSrc;
      });
      assert(src.includes(ids[i]));
      if (width === 3840) assert(src.includes("3840"));
      assert.equal(
        await p.locator("[data-img]:visible").getAttribute("href"),
        "/" + lang + "/" + ids[i] + "/",
      );
      assert(
        await p.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            document.querySelector(".caption").getBoundingClientRect().top >=
              document.querySelector(".ts-button").getBoundingClientRect()
                .bottom,
        ),
      );
      if (width < 2000) await snap(".hero", "cover-" + ids[i]);
    }
    await p.locator("header [data-action=share]").click();
    await p.waitForSelector(".share-dialog[open]");
    assert.equal(
      await p.locator(".share-dialog textarea").inputValue(),
      p.url(),
    );
    if (width < 2000) await snap(".share-dialog", "share-");
    await p.keyboard.press("Escape");
    await p.locator('[data-slide="3"]').focus();
    await p.keyboard.press("ArrowRight");
    await p.waitForSelector("[data-img=wall]:visible");
    if (width === 390) {
      const session = await p.context().newCDPSession(p);
      for (const [type, x] of [
        ["touchStart", 310],
        ["touchMove", 142],
        ["touchEnd", 0],
      ])
        await session.send("Input.dispatchTouchEvent", {
          type,
          touchPoints: x ? [{ x, y: 185 }] : [],
        });
      await p.waitForSelector("[data-img=bund]:visible");
    }
    await p.close();
    console.log(width, "OK");
  }
  const s = await browser.newPage({
    permissions: ["clipboard-read", "clipboard-write"],
  });
  s.setDefaultTimeout(6000);
  await s.addInitScript(() =>
    Object.defineProperty(navigator, "share", {
      value: async (payload) => {
        window.shared = payload;
        throw new DOMException("cancel", "AbortError");
      },
    }),
  );
  for (const lang of languages) {
    await s.goto(base + lang + "/");
    await s.click("header [data-action=share]");
    await s.click(".share-dialog [data-native]");
    assert.equal(await s.evaluate(() => window.shared.url), s.url());
    await s.click("[data-action=clipboard]");
    await s.waitForFunction(() =>
      document
        .querySelector("[data-action=clipboard]")
        .textContent.includes("✓"),
    );
    assert.equal(
      await s.evaluate(() => navigator.clipboard.readText()),
      s.url(),
    );
    await s.click("[data-action=close]");
    assert.equal(await s.locator(".share-dialog[open]").count(), 0);
  }
  await s.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", { value: undefined }),
  );
  await s.click("header [data-action=share]");
  await s.click("[data-action=clipboard]");
  assert(
    await s
      .locator("textarea")
      .evaluate(
        (el) => el.selectionEnd === el.value.length && el.selectionStart === 0,
      ),
  );
  assert.deepEqual(errors, []);
  console.log("share sheet, cancel, clipboard, manual copy OK");
} finally {
  await browser.close();
}
