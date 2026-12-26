import { chromium } from "playwright";
import { preview } from "vite";
import fs from "node:fs";
import sharp from "sharp";
const stage = process.argv[2] || "after";
const server = await preview({ preview: { host: "127.0.0.1", port: 4312 } });
const dir = "audit/" + stage;
fs.mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const [name, width, height, lang] of [
    ["desktop", 1440, 960, "en"],
    ["mobile", 390, 844, "zh"],
    ["rtl", 360, 820, "ar"],
  ]) {
    const tab = await browser.newPage({
      viewport: { width, height },
      isMobile: width < 500,
      hasTouch: width < 500,
    });
    for (const id of [
      "home",
      "regions",
      "Taiwan",
      "wall",
      "routes",
      "saved",
      "trip",
    ]) {
      const path =
        server.resolvedUrls.local[0] +
        lang +
        "/" +
        (id === "home" ? "" : id + "/") +
        (id === "trip" ? "?stops=wall,army,panda" : "");
      await tab.goto(path);
      await tab.evaluate(() => document.fonts.ready);
      await tab.evaluate(async () => {
        await Promise.all(
          [...document.images].map((img) => {
            img.loading = "eager";
            return img.decode();
          }),
        );
        await new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        );
      });
      if (id === "home")
        await tab.screenshot({ path: dir + "/" + name + ".png" });
      const shot = await tab.screenshot({ fullPage: true });
      await sharp(shot)
        .resize({ width: width > 500 ? 680 : 320 })
        .webp()
        .toFile(dir + "/" + name + "-" + id + ".webp");
      if (
        await tab.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        )
      )
        console.log("Overflow", name, id);
    }
    await tab.close();
  }
} finally {
  await browser.close();
  await server.close();
}
