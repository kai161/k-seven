import fs from "node:fs";
import sharp from "sharp";
import { key } from "./indexnow.mjs";
import { createHash } from "node:crypto";
import { pages, languages, locale } from "./locale.js";
import { page, href } from "./pages.js";
import { pageMetadata } from "./seo.js";
const hash = createHash("sha256")
  .update(fs.readFileSync("dist/china.jpg"))
  .digest("hex");
if (hash !== "8ae9c6e7f87105ac923bfb50e80c033c57d3c4a37913bd4f38c5e66113d66fea")
  throw Error(
    "Unexpected national map. Verify the complete original and approval number.",
  );
const verification =
  process.env.GOOGLE_SITE_VERIFICATION?.trim() ||
  "AZaCfRRnrlIfX7EmqNEB95VoHx_liXTTY4OfK33ogS8";
if (verification && !/^[A-Za-z0-9_-]+$/.test(verification))
  throw Error(
    "GOOGLE_SITE_VERIFICATION must contain only the content value of the HTML tag",
  );
const template = fs
  .readFileSync("dist/index.html", "utf8")
  .replace(
    "</head>",
    verification
      ? `<meta name="google-site-verification" content="${verification}"></head>`
      : "</head>",
  );
// Keep preview and production builds on the same public canonical host.
const host = process.env.SITE_URL?.trim() || "https://china.freetools.best";
const site = new URL(host.includes("://") ? host : "https://" + host);
if (
  site.protocol !== "https:" ||
  site.username ||
  site.password ||
  site.pathname !== "/" ||
  site.search ||
  site.hash
)
  throw Error("Set SITE_URL to the HTTPS origin without a path");
const origin = site.origin;
// Add responsive candidates only to static, lazy-loaded destination cards.
const thumbnails = new Map();
const folder = "/photos/places/";
for (const file of fs
  .readdirSync("dist" + folder)
  .filter((f) => f.endsWith("-900.webp"))) {
  const src = folder + file;
  const image = sharp("dist" + src);
  const { width, height } = await image.metadata();
  if (width <= 420) continue;
  const thumb = src.replace("-900.webp", "-card.webp");
  const output = await image
    .resize({ width: 420 })
    .webp({ quality: 80 })
    .toFile("dist" + thumb);
  if (output.size < fs.statSync("dist" + src).size)
    thumbnails.set(
      src,
      `width="${width}" height="${height}" srcset="${thumb} 420w, ${src} ${width}w" sizes="auto, (max-width: 600px) 100vw, (max-width: 980px) 50vw, 33vw"`,
    );
}
function responsiveCards(html) {
  return html.replace(
    /<img\b[^>]*\bsrc="(\/photos\/places\/[^"]+-900\.webp)"[^>]*>/g,
    (tag, src) =>
      thumbnails.has(src) &&
      tag.includes('loading="lazy"') &&
      !tag.includes("srcset=")
        ? tag.slice(0, -1) + " " + thumbnails.get(src) + ">"
        : tag,
  );
}
const links = [];
const fingerprints = {};
for (const lang of languages) {
  const strings = locale(lang).labels;
  if (strings.length !== 68 || strings.some((v) => !v)) throw Error(lang);
  for (const id of pages) {
    const { html: markup, name } = page(lang, id);
    const html = responsiveCards(markup);
    const canonical = origin + href(lang, id);
    const indexable = !["saved", "trip"].includes(id);
    const seo = pageMetadata(lang, id, name, origin, indexable);
    if (indexable) {
      const main = html.match(/<main>([\s\S]*?)<\/main>/)[1];
      fingerprints[href(lang, id)] = createHash("sha256")
        .update(seo + main)
        .digest("hex");
      const photo = seo.match(/property="og:image" content="([^"]+)"/)?.[1];
      const image =
        photo &&
        photo.includes("/photos/places/") &&
        html.includes(new URL(photo).pathname)
          ? `<image:image><image:loc>${photo}</image:loc></image:image>`
          : "";
      links.push(`<url><loc>${canonical}</loc>${image}</url>`);
    }
    const result = template
      .replace(
        'lang="en"',
        'lang="' + lang + '" dir="' + (lang === "ar" ? "rtl" : "ltr") + '"',
      )
      .replace("<title>China Unfolds</title>", () => seo)
      .replace(
        '<div id="app"></div>',
        () => '<div id="app">' + html + "</div>",
      );
    if (result.includes("undefined") || !result.includes("<main>"))
      throw Error(lang + "/" + id);
    const dir = "dist" + href(lang, id);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(dir + "index.html", result);
    if (lang === "en" && id === "home")
      fs.writeFileSync("dist/index.html", result);
  }
}
fs.writeFileSync("dist/" + key + ".txt", key);
fs.writeFileSync(
  "dist/indexnow.json",
  JSON.stringify({
    origin,
    revision: process.env.VERCEL_GIT_COMMIT_SHA || null,
    pages: fingerprints,
  }),
);
if (origin)
  fs.writeFileSync(
    "dist/sitemap.xml",
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">' +
      links.join("") +
      "</urlset>",
  );
fs.writeFileSync(
  "dist/robots.txt",
  "User-agent: *\nAllow: /\n" +
    (origin ? "Sitemap: " + origin + "/sitemap.xml\n" : ""),
);
console.log(
  pages.length * languages.length +
    " localized pages, " +
    links.length +
    " indexable",
);
