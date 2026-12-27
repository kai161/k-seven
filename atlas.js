import { searchIndex } from "./place-search.js";
import { normalize } from "./discovery.js";
import { all, spotText } from "./spots.js";
import { locale, languages } from "./locale.js";
import { translate } from "./travel-text.js";
import { icon } from "./ui.js";
import { visitInfo } from "./visit.js";
import { shot } from "./photography.js";

const tags = [
  "nature",
  "history",
  "cities",
  "wildlife",
  "food",
  "culture",
  "towns",
  "adventure",
  "photo",
  "gems",
  "beach",
];
const popular = [0, 1, 8, 4, 30, 7, 2, 5, 6, 16, 29, 26, 3];
const themes = [
  "178",
  "078",
  "15",
  "08",
  "3",
  "078",
  "568",
  "08",
  "28",
  "07",
  "28",
  "15",
  "156",
  "08",
  "15",
  "07",
  "18",
  "158",
  "08",
  "078",
  "258",
  "079",
  "17",
  "15",
  "15",
  "289",
  "0a",
  "28",
  "078",
  "15",
  "15",
  "08",
  "079",
  "07",
  "28",
  "15",
];
const presets = ["first", "iconic", "season", "gems"];
const paths = [
  "M2 19 9 5l4 8 3-5 6 11H2Z",
  "M2 9l10-6 10 6H2m3 3v6m7-6v6m7-6v6M2 21h20",
  "M3 21V8h7v13m0-18h10v18H2m12-13h2m-2 5h2",
  "M12 11c4 0 10 10 4 9l-4-1-4 1c-6 1 0-9 4-9M4 9v1m5-6v2m6-2v2m5 3v1",
  "M3 11a9 9 0 0 0 18 0H3m6 10h6m-4-14 8-5m-4 5 7-3",
  "M3 6h18l-3 11H6zm5-3h8M12 17v5",
  "M2 11l10-8 10 8M5 10v11h14V10m-9 11v-7h4v7",
  "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M16 8l-2 6-6 2 2-6z",
  "M2 7h5l2-3h6l2 3h5v13H2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
  "M2 9l5-6h10l5 6-10 12zM2 9h20",
  "M2 19q4-3 10 0t10 0M4 11q9-15 16 0H4m8 0v7",
];
export function atlasHead(lang, L) {
  const t = translate(lang);
  return `<div class="atlas-head"><h2>${t("discover")}</h2><div class="interest"><button data-tag="">${L[14]}</button>${tags.map((k, i) => `<button data-tag="${k}"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="${paths[i]}"/></svg>${L[15 + i] && i < 3 ? L[15 + i] : t(k)}</button>`).join("")}</div></div>
 <div class="explore"><label class="lookup">${icon("search")}<input type="search" placeholder="${L[9]}" aria-label="${L[9]}"></label>
 <div class="presets">${presets.map((k) => `<button data-preset="${k}">${k === "first" ? L[19] : t(k)}</button>`).join("")}</div>
 <div class="match"><strong aria-live="polite"></strong><button id="clear">${t("clear")}</button><button id="switchMap">${icon("map")}${L[0]}</button></div>
 <div class="results"></div><div class="match"><button id="more"></button><a href="/${lang}/regions/">${L[60]} ↗</a></div></div>`;
}
// Approximate conic projection fitted to the graticule on the 760 x 927 sheet.
function point(p) {
  const a = (((p[5] - 105) * Math.PI) / 180) * 0.58,
    r = 1190 - (p[6] - 35) * 14.7;
  return [(417 + r * Math.sin(a)) / 760, (369 + r * Math.cos(a) - 1190) / 927];
}
export function startAtlas(lang, setupMap, mark, observe) {
  const { labels: L, title, desc, region } = locale(lang),
    t = translate(lang),
    $ = (s) => document.querySelector(s);
  const panel = $(".map-panel"),
    frame = $(".frame"),
    input = $(".lookup input"),
    list = $(".results"),
    params = new URLSearchParams(location.search);
  const selected = new Set(
    tags.filter((k) => params.get("interests")?.split(",").includes(k)),
  );
  let preset = presets.find((k) => k === params.get("collection")) || "",
    limit = 5,
    shown = [],
    view,
    active,
    locked = false,
    timer;
  input.value = params.get("q") || "";
  const season = String(Math.floor(((new Date().getMonth() + 10) % 12) / 3));
  const index = searchIndex(lang);
  const items = all.map((p, i) => {
    const root = p.parent ? all.find((q) => q[0] === p.parent) : p;
    const summary = visitInfo(lang, root[0], L, true);
    const type = p.parent
      ? ["15", "28", "08", "25", "15", "07"][p.k]
      : themes[i];
    const keys = [...type].map((n) => tags[parseInt(n, 16)]);
    if (/夜市|锦里|宽窄巷|伊達邵|河坊街|东西巷/.test(p[2]))
      keys.unshift("food");
    if (/古镇|古村|宏村|西递|禾木村/.test(p[2])) keys.unshift("towns");
    if (/大东海|天涯海角/.test(p[2])) keys.unshift("beach");
    if (/秋沙鸭/.test(p[2])) keys.unshift("wildlife");
    if (/沙坡尾|白沙古镇|双林寺|甘棠湖|黑龙潭/.test(p[2])) keys.unshift("gems");
    const name = title(p),
      place = region(p[3]);
    return {
      p,
      i,
      name,
      place,
      keys,
      xy: point(p),
      summary,
      time: p.parent
        ? spotText(p, languages.indexOf(lang))[2]
        : summary.duration,
      search: index.matches[i],
      rank: popular.includes(i) ? popular.indexOf(i) : 100 + i,
    };
  });
  const popup = document.createElement("aside");
  popup.className = "peek";
  popup.hidden = true;
  panel.append(popup);
  const pins = document.createElement("div");
  pins.className = "pins";
  frame.append(pins);
  const layers = document.createElement("button");
  layers.type = "button";
  layers.className = "layer-switch";
  const hideLabel =
    "Hide places|隐藏景点|Ocultar lugares|Ocultar locais|Sembunyikan tempat|إخفاء الأماكن|Masquer les lieux|Orte ausblenden|スポットを隠す|Plaatsen verbergen|Nascondi luoghi|명소 숨기기".split(
      "|",
    )[languages.indexOf(lang)];
  const showLabel =
    "Show places|显示景点|Mostrar lugares|Mostrar locais|Tampilkan tempat|إظهار الأماكن|Afficher les lieux|Orte einblenden|スポットを表示|Plaatsen tonen|Mostra luoghi|명소 표시".split(
      "|",
    )[languages.indexOf(lang)];
  let pinsEnabled = true;
  layers.textContent = hideLabel;
  panel.querySelector(".islands").prepend(layers);
  layers.onclick = () => {
    close();
    pinsEnabled = !pinsEnabled;
    layers.textContent = pinsEnabled ? hideLabel : showLabel;
    draw(view);
  };
  function highlight(i) {
    for (const b of document.querySelectorAll("[data-spot]"))
      b.classList.toggle("lit", +b.dataset.spot === i);
  }
  function close() {
    clearTimeout(timer);
    popup.hidden = true;
    locked = false;
    active = null;
    highlight(-1);
  }
  function draw(v) {
    view = v;
    const { w, h, z, x, y, tilt } = v,
      boxes = [];
    layers.hidden = tilt;
    pins.hidden = tilt || !pinsEnabled;
    if (pins.hidden) return;
    const frag = document.createDocumentFragment();
    const candidates = active
      ? [active, ...shown.filter((o) => o !== active)]
      : shown;
    for (const item of candidates) {
      if (boxes.length >= Math.round((w < 350 ? 5 : 10) * z)) break;
      const [u, v] = item.xy,
        a = u * w * z + x,
        b = v * h * z + y;
      if (a < 6 || a > w - 6 || b < 6 || b > h - 6) continue;
      const width = Math.min(
        128,
        Math.max(
          64,
          24 +
            [...item.name].reduce(
              (s, c) => s + (/[\u3000-\uffff]/.test(c) ? 12 : 7),
              0,
            ),
        ),
      );
      const left = Math.max(0, Math.min(w - width, a - width / 2));
      const top = [b - 40, b + 2, b - 71, b + 33].find(
        (t) =>
          t > 0 &&
          t + 36 < h &&
          !boxes.some(
            ([l, r, d]) =>
              left < r + 3 && left + width > l - 3 && Math.abs(t - d) < 40,
          ),
      );
      if (
        top === undefined ||
        boxes.some((box) => Math.hypot(a - box[3], b - box[4]) < 14)
      )
        continue;
      boxes.push([left, left + width, top, a, b]);
      const btn = document.createElement("button");
      btn.className = "pin-label";
      btn.dataset.spot = item.i;
      btn.dir = lang === "ar" ? "rtl" : "ltr";
      btn.title = item.name;
      btn.setAttribute("aria-label", item.name);
      btn.style.cssText = `left:${left}px;top:${top - 3}px;width:${width}px;--cx:${a - left}px;--cy:${b - top + 3}px`;
      btn.innerHTML = `<span>${item.name}</span><i></i>`;
      frag.append(btn);
    }
    pins.replaceChildren(frag);
    if (active) highlight(active.i);
  }
  const focus = setupMap(draw);
  const favorite = (i) =>
    `<button class="heart-btn" data-key="${items[i].p[0]}" data-action="save">${icon("heart")}</button>`;
  function preview(item, lock) {
    clearTimeout(timer);
    if (lock && shown.indexOf(item) >= limit) {
      limit = shown.indexOf(item) + 1;
      renderList();
      mark();
    }
    active = item;
    locked = lock;
    const { i, p, name, place, summary, time } = item;
    popup.innerHTML = `<button class="exit" aria-label="${L[12]}">${icon("close")}</button>${shot(p, lang, title)}<div><small>${place} · ${p[2]}</small><h3><a href="/${lang}/${p[0]}/">${name} ↗</a></h3><p>${desc(p)}</p><strong>${time} · ${summary.when}</strong><div class="match">${favorite(i)}<button class="dark" data-action="add" data-key="${p[0]}">${t("add")}</button></div></div>`;
    popup.hidden = false;
    popup.classList.toggle(
      "right-pane",
      item.xy[0] * view.w * view.z + view.x < view.w / 2,
    );
    popup.querySelector(".exit").onclick = close;
    highlight(i);
    mark();
    observe();
    if (lock) {
      const match = list.querySelector('[data-spot="' + i + '"]');
      if (match)
        list.scrollTop +=
          match.getBoundingClientRect().top - list.getBoundingClientRect().top;
    }
  }
  function locate(item) {
    showMap();
    requestAnimationFrame(() => {
      active = item;
      focus(...item.xy);
      preview(item, true);
      if (matchMedia("(max-width: 800px)").matches)
        panel.scrollIntoView({ block: "center" });
    });
  }
  function render(change = false) {
    close();
    const query = normalize(input.value);
    const score = (item) => item.keys.filter((k) => selected.has(k)).length;
    shown = items
      .filter(
        (o) =>
          o.search(query) &&
          (!selected.size || score(o)) &&
          (!preset ||
            {
              first: [0, 2, 4, 8, 5, 7].includes(o.i),
              iconic: o.rank < 100,
              gems: o.keys.includes("gems"),
              season: o.summary.seasons.includes(season),
            }[preset]),
      )
      .sort((a, b) => score(b) - score(a) || a.rank - b.rank);
    for (const b of document.querySelectorAll("[data-tag]"))
      b.setAttribute(
        "aria-pressed",
        b.dataset.tag ? selected.has(b.dataset.tag) : !selected.size && !preset,
      );
    for (const b of document.querySelectorAll("[data-preset]"))
      b.setAttribute("aria-pressed", b.dataset.preset === preset);
    $(".match strong").textContent = shown.length
      ? L[47] + " · " + shown.length
      : L[26];
    renderList();
    if (!shown.length)
      index.recover(list, input, query, () => {
        selected.clear();
        preset = "";
      });
    if ($("#find input").value !== input.value) {
      $("#find input").value = input.value;
      $("#find input").dispatchEvent(new Event("input"));
    }
    syncMap(change, query);
  }
  function renderList() {
    list.innerHTML = shown
      .slice(0, limit)
      .map(
        ({ i, p, name, place, time, keys }) =>
          `<div data-spot="${i}"><button class="locate">${shot(p, lang, title)}<span><small>${place} · ${time}</small><b>${name}</b><em>${desc(p)}</em><small>${keys
            .slice(0, 2)
            .map((k) => (tags.indexOf(k) < 3 ? L[15 + tags.indexOf(k)] : t(k)))
            .join(" · ")}</small></span></button>${favorite(i)}</div>`,
      )
      .join("");
    $("#more").hidden = shown.length <= 5;
    $("#more").textContent =
      limit >= shown.length ? L[12] : L[14] + " (" + shown.length + ") +";
  }
  function syncMap(change, query) {
    if (change) {
      const url = new URL(location.href);
      for (const [key, val] of Object.entries({
        q: input.value,
        interests: [...selected].join(","),
        collection: preset,
      }))
        val ? url.searchParams.set(key, val) : url.searchParams.delete(key);
      url.hash = "atlas";
      history.replaceState(null, "", url);
    }
    mark();
    observe();
    if (query && shown.length)
      focus(...shown[0].xy, shown.length === 1 ? 4 : 2);
    else focus(0.5, 0.5, 1);
  }
  $("#atlas").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const { tag, preset: k } = b.dataset;
    if (tag !== undefined || k || b.id === "clear") {
      limit = 5;
      if (k) preset = preset === k ? "" : k;
      else if (tag)
        selected.has(tag) ? selected.delete(tag) : selected.add(tag);
      else {
        selected.clear();
        preset = "";
        if (b.id === "clear") input.value = "";
      }
      render(true);
    } else if (b.matches(".pin-label")) {
      if (locked && active?.i === +b.dataset.spot) close();
      else preview(items[b.dataset.spot], true);
    } else if (b.matches(".locate"))
      locate(items[b.parentElement.dataset.spot]);
    else if (b.id === "more") {
      limit = limit < shown.length ? items.length : 5;
      render();
    } else if (b.id === "switchMap") {
      const on = $("#atlas").classList.toggle("mapping");
      b.innerHTML = icon(on ? "menu" : "map") + (on ? t("list") : L[0]);
      close();
      if (on && input.value && shown.length) focus(...shown[0].xy, 3);
    }
  };
  input.oninput = () => {
    limit = 5;
    render(true);
  };
  input.onkeydown = (e) => {
    if (e.key === "Enter" && shown.length) locate(shown[0]);
  };
  pins.onpointerover = (e) => {
    const b = e.target.closest("button");
    if (!b || locked || e.pointerType === "touch") return;
    clearTimeout(timer);
    timer = setTimeout(() => preview(items[b.dataset.spot], false), 180);
  };
  pins.onpointerleave = () => {
    clearTimeout(timer);
    if (!locked) timer = setTimeout(close, 450);
  };
  popup.onpointerenter = () => clearTimeout(timer);
  popup.onpointerleave = () => {
    if (!locked) timer = setTimeout(close, 300);
  };
  list.onpointerover = (e) => {
    const b = e.target.closest("[data-spot]");
    if (b) highlight(+b.dataset.spot);
  };
  list.onpointerleave = () => highlight(active?.i);
  document.addEventListener("pointerdown", (e) => {
    if (!e.target.closest(".peek,.pin-label")) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });
  new ResizeObserver(() => {
    if (frame.clientWidth && frame.clientWidth !== view.w) {
      if (active) focus(...active.xy);
      else if (input.value && shown.length) focus(...shown[0].xy, 3);
      else focus(0.5, 0.5, 1);
    }
  }).observe(frame);
  if (location.hash === "#atlas") showMap();
  function showMap() {
    $("#atlas").classList.add("mapping");
    $("#switchMap").innerHTML = icon("menu") + t("list");
  }
  window.addEventListener("hashchange", () => {
    if (location.hash === "#atlas") showMap();
  });
  render();
}
