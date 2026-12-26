import fs from "node:fs";
import sharp from "sharp";
import { all } from "./spots.js";
import { lookup } from "./spot-source.js";
const manifest = "spot-assets.json",
  assets = fs.existsSync(manifest) ? JSON.parse(fs.readFileSync(manifest)) : {};
const get = async (url) => {
  const r = await fetch(url, {
    signal: AbortSignal.timeout(16000),
    headers: {
      "User-Agent": "ChinaUnfolds/1.0 (local travel guide asset preparation)",
    },
  });
  if (!r.ok) throw Error(String(r.status));
  return r;
};
if (!process.argv.includes("--audit")) {
  try {
    await import("./terrain-hd.mjs");
  } catch (e) {
    console.warn(e.message);
  }
}
let photos = 0,
  terrain = 0;
const report = [];
for (const p of all) {
  const id = p[0],
    path =
      "public/photos/places/" + id + (p.parent ? "-900" : "-760") + ".webp",
    dem = "public/relief/" + id + ".bin";
  const item = (assets[id] ??= {});
  if (p.parent && !fs.existsSync(path) && !process.argv.includes("--audit")) {
    try {
      const a = (await (await get(lookup(p))).json()).query.pages[0],
        c = a.coordinates?.[0];
      if (
        !a.thumbnail ||
        a.pageprops?.disambiguation !== undefined ||
        !c ||
        Math.hypot(c.lon - p[5], c.lat - p[6]) > 0.15
      )
        throw Error("No matching photo");
      const img = sharp(
        Buffer.from(await (await get(a.thumbnail.source)).arrayBuffer()),
      );
      const meta = await img.metadata();
      if (meta.width < 360 || meta.height < 200) throw Error("Small image");
      fs.writeFileSync(
        path,
        await img
          .resize({ width: 900, withoutEnlargement: true })
          .webp()
          .toBuffer(),
      );
      item.source = a.thumbnail.source;
    } catch (e) {
      console.warn(id, e.cause?.code || e.message);
    }
  }
  item.photo = false;
  if (fs.existsSync(path))
    try {
      await sharp(path).raw().toBuffer();
      item.photo = true;
      photos++;
    } catch {}
  item.terrain = false;
  if (fs.existsSync(dem)) {
    const v = new Int16Array(new Uint8Array(fs.readFileSync(dem)).buffer);
    item.terrain =
      v.length === 65536 &&
      v.every((x) => x >= -500 && x <= 9000) &&
      v.some((x) => x !== v[0]);
    if (item.terrain) terrain++;
  }
  report.push([id, p[2], item.photo, item.terrain].join(","));
}
fs.writeFileSync(manifest, JSON.stringify(assets, null, 2));
fs.writeFileSync(
  "spot-coverage.csv",
  "id,name,photo,terrain\n" + report.join("\n"),
);
console.log({ photos, terrain, total: all.length });
if (photos !== all.length || terrain !== all.length) process.exitCode = 1;
