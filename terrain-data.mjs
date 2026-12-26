import { places } from "./data.js";
import { PNG } from "pngjs";
import fs from "node:fs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
fs.mkdirSync("public/terrain", { recursive: true });
const jobs = places.slice();
async function worker() {
  while (jobs.length) {
    const [id, , , , , lon, lat] = jobs.shift();
    const x = ((lon + 180) * 1024) / 360,
      y = 512 * (1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI);
    const target = "public/terrain/" + id + ".bin";
    if (fs.existsSync(target)) continue;
    try {
      const { stdout } = await promisify(execFile)(
        "curl.exe",
        [
          "-fsSL",
          "--retry",
          "2",
          "--max-time",
          "20",
          "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/10/" +
            Math.floor(x) +
            "/" +
            Math.floor(y) +
            ".png",
        ],
        { encoding: "buffer" },
      );
      const { data } = PNG.sync.read(stdout);
      const values = [Math.round((x % 1) * 127), Math.round((y % 1) * 127)];
      for (let row = 0; row < 256; row += 2)
        for (let col = 0; col < 256; col += 2) {
          const i = (row * 256 + col) * 4;
          values.push(data[i] * 256 + data[i + 1] - 32768);
        }
      fs.writeFileSync(target, Buffer.from(new Int16Array(values).buffer));
      console.log(id);
    } catch (e) {
      console.error(id, e.message.slice(-150));
    }
  }
}
await Promise.all(Array.from({ length: 6 }, worker));
