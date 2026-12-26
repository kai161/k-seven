import fs from "node:fs";
import sharp from "sharp";
const jobs = Object.entries(JSON.parse(fs.readFileSync("photography.json")));
fs.mkdirSync("public/views", { recursive: true });
async function worker() {
  while (jobs.length) {
    const [slug, { url }] = jobs.shift();
    const id = url.match(/-(\d+)\/$/)[1],
      dest = "public/views/" + slug + ".webp";
    if (fs.existsSync(dest)) continue;
    try {
      const res = await fetch(
        "https://images.pexels.com/photos/" +
          id +
          "/pexels-photo-" +
          id +
          ".jpeg?auto=compress&cs=tinysrgb&w=2560&q=88",
        { signal: AbortSignal.timeout(80000) },
      );
      if (!res.ok) throw Error(res.status);
      const info = await sharp(await res.arrayBuffer())
        .rotate()
        .resize({
          width: 3200,
          height: 3840,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 89 })
        .toFile(dest);
      console.log(slug, info.width, info.height);
    } catch (e) {
      console.log(slug, e.message);
    }
  }
}
await Promise.all(Array.from({ length: 3 }, worker));
