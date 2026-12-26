import fs from "node:fs";
import { createHash } from "node:crypto";
import { pages, languages, locale } from "./locale.js";
import { page, href } from "./pages.js";
const hash = createHash("sha256")
  .update(fs.readFileSync("dist/china.jpg"))
  .digest("hex");
if (hash !== "8ae9c6e7f87105ac923bfb50e80c033c57d3c4a37913bd4f38c5e66113d66fea")
  throw Error(
    "Unexpected national map. Verify the complete original and approval number.",
  );
const template = fs.readFileSync("dist/index.html", "utf8");
const host =
  process.env.SITE_URL ||
  process.env.VERCEL_PROJECT_PRODUCTION_URL ||
  process.env.VERCEL_URL;
const origin = host
  ? new URL(host.includes("://") ? host : "https://" + host).origin
  : "";
const links = [];
for (const lang of languages) {
  const strings = locale(lang).labels;
  if (strings.length !== 68 || strings.some((v) => !v)) throw Error(lang);
  for (const id of pages) {
    const { html, name, description } = page(lang, id);
    const canonical = origin + href(lang, id);
    const indexable = !["saved", "trip"].includes(id);
    const seo = indexable
      ? '<link rel="canonical" href="' +
        canonical +
        '">' +
        [...languages, "x-default"]
          .map(
            (l) =>
              '<link rel="alternate" hreflang="' +
              l +
              '" href="' +
              origin +
              href(l === "x-default" ? "en" : l, id) +
              '">',
          )
          .join("")
      : '<meta name="robots" content="noindex,follow">';
    if (indexable) links.push("<url><loc>" + canonical + "</loc></url>");
    const result = template
      .replace(
        'lang="en"',
        'lang="' + lang + '" dir="' + (lang === "ar" ? "rtl" : "ltr") + '"',
      )
      .replace(
        "<title>China Unfolds</title>",
        `<title>${name} | China Unfolds</title><meta name="description" content="${description}"><meta property="og:title" content="${name} | China Unfolds"><meta property="og:description" content="${description}">${seo}`,
      )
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
if (origin)
  fs.writeFileSync(
    "dist/sitemap.xml",
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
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
