import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "playwright";
import { highlights } from "../highlights.js";
import { languages } from "../languages.js";
import { places, regions } from "../data.js";
import { extra, spotText } from "../spots.js";
import { serveBuild } from "../static-preview.mjs";

assert.deepEqual(
  Object.keys(highlights).sort(),
  places.map((p) => p[0]).sort(),
);
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "chrome",
});
const base = "http://localhost:4173/";
try {
  const tab = await browser.newPage({
    viewport: { width: 320, height: 780 },
    isMobile: true,
  });
  await serveBuild(tab, base);
  await tab.route(/\.(webp|jpg|mp4|bin)$/, (route) => route.abort());
  for (const [j, lang] of languages.entries()) {
    const read = (id) =>
      readFileSync("dist/" + lang + "/" + id + "/index.html", "utf8");
    const seen = new Set();
    for (const [id] of places) {
      const text = highlights[id][j];
      assert.equal(highlights[id].length, languages.length);
      assert.ok(text?.trim() && !seen.has(text), lang + id);
      seen.add(text);
      assert.equal(
        read(id).match(/class="visit"><div><dt>[^<]+<\/dt><dd>([^<]+)/)?.[1],
        text,
        lang + id,
      );
    }
    for (const id of regions) {
      const first = places.find((p) => p[3] === id);
      assert.ok(read(id).includes(highlights[first[0]][j]), lang + id);
    }
    for (const p of extra) {
      const text = spotText(p, j)[3];
      assert.ok(
        text?.trim() && read(p[0]).includes("<p>" + text + "</p>"),
        lang + p[0],
      );
    }
    const longest = Object.keys(highlights).sort(
      (a, b) => highlights[b][j].length - highlights[a][j].length,
    )[0];
    await tab.goto(base + lang + "/" + longest + "/");
    const dd = tab.locator(".visit dd").first();
    assert.equal(await dd.innerText(), highlights[longest][j]);
    assert.ok(
      await dd.evaluate(
        (el) =>
          el.scrollWidth <= el.clientWidth + 1 &&
          el.scrollHeight <= el.clientHeight + 1 &&
          el.getBoundingClientRect().right <= innerWidth + 1 &&
          el.getBoundingClientRect().left >= -1,
      ),
      lang + longest,
    );
    console.log(
      lang,
      places.length + extra.length,
      "places,",
      regions.length,
      "regions, 320px:",
      longest,
    );
  }
} finally {
  await browser.close();
}
