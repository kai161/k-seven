import { readFileSync } from "node:fs";
import { languages, pages } from "../locale.js";
import { href } from "../pages.js";
import { allGuides } from "../journeys.js";
import assert from "node:assert/strict";
for (const lang of languages) {
  const html = new Map(
    pages
      .filter((k) => !["saved", "trip"].includes(k))
      .map((k) => {
        const path = href(lang, k);
        return [path, readFileSync("dist" + path + "index.html", "utf8")];
      }),
  );
  const depth = new Map([[href(lang, "home"), 0]]);
  const inbound = new Map(),
    missing = new Set();
  for (const [path, n] of depth) {
    const source = html.get(path);
    const body = source.split("<main>")[1].split("</main>")[0];
    for (const [, link] of source.matchAll(/<a\b[^>]*?href="([^"]+)"/g)) {
      const u = new URL(link, "https://local" + path);
      if (u.origin !== "https://local" || !html.has(u.pathname)) continue;
      if (!depth.has(u.pathname)) depth.set(u.pathname, n + 1);
      if (
        u.hash &&
        !html.get(u.pathname).includes('id="' + u.hash.slice(1) + '"')
      )
        missing.add(u.pathname + u.hash);
      if (path !== u.pathname && body.includes('href="' + link + '"')) {
        if (!inbound.has(u.pathname)) inbound.set(u.pathname, new Set());
        inbound.get(u.pathname).add(path);
      }
    }
  }
  console.log(
    lang,
    depth.size,
    "public pages, max clicks",
    Math.max(...depth.values()),
    "missing static anchors",
    missing.size,
    [...missing].slice(0, 3),
  );
  assert.equal(depth.size, html.size);
  assert.deepEqual([...missing], []);
  if (lang === "en")
    for (const k of allGuides) {
      const path = href(lang, k);
      console.log(
        k,
        depth.get(path),
        inbound.get(path)?.size || 0,
        html.get(path).match(/<title>(.*?)<\/title>/)[1],
      );
    }
}
