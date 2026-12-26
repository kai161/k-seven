import photos from "./photography.json" with { type: "json" };
import { caption } from "./photography.js";
import { languages } from "./locale.js";
export const photoLabel = (lang) =>
  "Photo|实景|Foto|Foto|Foto|صورة|Photo|Foto|写真|Foto|Foto|사진".split("|")[
    languages.indexOf(lang)
  ];
export function photoView(wrap, id, name, lang) {
  const layer = document.createElement("div");
  layer.className = "view-photo";
  const img = new Image();
  img.alt = name;
  img.draggable = false;
  img.src = "/photos/places/" + id + "-1400.webp";
  const large = new Image();
  large.onload = () => {
    img.src = large.src;
  };
  large.src = "/views/" + id + ".webp";
  layer.append(img);
  const author = document.createElement("div");
  author.className = "view-credit";
  author.innerHTML = caption([id], lang, true);
  if (author.textContent) {
    img.alt = author.textContent;
    layer.append(author);
  }
  wrap.append(layer);
  let x = 0,
    y = 0,
    z = 1;
  const clamp = (v, max) => Math.max(-max, Math.min(max, v));
  function paint() {
    const w = layer.clientWidth,
      h = layer.clientHeight;
    if (!w || !h) return;
    const ratio =
      img.naturalWidth / img.naturalHeight ||
      photos[id].width / photos[id].height;
    const width = Math.max(w, h * ratio),
      height = width / ratio;
    img.style.width = width + "px";
    img.style.height = height + "px";
    x = clamp(x, (width * z - w) / 2);
    y = clamp(y, (height * z - h) / 2);
    img.style.transform =
      "translate(-50%, -50%) translate(" +
      x +
      "px," +
      y +
      "px) scale(" +
      z +
      ")";
  }
  function zoom(factor, px = 0, py = 0) {
    const next = Math.max(1, Math.min(4, z * factor));
    x = px + ((x - px) * next) / z;
    y = py + ((y - py) * next) / z;
    z = next;
    paint();
  }
  function reset() {
    x = y = 0;
    z = 1;
    paint();
  }
  img.onload = paint;
  new ResizeObserver(paint).observe(layer);
  const points = new Map();
  const distance = () => {
    const [a, b] = points.values();
    return b ? Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) : 0;
  };
  layer.onpointerdown = (e) => {
    if (e.target !== img) return;
    layer.setPointerCapture(e.pointerId);
    points.set(e.pointerId, e);
  };
  layer.onpointermove = (e) => {
    const last = points.get(e.pointerId);
    if (!last) return;
    const prev = distance();
    points.set(e.pointerId, e);
    if (prev) zoom(distance() / prev);
    else {
      x += e.clientX - last.clientX;
      y += e.clientY - last.clientY;
      paint();
    }
  };
  layer.onlostpointercapture =
    layer.onpointercancel =
    layer.onpointerup =
      (e) => points.delete(e.pointerId);
  layer.ondblclick = () => (z > 1 ? reset() : zoom(2));
  layer.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      const r = layer.getBoundingClientRect();
      zoom(
        e.deltaY < 0 ? 1.15 : 1 / 1.15,
        e.clientX - r.left - r.width / 2,
        e.clientY - r.top - r.height / 2,
      );
    },
    { passive: false },
  );
  return { layer, zoom, reset };
}
