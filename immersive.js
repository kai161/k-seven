import { languages } from "./locale.js";
import { icon } from "./ui.js";
const scenes = {
  wall: [
    "mutianyu",
    42,
    "aerial-view-of-great-wall-of-china-at-sunrise-29540574",
  ],
  bund: [
    "shanghai_bund",
    37,
    "drone-footage-of-modern-skyscrapers-in-shanghai-china-16032126",
  ],
};
const words = [
  "360° panorama|360° 实景全景|Panorama 360°|Panorama 360°|Panorama 360°|بانوراما ٣٦٠°|Panorama 360°|360°-Panorama|360° パノラマ|360°-panorama|Panorama 360°|360° 파노라마",
  "Aerial film|航拍|Vista aérea|Vista aérea|Video udara|تصوير جوي|Vue aérienne|Luftaufnahme|空撮|Luchtopname|Ripresa aerea|항공 영상",
  "Great Wall|长城|Gran Muralla|Grande Muralha|Tembok Besar|سور الصين العظيم|Grande Muraille|Große Mauer|万里の長城|Chinese Muur|Grande Muraglia|만리장성",
  "Shanghai|上海|Shanghái|Xangai|Shanghai|شنغهاي|Shanghai|Shanghai|上海|Sjanghai|Shanghai|상하이",
  "Fullscreen|全屏|Pantalla completa|Tela cheia|Layar penuh|ملء الشاشة|Plein écran|Vollbild|全画面|Volledig scherm|Schermo intero|전체 화면",
  "Drag to look around|拖动环顾四周|Arrastra para explorar|Arraste para explorar|Geser untuk melihat sekitar|اسحب للاستكشاف|Faites glisser pour explorer|Zum Umsehen ziehen|ドラッグして見渡す|Sleep om rond te kijken|Trascina per esplorare|드래그하여 둘러보기",
  "Retry|重试|Reintentar|Tentar novamente|Coba lagi|إعادة المحاولة|Réessayer|Erneut versuchen|再試行|Opnieuw|Riprova|다시 시도",
];
export function experience(id, lang, L) {
  if (!Object.hasOwn(scenes, id)) return "";
  const [asset, , video] = scenes[id];
  const [pano, air, wall, city, full, drag, retry] = words.map(
    (s) => s.split("|")[languages.indexOf(lang)],
  );
  return `<section class="tour360" id="tour" data-tour="${id}">
 <div class="tour-tabs"><button data-tour-mode="pano" aria-pressed="true">${pano}</button><button data-tour-mode="video" aria-pressed="false">${id === "wall" ? wall : city} · ${air} 4K</button></div>
 <div class="tour-stage">
 <div class="tour-sphere" aria-label="${pano}"></div>
 <video hidden controls playsinline muted loop preload="none" poster="/immersive/${id}.jpg" aria-label="${air}"></video>
 <button class="tour-start"><img loading="lazy" src="/immersive/${id}-preview.jpg" alt=""><span>${pano} ↻</span></button>
 <div class="tour-actions"><button data-expand aria-label="${full}">${icon("full")}</button><button data-plus aria-label="${L[31]}">+</button><button data-minus aria-label="${L[32]}">−</button></div>
 <div class="tour-quality" hidden><button data-quality="hd">HD</button><button data-quality="4k">4K</button></div>
 <button class="tour-retry" hidden>${retry}</button>
 </div>
 <div class="tour-meta"><small>${drag}</small><a href="https://polyhaven.com/a/${asset}" target="_blank" rel="noopener">Greg Zaal · Poly Haven ↗</a><a hidden href="https://www.pexels.com/video/${video}/" target="_blank" rel="noopener">Pexels ↗</a></div>
 </section>`;
}
export function initExperience() {
  const root = document.querySelector("[data-tour]");
  if (!root) return;
  const find = (s) => root.querySelector(s),
    stage = find(".tour-stage"),
    video = find("video"),
    sphere = find(".tour-sphere"),
    start = find(".tour-start"),
    retry = find(".tour-retry"),
    quality = find(".tour-quality"),
    id = root.dataset.tour;
  let viewer,
    loading,
    failed = false,
    isFilm = false,
    level =
      matchMedia("(max-width:760px)").matches || navigator.connection?.saveData
        ? "hd"
        : "4k";
  function loadPano() {
    if (loading || viewer) return;
    retry.hidden = true;
    loading = true;
    stage.setAttribute("aria-busy", "true");
    start.hidden = false;
    Promise.all([import("pannellum"), import("pannellum/build/pannellum.css")])
      .then(() => {
        const gl = document.createElement("canvas").getContext("webgl");
        const size =
          gl &&
          gl.getParameter(gl.MAX_TEXTURE_SIZE) >= 8192 &&
          !navigator.connection?.saveData
            ? 8192
            : 4096;
        gl?.getExtension("WEBGL_lose_context")?.loseContext();
        viewer = window.pannellum.viewer(sphere, {
          type: "equirectangular",
          panorama: "/immersive/" + id + size + ".webp",
          autoLoad: true,
          showControls: false,
          showFullscreenCtrl: false,
          showZoomCtrl: false,
          compass: false,
          yaw: scenes[id][1],
          hfov: stage.clientWidth < 550 ? 68 : 90,
          minHfov: 35,
          maxHfov: 115,
          friction: 0.22,
          strings: { loadingLabel: "…" },
        });
        viewer.on("load", () => {
          loading = false;
          failed = false;
          stage.removeAttribute("aria-busy");
          start.hidden = true;
          viewer.resize();
        });
        viewer.on("error", onFailure);
      })
      .catch(onFailure);
  }
  function onFailure() {
    loading = false;
    failed = true;
    stage.removeAttribute("aria-busy");
    viewer?.destroy();
    viewer = null;
    start.hidden = true;
    retry.hidden = isFilm;
  }
  function play(q) {
    level = q;
    const time = video.currentTime;
    retry.hidden = true;
    for (const b of quality.children)
      b.setAttribute("aria-pressed", String(b.dataset.quality === q));
    if (video.dataset.q !== q) {
      video.dataset.q = q;
      video.src = "/immersive/" + id + "-" + q + ".mp4";
      if (time) video.currentTime = time;
    }
    video.muted = true;
    video.play().catch(() => {});
  }
  video.onerror = () => {
    if (!isFilm) return;
    if (level === "4k") play("hd");
    else retry.hidden = false;
  };
  for (const b of quality.children) b.onclick = () => play(b.dataset.quality);
  retry.onclick = () => {
    if (isFilm) {
      video.dataset.q = "";
      play(level);
    } else loadPano();
  };
  function select(film) {
    isFilm = film;
    for (const b of root.querySelectorAll("[data-tour-mode]"))
      b.setAttribute(
        "aria-pressed",
        String((b.dataset.tourMode === "video") === film),
      );
    sphere.hidden =
      find(".tour-actions").hidden =
      find("small").hidden =
      find(".tour-meta a").hidden =
        film;
    video.hidden =
      quality.hidden =
      find(".tour-meta a:last-child").hidden =
        !film;
    start.hidden = film || !!viewer || failed;
    retry.hidden = film || !failed;
    if (film) play(level);
    else {
      video.pause();
      loadPano();
      viewer?.resize();
    }
  }
  start.onclick = () => select(false);
  find("[data-tour-mode=pano]").onclick = () => select(false);
  find("[data-tour-mode=video]").onclick = () => select(true);
  find("[data-plus]").onclick = () =>
    viewer ? viewer.setHfov(viewer.getHfov() - 15) : loadPano();
  find("[data-minus]").onclick = () =>
    viewer ? viewer.setHfov(viewer.getHfov() + 15) : loadPano();
  const expanded = (value) => {
    stage.classList.toggle("tour-wide", value);
    document.body.classList.toggle("tour-lock", value);
    viewer?.resize();
  };
  find("[data-expand]").onclick = async () => {
    if (document.fullscreenElement === stage) return document.exitFullscreen();
    if (stage.classList.contains("tour-wide")) return expanded(false);
    try {
      await stage.requestFullscreen();
    } catch {
      expanded(true);
    }
  };
  document.addEventListener("fullscreenchange", () =>
    expanded(document.fullscreenElement === stage),
  );
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && stage.classList.contains("tour-wide"))
      expanded(false);
  });
  new ResizeObserver(() => viewer?.resize()).observe(stage);
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting && video.currentTime > 0) video.pause();
  }).observe(stage);
  if (location.hash === "#tour" || location.hash === "#aerial") {
    root.scrollIntoView({ block: "start" });
    select(location.hash === "#aerial");
  }
}
