import fs from "node:fs";
import { pathToFileURL } from "node:url";
import { setTimeout as delay } from "node:timers/promises";
export const key = "f936f8479ef64edf9d996577086673a6";
const origin = "https://china.freetools.best";
const keyLocation = origin + "/" + key + ".txt";
const state = ".indexnow-state.json";
export function changes(previous, current) {
  const paths = Object.keys(current);
  if (!paths.length) throw Error("Empty production manifest");
  return [...new Set([...paths, ...Object.keys(previous)])]
    .map((path) => {
      if (
        !/^\/[a-z]{2}(?:-BR)?\/(?:[a-zA-Z0-9-]+\/)*$/.test(path) ||
        /^\/[^/]+\/(saved|trip)\//.test(path)
      )
        throw Error("Invalid public path " + path);
      return path;
    })
    .filter((p) => current[p] !== previous[p])
    .map((p) => origin + p);
}
export async function notify(urls, send = fetch) {
  for (let i = 0; i < urls.length; i += 10000) {
    const response = await send("https://api.indexnow.org/indexnow", {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(30000),
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: new URL(origin).host,
        key,
        keyLocation,
        urlList: urls.slice(i, i + 10000),
      }),
    });
    if (![200, 202].includes(response.status))
      throw Error("IndexNow HTTP " + response.status);
    console.log(
      "IndexNow HTTP",
      response.status,
      "URLs",
      Math.min(10000, urls.length - i),
    );
  }
}
async function get(url) {
  const response = await fetch(url, {
    redirect: "error",
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw Error(url + " HTTP " + response.status);
  return response.text();
}
async function run() {
  const live = process.argv.includes("--submit");
  let manifest;
  if (live) {
    const sha = process.env.EXPECTED_SHA;
    for (let i = 0; i < (sha ? 20 : 1); i++) {
      try {
        manifest = JSON.parse(
          await get(origin + "/indexnow.json?run=" + Date.now()),
        );
        if (!sha || manifest.revision === sha) break;
      } catch (e) {
        if (!sha || i === 19) throw e;
      }
      if (i === 19)
        throw Error("Commit has not reached production. No notification sent.");
      await delay(15000);
    }
    if (manifest.origin !== origin || (await get(keyLocation)).trim() !== key)
      throw Error("Production host or public key mismatch");
  } else manifest = JSON.parse(fs.readFileSync("dist/indexnow.json", "utf8"));
  const previous = fs.existsSync(state)
    ? JSON.parse(fs.readFileSync(state, "utf8"))
    : {};
  const urls = changes(previous, manifest.pages);
  console.log(live ? "Production" : "Dry run", urls.length, urls.slice(0, 3));
  if (!live || !urls.length) return;
  await notify(urls);
  fs.writeFileSync(state, JSON.stringify(manifest.pages));
  if (process.env.GITHUB_OUTPUT)
    fs.appendFileSync(process.env.GITHUB_OUTPUT, "changed=true\n");
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await run();
