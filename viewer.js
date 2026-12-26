import { photoLabel, photoView } from "./photo-view.js";
import { places } from "./data.js";
import { languages } from "./locale.js";
import { icon } from "./ui.js";
const labels = [
  "Illustrative model|地标示意|Maqueta ilustrativa|Modelo ilustrativo|Model ilustrasi|نموذج توضيحي|Maquette illustrative|Modellansicht|イメージ模型|Schaalmodel|Modello illustrativo|모형도",
  "Satellite|卫星影像|Satélite|Satélite|Satelit|القمر الصناعي|Satellite|Satellit|衛星画像|Satelliet|Satellite|위성",
  "Terrain|地形|Relieve|Relevo|Medan|تضاريس|Relief|Gelände|地形|Terrein|Rilievo|지형",
  "Top view|俯视|Vista superior|Vista superior|Tampak atas|من الأعلى|Vue de dessus|Draufsicht|真上から|Bovenaanzicht|Dall’alto|위에서 보기",
  "Reset|复位|Restablecer|Redefinir|Atur ulang|إعادة ضبط|Réinitialiser|Zurücksetzen|リセット|Herstellen|Ripristina|초기화",
  "Fullscreen|全屏|Pantalla completa|Tela cheia|Layar penuh|ملء الشاشة|Plein écran|Vollbild|全画面|Volledig scherm|Schermo intero|전체 화면",
];
export function controls(canvas, lang, L, id) {
  const [model, sat, ground, top, reset, full] = labels.map(
    (s) => s.split("|")[languages.indexOf(lang)],
  );
  const wrap = canvas.parentElement,
    host = wrap.parentElement;
  const hasModel = ["peaks", "wall", "bund"].includes(id);
  const toolbar = document.createElement("div");
  toolbar.className = "relief-tools";
  toolbar.innerHTML = `<button data-mode="photo" aria-pressed="true">${photoLabel(lang)}</button>${hasModel ? '<button data-mode="model">' + model + "</button>" : ""}<button data-mode="satellite">${sat}</button><button data-mode="ground">${ground}</button><button data-top>${top}</button><button data-screen aria-label="${full}" title="${full}">${icon("full")}</button>`;
  wrap.prepend(toolbar);
  const zoom = document.createElement("div");
  zoom.className = "relief-zoom";
  zoom.innerHTML = `<button aria-label="${L[31]}">${icon("plus")}</button><button aria-label="${L[32]}">${icon("minus")}</button><button data-home title="${reset}" aria-label="${reset}">↺</button>`;
  wrap.append(zoom);
  host.querySelector(".reset").textContent = reset;
  const credit = document.createElement("a");
  credit.className = "sat-credit";
  credit.target = "_blank";
  credit.rel = "noopener";
  credit.hidden = true;
  wrap.append(credit);
  const [, , , , , lon, lat] = places.find((p) => p[0] === id);
  const external = document.createElement("a");
  external.className = "sat-external";
  external.href =
    "https://www.google.com/maps/@?api=1&map_action=map&center=" +
    lat +
    "," +
    lon +
    "&zoom=17&basemap=satellite";
  external.target = "_blank";
  external.rel = "noopener";
  external.textContent = "Google Maps ↗";
  wrap.append(external);
  const screen = toolbar.querySelector("[data-screen]");
  const toggle = (value) => {
    wrap.classList.toggle("immersive", value);
    document.body.classList.toggle("relief-open", value);
    screen.setAttribute("aria-pressed", value);
  };
  screen.onclick = async () => {
    if (document.fullscreenElement === wrap) return document.exitFullscreen();
    if (wrap.classList.contains("immersive")) return toggle(false);
    try {
      await wrap.requestFullscreen();
    } catch {
      toggle(true);
    }
  };
  document.addEventListener("fullscreenchange", () =>
    toggle(document.fullscreenElement === wrap),
  );
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && wrap.classList.contains("immersive"))
      toggle(false);
  });
  return { wrap, toolbar, zoom, credit, hasModel };
}

export function showRelief(canvas, id, name, lang, L) {
  const ui = controls(canvas, lang, L, id);
  const { wrap, toolbar, zoom } = ui;
  const photo = photoView(wrap, id, name, lang);
  const help = wrap.nextElementSibling.querySelector("small");
  const attribution = wrap.nextElementSibling.nextElementSibling;
  const tabs = toolbar.querySelectorAll("[data-mode]");
  const top = toolbar.querySelector("[data-top]");
  let loading,
    engine,
    request = 0;
  function activate(mode) {
    const real = mode === "photo";
    photo.layer.hidden = !real;
    if (real) top.setAttribute("aria-pressed", "false");
    wrap.dataset.mode = mode;
    help.textContent = real ? photoLabel(lang) + " · " + name : L[66];
    attribution.hidden = real || mode === "model";
    tabs.forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.mode === mode)),
    );
  }
  async function switchTo(mode, overhead = false) {
    const ticket = ++request;
    if (mode === "photo") {
      wrap.removeAttribute("aria-busy");
      activate(mode);
      return;
    }
    wrap.setAttribute("aria-busy", "true");
    try {
      loading ??= import("./relief.js").then((m) =>
        m.createTerrain(canvas, id, name, ui),
      );
      engine = await loading;
      if (ticket !== request) return;
      if (!engine.select(mode)) throw Error(mode);
      activate(mode);
      if (overhead) {
        engine.top();
        if (mode === "satellite")
          help.textContent = "Sentinel-2 · 896 × 896 px";
      }
    } catch {
      loading = undefined;
      activate("photo");
      help.textContent = L[67];
    } finally {
      if (ticket === request) wrap.removeAttribute("aria-busy");
    }
  }
  for (const b of tabs) b.onclick = () => switchTo(b.dataset.mode);
  top.onclick = () =>
    switchTo(
      wrap.dataset.mode === "photo" ? "satellite" : wrap.dataset.mode,
      top.getAttribute("aria-pressed") !== "true",
    );
  const active = () => (wrap.dataset.mode === "photo" ? photo : engine);
  zoom.children[0].onclick = () => active().zoom(1.5);
  zoom.children[1].onclick = () => active().zoom(1 / 1.5);
  const reset = () => {
    active().reset();
    activate(wrap.dataset.mode);
  };
  zoom.children[2].onclick = reset;
  activate("photo");
  return reset;
}
