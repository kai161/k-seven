import { chromium } from "playwright";
import fs from "node:fs";
import { languages, pages } from "../locale.js";
import { href } from "../pages.js";
const b = await chromium.launch({ channel: "chrome" });
const log = [];
try {
  await Promise.all(
    [375, 1440].map(async (width) => {
      const p = await b.newPage({ viewport: { width, height: 900 } });
      await p.goto("http://127.0.0.1:4173/zh/regions/");
      await p.evaluate(async () => {
        await document.fonts.ready;
        document.body.innerHTML = '<div id="app"></div>';
        document.head.insertAdjacentHTML(
          "beforeend",
          "<style>*{scroll-behavior:auto!important;transition:none!important}</style>",
        );
      });
      let controls = 0,
        count = 0;
      for (const lang of languages) {
        const routes = pages
          .filter((id) => id !== "home")
          .map((id) => href(lang, id));
        const live = await b.newPage({ viewport: { width, height: 900 } });
        await live.goto("http://127.0.0.1:4173/" + lang + "/");
        await live.waitForSelector("#more");
        await live.locator("#more").click();
        await live.locator("#more").click();
        if (width < 800 && (await live.locator(".map-panel").isHidden()))
          await live.click("#switchMap");
        await live.click(".layer-switch");
        await live.waitForSelector(".pins[hidden]", { state: "attached" });
        const regionMap = await live.locator("#app").innerHTML();
        await live.click(".layer-switch");
        await live.waitForSelector(".pin-label");
        const home = await live.locator("#app").innerHTML();
        await live.close();
        for (let i = 0; i < routes.length; i += 20) {
          const docs = routes.slice(i, i + 20).map((path) => [
            path,
            fs
              .readFileSync("dist" + path + "index.html", "utf8")
              .split('<div id="app">')[1]
              .split("</div></body>")[0]
              .replace(/ (srcset|src)="[^"]*"/g, ""),
          ]);
          if (i === 0)
            docs.push([
              "/" + lang + "/",
              home.replace(/ (srcset|src)="[^"]*"/g, ""),
            ]);
          if (i === 0)
            docs.push([
              "/" + lang + "/#regions",
              regionMap.replace(/ (srcset|src)="[^"]*"/g, ""),
            ]);
          const result = await p.evaluate(
            ({ lang, docs }) => {
              document.documentElement.lang = lang;
              document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
              let n = 0;
              const errors = [];
              for (const [path, html] of docs) {
                document.getElementById("app").innerHTML = html;
                scrollTo(0, 0);
                if (document.documentElement.scrollWidth > innerWidth + 1)
                  errors.push([
                    path,
                    "overflow",
                    document.documentElement.scrollWidth,
                  ]);
                for (const el of document.querySelectorAll(
                  "button,a[href],select,input,summary,[role=button]",
                )) {
                  if (path.endsWith("#regions") && !el.matches(".zone"))
                    continue;
                  if (!el.getClientRects().length || el.disabled) continue;
                  if (el.matches(".zone") && !path.endsWith("#regions"))
                    continue;
                  const css = getComputedStyle(el);
                  if (css.visibility === "hidden") continue;
                  n++;
                  el.scrollIntoView({
                    block: "nearest",
                    inline: "nearest",
                    behavior: "instant",
                  });
                  const r = el.getClientRects()[0],
                    x = r.left + r.width / 2,
                    y = r.top + r.height / 2;
                  const hit = document.elementFromPoint(x, y);
                  if (
                    r.width < 1 ||
                    r.height < 1 ||
                    (+css.opacity === 0 && el.id !== "language") ||
                    !el.contains(hit)
                  )
                    errors.push([
                      path,
                      el.tagName,
                      el.id || el.className || el.textContent.slice(0, 18),
                      hit?.tagName,
                      hit?.className?.baseVal ||
                        String(hit?.className).slice(0, 36),
                    ]);
                }
              }
              return { n, errors };
            },
            { lang, docs },
          );
          count += docs.length;
          controls += result.n;
          for (const item of result.errors) log.push([width, ...item]);
        }
      }
      console.log({ width, count, controls });
    }),
  );
} finally {
  await b.close();
}
fs.writeFileSync("audit/controls.json", JSON.stringify(log));
console.log(log.length, log.slice(0, 4));

if (log.length) process.exitCode = 1;
