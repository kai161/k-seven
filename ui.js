const icons = {
  calendar: "M4 5h16v16H4zM4 10h16M8 3v4m8-4v4M8 14h2m4 0h2m-8 3h2",
  download: "M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6",
  play: "M7 4l12 8-12 8z",
  pause: "M8 5v14M16 5v14",
  full: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
  map: "M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16m6-14v16",
  share: "M12 16V3m-5 5 5-5 5 5 M5 12H3v9h18v-9h-2",
  heart: "M12 21 4 13C-3 5 7 0 12 7c5-7 15-2 8 6z",
  pin: "M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0M14.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0",
  globe:
    "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20",
  down: "M6 9l6 6 6-6",
  next: "M9 5l7 7-7 7",
  back: "M15 5l-7 7 7 7",
  menu: "M3 6h18M3 12h18M3 18h18",
  search: "M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l6 6",
  tilt: "M2 9l10-6 10 6-10 6zM2 15l10 6 10-6",
  copy: "M8 8h13v13H8zM4 16H3V3h13v1",
  listen: "M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14",
  close: "M5 5l14 14M19 5 5 19",
  up: "M12 20V4m-7 7 7-7 7 7",
  check: "M4 12l5 5L20 6",
  minus: "M5 12h14",
  plus: "M5 12h14M12 5v14",
};
export const icon = (key) =>
  `<svg class="ico ${key}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[key]}"/></svg>`;
export const btn = (action, label, cls = "", glyph = "") =>
  `<button class="${cls}" data-action="${action}">${glyph ? icon(glyph) : ""}${label}</button>`;
export const heroSet = (id) =>
  [760, 1280, 1920, 2560, 3840]
    .map((w) => "/photos/" + id + w + ".webp " + w + "w")
    .join(", ");
export function photo(id, alt = "", priority = false) {
  return `<img class="photo" src="/photos/${id}760.webp" srcset="${priority ? heroSet(id) : `/photos/${id}760.webp 760w, /photos/${id}1800.webp ${id === "wall" ? 1800 : 1600}w`}" sizes="${priority ? "(max-width:760px) 840px, 100vw" : "(max-width:760px) 100vw, 50vw"}" alt="${alt}" ${priority ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="${priority ? "sync" : "async"}">`;
}
export const slot = (key) =>
  `<aside class="ad-slot" data-placement="${key}" hidden></aside>`;
export const brand = '<strong dir="ltr"><img src="/brand-map.svg" alt="" width=32 height=32>China Unfolds</strong>';
export const alternate = (p, lang) => (lang === "zh" ? p[1] : p[2]);
export const heading = (name, sub = "") =>
  `<div class="heading"><h1>${name}</h1>${sub ? "<p>" + sub + "</p>" : ""}</div>`;
export const row = (...items) =>
  '<div class="row">' + items.join("") + "</div>";

const introduction = [
  "From the Great Wall to the Li River, find places to visit and plan your route.",
  "从长城到漓江，在地图上挑选景点，规划旅行路线。",
  "De la Gran Muralla al río Li, descubre lugares y traza tu ruta.",
  "Da Grande Muralha ao rio Li, escolha os destinos e planeje seu roteiro.",
  "Dari Tembok Besar hingga Sungai Li, pilih tujuan dan susun rute perjalanan.",
  "من سور الصين العظيم إلى نهر لي، اختر وجهاتك وخطّط لمسارك.",
  "De la Grande Muraille à la rivière Li, choisissez vos étapes et tracez votre itinéraire.",
  "Von der Großen Mauer bis zum Li-Fluss. Finde Reiseziele und plane deine Route.",
  "万里の長城から漓江まで、地図で行き先を探して旅のルートを組み立てましょう。",
  "Van de Grote Muur tot de Li. Kies je bestemmingen en plan je route.",
  "Dalla Grande Muraglia al fiume Li, scegli le tappe e pianifica il viaggio.",
  "만리장성에서 리강까지, 지도에서 여행지를 찾고 경로를 계획해 보세요.",
];
export function cover(slides, index, labels, title, region, url) {
  const lead = slides[0];
  return `<section class="hero">
 <div class="backdrop">${photo(lead[0], title(lead), true)}</div>
 <div class="wrap hero-inner"><div class="intro"><h1 class="ts-title">${labels[61]}</h1>
 <p>${introduction[index]}</p><div class="hero-actions"><a class="start-trip" href="${url("guides")}">${icon("calendar")}${labels[40]}</a><a href="#atlas" class="ts-button">${icon("map")}${index === 1 ? "查看全国地图" : labels[24]}</a></div></div>
 <div class="caption"><div aria-live="polite">${slides.map((q, i) => `<a href="${url(q[0])}" data-img="${q[0]}" ${i ? "hidden" : ""}>${icon("pin")}${title(q)} · ${region(q[3])}</a>`).join("")}</div>
 <div class="switch">${slides.map((q, i) => `<button data-slide="${i}" aria-label="${title(q)}" aria-pressed="${!i}"><img src="/photos/${q[0]}-thumb.webp" width="72" height="46" alt=""></button>`).join("")}</div></div></div></section>`;
}

export const placePreview = (q) =>
  `<img class="place-preview" src="/photos/places/${q[0]}-420.webp" loading="lazy" decoding="async" alt="">`;
