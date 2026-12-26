import { art } from "./art.js";
import { places } from "./data.js";
import fs from "node:fs";
fs.mkdirSync("public/prints", { recursive: true });
for (const [i, p] of places.entries()) {
  fs.writeFileSync(
    "public/prints/" + p[0] + ".svg",
    art(i).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" '),
  );
}
