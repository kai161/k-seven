import { chromium } from "playwright";
import fs from "node:fs";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({ viewport: { width: 1440, height: 740 } });
  p.on("pageerror", console.log);
  await p.setContent(
    '<body style="margin:0"><div id="p" style="width:100vw;height:100vh"></div></body>',
  );
  await p.addStyleTag({ path: "node_modules/pannellum/build/pannellum.css" });
  await p.addScriptTag({ path: "node_modules/pannellum/build/pannellum.js" });
  for (const [id, yaw] of [
    ["wall", 42],
    ["bund", 37],
  ]) {
    const url =
      "data:image/webp;base64," +
      fs
        .readFileSync("public/immersive/" + id + "8192.webp")
        .toString("base64");
    await p.evaluate(
      ({ url, yaw }) =>
        new Promise((resolve, reject) => {
          const v = (window.v = window.pannellum.viewer("p", {
            type: "equirectangular",
            panorama: url,
            autoLoad: true,
            showControls: false,
            yaw,
            hfov: 90,
          }));
          v.on("load", () => resolve(true));
          v.on("error", reject);
        }),
      { url, yaw },
    );
    await p.waitForTimeout(650);
    await p.screenshot({
      path: "public/immersive/" + id + "-preview.jpg",
      quality: 88,
    });
    await p.evaluate(() => window.v.destroy());
  }
} finally {
  await b.close();
}
