import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { languages, pages, locale } from "./locale.js";
import { regions } from "./data.js";
import { all } from "./spots.js";
import { href } from "./pages.js";

const read = (path) => readFileSync("dist/" + path, "utf8");
const robots = read("robots.txt");
const sitemap = robots.match(/^Sitemap: (.+)$/m)?.[1];
const origin = sitemap ? new URL(sitemap).origin : "";
assert.ok(sitemap, "Missing sitemap in robots.txt");
if (!process.env.SITE_URL) assert.equal(origin, "https://china.freetools.best");
assert.equal(existsSync("dist/sitemap.xml"), Boolean(sitemap));
if (sitemap) assert.equal(sitemap, origin + "/sitemap.xml");

const expected = [];
const graph = new Map();
const token = process.env.GOOGLE_SITE_VERIFICATION?.trim();
if (token)
  assert.ok(
    read("index.html").includes(
      `name="google-site-verification" content="${token}"`,
    ),
  );
for (const lang of languages) {
  const { title: placeTitle } = locale(lang);
  const directory = read(lang + "/regions/index.html");
  const listed = [];
  for (const region of regions) {
    const path = href(lang, region);
    const local = all.filter((p) => p[3] === region);
    const entry = directory
      .split('<a class="" href="' + path + '">')[1]
      ?.split("</a>")[0];
    assert.ok(entry?.includes(local.map(placeTitle).join(" · ")), path);
    const html = read(path.slice(1) + "index.html");
    const slugs = Array.from(
      html.matchAll(/data-slug="([^"]+)"/g),
      (m) => m[1],
    );
    assert.deepEqual(
      slugs,
      local.map((p) => p[0]),
      path,
    );
    listed.push(...slugs);
  }
  assert.deepEqual(listed.sort(), all.map((p) => p[0]).sort(), lang);
  const titles = new Set();
  const descriptions = new Set();
  for (const id of pages) {
    const path = href(lang, id);
    const html = read(path.slice(1) + "index.html");
    for (const [, src] of html.matchAll(/srcset="([^"]+-card\.webp) 420w/g))
      assert.ok(existsSync("dist" + src), src);
    const head = html.slice(0, html.indexOf("</head>"));
    if (token)
      assert.ok(
        head.includes(`name="google-site-verification" content="${token}"`),
        path,
      );
    assert.ok(head.includes('<html lang="' + lang + '"'), path);
    assert.equal(html.match(/<h1\b/g)?.length, 1, path);
    const privatePage = id === "saved" || id === "trip";
    assert.equal(head.includes("noindex"), privatePage, path);
    if (privatePage) continue;
    graph.set(
      path,
      Array.from(html.matchAll(/<a\b[^>]*\bhref="(\/[^"?#]*)/g), (m) => m[1]),
    );

    const canonical = origin + path;
    expected.push(canonical);
    const title = head.match(/<title>([^<]+)<\/title>/)?.[1];
    const description = head.match(
      /<meta name="description" content="([^"]+)">/,
    )?.[1];
    assert.ok(title && !titles.has(title), "Missing or repeated title " + path);
    assert.ok(
      description && !descriptions.has(description),
      "Missing or repeated description " + path,
    );
    titles.add(title);
    descriptions.add(description);
    assert.ok(
      head.includes('<link rel="canonical" href="' + canonical + '">'),
      path,
    );
    for (const code of [...languages, "x-default"]) {
      const alt = origin + href(code === "x-default" ? "en" : code, id);
      assert.ok(
        head.includes('hreflang="' + code + '" href="' + alt + '"'),
        path + " " + code,
      );
    }
    if (!origin) continue;
    const data = JSON.parse(
      head.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1],
    );
    assert.equal(data.url, canonical);
    assert.equal(data.inLanguage, lang);
    if (data.mainEntity) {
      const { latitude, longitude } = data.mainEntity.geo;
      assert.ok(Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180, path);
    }
    assert.ok(
      head.includes('property="og:url" content="' + canonical + '"'),
      path,
    );
    assert.ok(
      head.includes('property="og:image" content="' + data.image + '"'),
      path,
    );
    assert.equal(new URL(data.image).origin, origin);
    assert.ok(existsSync("dist" + new URL(data.image).pathname), data.image);
    if (id !== "home") {
      const trail = data.breadcrumb.itemListElement;
      assert.equal(trail.at(-1).item, canonical);
      for (const [i, step] of trail.entries()) {
        assert.equal(step.position, i + 1);
        assert.ok(
          step.name && step.item.startsWith(origin + "/" + lang + "/"),
          path,
        );
        assert.ok(
          existsSync("dist" + new URL(step.item).pathname + "index.html"),
          step.item,
        );
      }
    }
  }
}
const reached = new Set(languages.map((lang) => href(lang, "home")));
for (const path of reached)
  for (const target of graph.get(path))
    if (graph.has(target)) reached.add(target);
for (const path of graph.keys())
  assert.ok(reached.has(path), "Orphan page " + path);
if (sitemap) {
  const images = Array.from(
    read("sitemap.xml").matchAll(
      /<url><loc>([^<]+)<\/loc><image:image><image:loc>([^<]+)<\/image:loc>/g,
    ),
  );
  for (const [, page, image] of images) {
    const path = new URL(image).pathname;
    assert.ok(existsSync("dist" + path), image);
    assert.ok(
      read(new URL(page).pathname.slice(1) + "index.html").includes(path),
      page,
    );
  }
  assert.ok(images.length > 0);
  const urls = Array.from(
    read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g),
    (m) => m[1],
  );
  assert.equal(new Set(urls).size, urls.length);
  assert.deepEqual(urls.sort(), expected.sort());
}
console.log(
  "SEO checks passed for",
  expected.length,
  "public URLs",
  sitemap || "(local build without domain)",
);
