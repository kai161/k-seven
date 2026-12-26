import assert from "node:assert/strict";
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 840 } });
  p.setDefaultTimeout(9500);
  const issues = [];
  p.on("pageerror", (e) => issues.push(e.message));
  await p.goto("http://127.0.0.1:4173/zh/");
  const current = () =>
    p.locator("[data-img]:visible").getAttribute("data-img");
  const started = Date.now();
  assert.equal(await current(), "wall");
  for (const id of ["bund", "army", "panda", "wall"]) {
    await p.waitForSelector('[data-img="' + id + '"]:visible');
    console.log(id, Date.now() - started);
    assert.equal(await p.locator(".previous").count(), 1);
    await p.waitForSelector(".previous", { state: "detached" });
  }
  await p.click(".rotation");
  await p.mouse.move(10, 10);
  await p.waitForTimeout(6500);
  assert.equal(await current(), "wall");
  await p.click(".rotation");
  await p.waitForSelector('[data-img="bund"]:visible');
  await p.click("header [data-action=share]");
  await p.waitForTimeout(6500);
  assert.equal(await current(), "bund");
  await p.keyboard.press("Escape");
  await p.waitForSelector('[data-img="army"]:visible');
  await p.evaluate(() =>
    window.scrollTo(0, document.documentElement.scrollHeight),
  );
  await p.waitForTimeout(6500);
  assert.equal(await current(), "army");
  assert.deepEqual(issues, []);
  console.log(
    "automatic loop, pause, resume, dialog and off-screen tests passed",
  );
} finally {
  await b.close();
}
