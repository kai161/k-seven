import { chromium } from "playwright";
import { languages } from "../locale.js";
import assert from "node:assert/strict";
import sharp from "sharp";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage();
  p.setDefaultTimeout(4500);
  for (const width of [1440, 390]) {
    await p.setViewportSize({ width, height: 900 });
    for (const name of ["", "essentials/entry/", "essentials/budget/"]) {
      await p.goto("http://127.0.0.1:4173/zh/" + name);
      await p.evaluate(() => document.fonts.ready);
      const snap = async (key) =>
        sharp(await p.screenshot())
          .resize(Math.min(width, 860))
          .jpeg()
          .toFile("audit/" + key + width + ".jpg");
      if (!name) {
        await snap("wall-cover");
        await p.click('[data-slide="1"]');
        await p.waitForSelector('[data-img="bund"]:visible');
        await p.waitForTimeout(550);
        await p.evaluate(() =>
          document.querySelector(".backdrop img").decode(),
        );
        await snap("bund-cover");
      } else await snap(name.split("/")[1]);
    }
  }
  for (const lang of languages)
    for (const topic of ["entry", "budget"]) {
      await p.goto(
        "http://127.0.0.1:4173/" + lang + "/essentials/" + topic + "/",
      );
      for (const field of await p
        .locator(".fields input,.fields select")
        .all()) {
        await field.click({ trial: true });
        assert(
          await field.evaluate((el) => {
            const r = el.getBoundingClientRect();
            return (
              r.height >= 44 &&
              r.width <= el.parentElement.clientWidth + 1 &&
              getComputedStyle(el).opacity === "1" &&
              document.elementFromPoint(r.x + 10, r.y + 20) === el
            );
          }),
        );
      }
      if (topic === "entry") {
        await p.selectOption("#nation", { index: 12 });
        await p.selectOption("#passType", { index: 1 });
        await p.selectOption("#purpose", { index: 1 });
        await p.fill("[type=date]", "2027-07-21");
        await p.fill("[type=number]", "12");
        const value = await p.textContent("#visa");
        for (const id of ["nation", "passType", "purpose"])
          assert(value.includes(await p.inputValue("#" + id)));
        assert(value.includes("2027-07-21") && value.includes("12"));
        assert(await p.isVisible(".refs a:last-child"));
        await p.selectOption("#purpose", { index: 0 });
        assert(await p.isHidden(".refs a:last-child"));
      } else {
        await p.fill("#daily", "100");
        await p.fill("#days", "3");
        await p.fill("#rail", "50");
        await p.selectOption("#currency", "EUR");
        await p.fill("#rate", "0.2");
        assert(
          (await p.textContent("#total")).includes("350") &&
            (await p.textContent("#total")).includes("EUR"),
        );
      }
    }
} finally {
  await b.close();
}
console.log("form checks passed");
