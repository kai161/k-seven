import { all as places } from "./spots.js";
import { PNG } from "pngjs";
import fs from "node:fs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
const jobs = places.slice();
fs.mkdirSync("public/relief", { recursive: true });
async function worker() {
  while (jobs.length) {
    const [id, , , , , lon, lat] = jobs.shift();
    const file = "public/relief/" + id + ".bin";
    const zoom = id === "hulunbuir-grassland-hulun-lake" ? 9 : 12;
    if (fs.existsSync(file) && !process.argv.includes(id)) continue;
    const u = ((lon + 180) * 2 ** zoom) / 360,
      v =
        2 ** (zoom - 1) *
        (1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI);
    const x = Math.round(u) - 1,
      y = Math.round(v) - 1;
    const w = 256,
      ox = Math.round(256 * (u - x)) - 128,
      oy = Math.round(256 * (v - y)) - 128;
    const h = new Int16Array(w * w);
    try {
      for (let i = 0; i < 4; i++) {
        const dx = i % 2,
          dy = i >> 1;
        const { stdout } = await promisify(execFile)(
          "curl.exe",
          [
            "-fsSL",
            "--retry",
            "2",
            "--max-time",
            "14",
            "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/" +
              zoom +
              "/" +
              (x + dx) +
              "/" +
              (y + dy) +
              ".png",
          ],
          { encoding: "buffer" },
        );
        const { data } = PNG.sync.read(stdout);
        for (let j = 0; j < 65536; j++) {
          const a = (j % 256) + 256 * dx - ox,
            b = (j >> 8) + 256 * dy - oy;
          if (a >= 0 && b >= 0 && a < w && b < w)
            h[b * w + a] = data[j * 4] * 256 + data[j * 4 + 1] - 32768;
        }
      }
      fs.writeFileSync(file, Buffer.from(h.buffer));
      console.log(id);
    } catch (e) {
      console.error(id, e.message.slice(-70));
    }
  }
}
await Promise.all(Array.from({ length: 6 }, worker));
