import { chromium } from "playwright";
import sharp from "sharp";
import fs from "node:fs";
const dir = "audit/redesign/" + process.argv[2];
fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ channel: "chrome" });
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    const p = await b.newPage({
      viewport: { width, height },
      deviceScaleFactor: 1,
    });
    p.on("pageerror", (e) => console.log(e.message));
    for (const [lang, slug] of [
      ["zh", ""],
      ["en", "wall"],
      ["zh", "essentials"],
      ["en", "routes"],
      ["zh", "regions"],
      ["en", "saved"],
      ["en", ""],
    ]) {
      await p.goto(
        "http://127.0.0.1:4173/" + lang + "/" + (slug ? slug + "/" : ""),
      );
      await p.evaluate(async () => {
        await document.fonts.ready;
        for (const el of document.querySelectorAll("img[loading=lazy]"))
          if (el.offsetWidth) el.loading = "eager";
      });
      await p.waitForTimeout(300);
      const f = dir + "/" + lang + (slug || "home") + width;
      await p.screenshot({ path: f + ".jpg", quality: 86 });
      if (!slug && width > 800) {
        await p.locator("#atlas").scrollIntoViewIfNeeded();
        await p.waitForFunction(
          () => document.querySelector(".paper img").naturalWidth > 0,
        );
        await p.evaluate(() =>
          window.scrollTo({ top: 0, behavior: "instant" }),
        );
      }
      await sharp(await p.screenshot({ fullPage: true }))
        .resize(width > 500 ? 380 : 185)
        .jpeg()
        .toFile(f + "-all.jpg");
      if (
        await p.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        )
      )
        console.log("overflow", width, slug);
    }
    await p.close();
  }
} finally {
  await b.close();
}
