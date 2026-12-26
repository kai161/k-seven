import { chromium } from "playwright";
import { createServer } from "vite";
import assert from "node:assert/strict";
import sharp from "sharp";
import fs from "node:fs";
const isolated = process.argv.includes("--isolated");
const server = isolated
  ? await createServer({
      server: { host: "127.0.0.1", port: 5191 },
      plugins: [
        {
          name: "tour-check",
          configureServer(s) {
            s.middlewares.use((req, res, next) => {
              if (!req.url.startsWith("/zh/")) return next();
              res.setHeader("content-type", "text/html;charset=utf-8");
              res.end(
                `<html><head><meta name="viewport" content="width=device-width"><style>${fs.readFileSync("style.css", "utf8").replace(/@import.*?;/g, "")}</style></head><body><main class="wrap"></main><script type="module">import {experience,initExperience} from "/immersive.js";import "/immersive.css";document.querySelector('main').innerHTML=experience(location.pathname.split('/')[2],'zh',[]);initExperience()</script></body></html>`,
              );
            });
          },
        },
      ],
    })
  : null;
await server?.listen();
const b = await chromium.launch({ channel: "chrome" });
try {
  for (const [id, width] of [
    ["wall", 1280],
    ["bund", 390],
  ]) {
    const p = await b.newPage({
      viewport: { width, height: 820 },
      hasTouch: width < 500,
    });
    p.setDefaultTimeout(15000);
    const errors = [],
      requests = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("response", (r) => {
      if (r.status() >= 400) console.log(r.status(), r.url());
    });
    p.on("request", (r) => requests.push(r.url()));
    await p.goto(
      "http://127.0.0.1:" + (isolated ? 5191 : 4173) + "/zh/" + id + "/",
    );
    await p.waitForSelector(".tour-start");
    assert(
      !requests.some((x) => x.includes("8192.webp") || x.includes(".mp4")),
    );
    await p.click(".tour-start");
    await p.waitForSelector(".tour-start[hidden]", { state: "attached" });
    await p.waitForSelector(".tour-sphere canvas");
    await p.waitForTimeout(550);
    const snap = async (mode) =>
      sharp(await p.locator(".tour360").screenshot())
        .resize(Math.min(width, 720))
        .jpeg()
        .toFile("audit/" + mode + id + ".jpg");
    await snap("tour");
    await p.click("[data-plus]");
    await p.click("[data-expand]");
    await p.waitForSelector(".tour-wide");
    await p.click("[data-expand]");
    await p.click("[data-tour-mode=video]");
    await p.waitForFunction(
      () => document.querySelector(".tour-stage video").currentTime > 0.1,
    );
    await p.click('[data-quality="4k"]');
    await p.waitForFunction(() => {
      const v = document.querySelector(".tour-stage video");
      return (
        Math.max(v.videoWidth, v.videoHeight) === 3840 &&
        !v.paused &&
        v.currentTime > 0.25
      );
    });
    await snap("film");
    await p.click('[data-quality="hd"]');
    await p.waitForFunction(() => {
      const v = document.querySelector(".tour-stage video");
      return Math.max(v.videoWidth, v.videoHeight) === 1920 && !v.paused;
    });
    await p.click("[data-tour-mode=pano]");
    assert(await p.locator(".tour-stage video").evaluate((v) => v.paused));
    assert.deepEqual(errors, []);
    console.log(id, "OK");
    await p.close();
  }
} finally {
  await b.close();
  await server?.close();
}
