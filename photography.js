import assets from "./spot-assets.json" with { type: "json" };
import photos from "./photography.json" with { type: "json" };
const context = {
  lake: ["Kanas River", "喀纳斯河"],
  panda: ["Chengdu", "成都"],
  "hulunbuir-grassland": ["Inner Mongolia", "内蒙古"],
  "yalong-bay": ["Sanya", "三亚"],
  shapotou: ["Zhongwei", "中卫"],
};
export function shot(q, lang, title, detail = false) {
  if (q.parent && assets[q[0]]?.photo)
    return `<img class="photo" src="/photos/places/${q[0]}-900.webp" alt="${detail ? title(q) : ""}" decoding="async" ${detail ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
  if (q.parent)
    return `<span class="spot-image" data-photo="${q[0]}"><span>${q[2]}</span></span>`;
  const id = q[0],
    src = "/photos/places/" + id + "-",
    data = photos[id];
  const location = context[id]?.[lang === "zh" ? 1 : 0];
  const sizes = detail
    ? "(max-width:760px) 100vw, 45vw"
    : "(max-width:760px) 46vw, (max-width:1100px) 30vw, 22vw";
  return `<img class="photo" src="${src}760.webp" srcset="${src}420.webp 420w, ${src}760.webp 760w, ${src}1400.webp 1400w" sizes="${sizes}" width="${data.width}" height="${data.height}" style="object-position:50% ${data.focus}%" alt="${detail ? location || title(q) : ""}" decoding="async" ${detail ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
}
export function caption(q, lang) {
  const location = context[q[0]]?.[lang === "zh" ? 1 : 0];
  return location ? `<figcaption>◎ ${location}</figcaption>` : "";
}
