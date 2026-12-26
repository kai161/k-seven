// Offline preparation only. The deployed viewer needs no imagery service or key.
import { fromUrl } from "geotiff";
import proj4 from "proj4";
import sharp from "sharp";
import fs from "node:fs";
import { places } from "./data.js";
const dir = "public/satellite";
fs.mkdirSync(dir, { recursive: true });
const jobs = places.filter(
  (p) => !process.argv[2] || process.argv.slice(2).includes(p[0]),
);
const world = 40075016.68558;
async function get([id, , , , , lon, lat]) {
  const dest = dir + "/" + id;
  if (fs.existsSync(dest + ".webp") && !process.argv[2]) return;
  const url = new URL("https://earth-search.aws.element84.com/v1/search");
  url.search = new URLSearchParams({
    collections: "sentinel-2-l2a",
    bbox: [lon - 0.001, lat - 0.001, lon + 0.001, lat + 0.001].join(","),
    limit: "100",
    datetime: "2024-01-01T00:00:00Z/2026-11-30T23:59:59Z",
    query: JSON.stringify({ "eo:cloud_cover": { lt: 12 } }),
  });
  const cache = "sources/stac-" + id + ".json";
  const features = fs.existsSync(cache)
    ? JSON.parse(fs.readFileSync(cache))
    : await (
        await fetch(url, { signal: AbortSignal.timeout(35000) })
      )
        .json()
        .then((r) => r.features);
  if (!features?.length) throw Error("no feature");
  if (!fs.existsSync(cache)) fs.writeFileSync(cache, JSON.stringify(features));
  const score = (f) =>
    f.properties["eo:cloud_cover"] +
    ([5, 6, 7, 8, 9, 10].includes(+f.properties.datetime.slice(5, 7)) ? 0 : 4);
  features.sort((a, b) => score(a) - score(b));
  let tries = 0;
  const old = fs.existsSync(dest + ".json")
    ? JSON.parse(fs.readFileSync(dest + ".json")).id
    : null;
  for (const f of features) {
    if (f.id === old || !f.assets.visual?.["proj:transform"]) continue;
    const zone = f.properties["proj:epsg"] - 32600;
    if (!(zone > 0 && zone <= 60)) continue;
    const utm = proj4(
      "EPSG:3857",
      "+proj=utm +zone=" + zone + " +datum=WGS84 +units=m +no_defs",
    );
    const [x, y] = proj4("EPSG:4326", "EPSG:3857", [lon, lat]);
    const [sx, , left, , , top] = f.assets.visual["proj:transform"];
    function pt(u, v) {
      const [a, b] = utm.forward([
        x + ((u - 0.5) * world) / 4096,
        y - ((v - 0.5) * world) / 4096,
      ]);
      return [(a - left) / sx, (top - b) / sx];
    }
    const corners = [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
    ].map((p) => pt(...p));
    const xx = corners.map((p) => p[0]),
      yy = corners.map((p) => p[1]);
    const rect = [
      Math.floor(Math.min(...xx)),
      Math.floor(Math.min(...yy)),
      Math.ceil(Math.max(...xx)),
      Math.ceil(Math.max(...yy)),
    ];
    if (rect.some((v) => v < 0 || v >= 10980)) continue;
    if (tries++ >= 5) break;
    try {
      const tif = await fromUrl(f.assets.visual.href, { blockSize: 65536 });
      const img = await tif.getImage();
      const pixels = await img.readRasters({ window: rect, interleave: true });
      const size = 896,
        out = Buffer.alloc(size * size * 3);
      let empty = 0,
        white = 0;
      for (let j = 0; j < size; j++) {
        const a = pt(0, j / size),
          b = pt(1, j / size);
        for (let i = 0; i < size; i++) {
          const k =
            3 *
            ((Math.floor(a[1] + ((b[1] - a[1]) * i) / size) - rect[1]) *
              (rect[2] - rect[0]) +
              Math.floor(a[0] + ((b[0] - a[0]) * i) / size) -
              rect[0]);
          const n = 3 * (j * size + i);
          for (let c = 0; c < 3; c++) out[n + c] = pixels[k + c];
          if (!out[n] && !out[n + 1] && !out[n + 2]) empty++;
          if (out[n] > 225 && out[n + 1] > 225 && out[n + 2] > 225) white++;
        }
      }
      if (empty > size * size * 0.001 || white > size * size * 0.14) continue;
      await sharp(out, { raw: { width: size, height: size, channels: 3 } })
        .webp({ quality: 91 })
        .toFile(dest + ".webp");
      fs.writeFileSync(
        dest + ".json",
        JSON.stringify({
          id: f.id,
          date: f.properties.datetime.slice(0, 10),
          source: f.assets.visual.href,
        }),
      );
      console.log(id, f.id);
      return;
    } catch (e) {
      console.log(id, e.message.slice(0, 90));
    }
  }
  throw Error("no coverage");
}
async function worker() {
  while (jobs.length) {
    const p = jobs.shift();
    try {
      await get(p);
    } catch (e) {
      console.error("error", p[0], e.message);
    }
  }
}
await Promise.all(Array.from({ length: 4 }, worker));
