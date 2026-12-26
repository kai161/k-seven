import { execFileSync } from "node:child_process";
import { mkdirSync, existsSync } from "node:fs";
import sharp from "sharp";
import ffmpeg from "@ffmpeg-installer/ffmpeg";
mkdirSync("public/immersive", { recursive: true });
for (const [id, scene, clip] of [
  ["wall", "mutianyu", 29540574],
  ["bund", "shanghai_bund", 16032126],
]) {
  const dst = "public/immersive/" + id;
  for (const w of [4096, 8192])
    await sharp("sources/" + scene + ".jpg")
      .resize(w)
      .webp({ quality: 92 })
      .toFile(dst + w + ".webp");
  const src = "sources/" + clip + ".mp4";
  const encode = (args) =>
    execFileSync(ffmpeg.path, [
      "-loglevel",
      "error",
      "-y",
      "-ss",
      "2",
      "-i",
      src,
      ...args,
    ]);
  encode(["-frames:v", "1", "-vf", "scale=960:-2", "-q:v", "2", dst + ".jpg"]);
  for (const hd of [true, false]) {
    const out = dst + (hd ? "-hd" : "-4k") + ".mp4";
    if (existsSync(out)) continue;
    encode([
      "-t",
      "12",
      "-an",
      "-vf",
      hd ? "scale=iw/2:ih/2,fps=30" : "fps=30",
      "-c:v",
      "libx264",
      "-threads",
      "4",
      "-preset",
      "veryfast",
      "-crf",
      hd ? "20" : "19",
      "-maxrate",
      hd ? "4000k" : "15500k",
      "-bufsize",
      "16000k",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      out,
    ]);
    console.log(out);
  }
}
