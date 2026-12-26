import { names } from "./data.js";
// Interaction coordinates on the unchanged 760 × 927 reference preview.
export const centers = [
  [544, 284],
  [561, 298],
  [537, 315],
  [505, 341],
  [419, 269],
  [607, 251],
  [641, 221],
  [648, 162],
  [624, 402],
  [598, 381],
  [603, 436],
  [571, 401],
  [585, 490],
  [552, 477],
  [577, 346],
  [531, 383],
  [517, 425],
  [505, 474],
  [535, 538],
  [462, 548],
  [477, 606],
  [449, 453],
  [378, 432],
  [439, 492],
  [364, 529],
  [215, 406],
  [467, 373],
  [352, 288],
  [309, 355],
  [442, 334],
  [183, 251],
  [635, 522],
  [542, 561],
  [527, 566],
];
export function mapMarkup(L, region, href) {
  return `<div class="frame"><div class="paper"><img draggable="false" fetchpriority="low" data-src="/china.jpg" width="2183" height="2663" alt="${L[28]} · GS(2019)1818"><div class="zones">${centers.map(([x, y], i) => `<a class="zone" href="${href(names[i])}" style="left:${(100 * x) / 760}%;top:${(100 * y) / 927}%" aria-label="${region(names[i])}" title="${region(names[i])}"></a>`).join("")}</div></div></div>`;
}
export function setupMap(update) {
  const frame = document.querySelector(".frame"),
    paper = frame.querySelector(".paper");
  const mapImage = paper.querySelector("img");
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        mapImage.src = mapImage.dataset.src;
        observer.disconnect();
      }
    },
    { rootMargin: "0px" },
  );
  observer.observe(frame);
  let z = 1,
    x = 0,
    y = 0,
    start = null,
    moved = false,
    tilt = false;
  function draw() {
    const w = frame.clientWidth,
      h = frame.clientHeight;
    x = Math.max(-w * (z - 1), Math.min(0, x));
    y = Math.max(-h * (z - 1), Math.min(0, y));
    paper.style.transform = tilt
      ? "perspective(1100px) translateY(-2%) scale(.89) rotateX(19deg)"
      : `translate3d(${x}px,${y}px,0) scale(${z})`;
    paper.style.transformOrigin = tilt ? "center" : "top left";
    paper.style.touchAction = z > 1 ? "none" : "pan-y";
    update({ z, x, y, tilt, w, h });
    frame.classList.toggle("zoom", z > 1);
    document
      .querySelectorAll("[data-view]")
      .forEach((b) =>
        b.classList.toggle(
          "on",
          b.dataset.view === (tilt ? "tilt" : z === 1 ? "reset" : ""),
        ),
      );
  }
  function focus(scale, u = 0.5, v = 0.5) {
    z = scale;
    x = frame.clientWidth * (0.5 - u * z);
    y = frame.clientHeight * (0.5 - v * z);
    draw();
  }
  function zoom(next, u = 0.5, v = 0.5) {
    tilt = false;
    const ratio = Math.min(9, Math.max(1, next)) / z;
    z *= ratio;
    x = x * ratio + (1 - ratio) * frame.clientWidth * u;
    y = y * ratio + (1 - ratio) * frame.clientHeight * v;
    draw();
  }
  document.querySelectorAll("[data-view]").forEach(
    (b) =>
      (b.onclick = () => {
        const key = b.dataset.view;
        tilt = key === "tilt" && !tilt;
        if (key === "in" || key === "out")
          zoom(z * (key === "in" ? 1.6 : 1 / 1.6));
        else if (key === "east") focus(7, 650 / 760, 512 / 927);
        else if (key === "south") focus(2.7, 545 / 760, 722 / 927);
        else focus(1);
      }),
  );
  paper.onwheel = (e) => {
    if (
      e.deltaY &&
      (z > 1 ||
        e.deltaY < 0 ||
        document.fullscreenElement ||
        frame.closest(".expanded"))
    ) {
      e.preventDefault();
      let r = frame.getBoundingClientRect();
      zoom(
        z *
          Math.exp(
            -Math.max(-150, Math.min(150, e.deltaY * (e.deltaMode ? 24 : 1))) *
              0.0025,
          ),
        (e.clientX - r.left) / r.width,
        (e.clientY - r.top) / r.height,
      );
    }
  };
  paper.onpointerdown = (e) => {
    moved = false;
    if (z > 1) start = [e.clientX, e.clientY, x, y];
  };
  paper.onpointermove = (e) => {
    if (!start) return;
    let dx = e.clientX - start[0],
      dy = e.clientY - start[1];
    if (Math.hypot(dx, dy) < 5 && !moved) return;
    moved = true;
    paper.setPointerCapture(e.pointerId);
    x = start[2] + dx;
    y = start[3] + dy;
    draw();
  };
  paper.onpointerup = paper.onpointercancel = () => (start = null);
  paper.addEventListener(
    "click",
    (e) => {
      if (moved) e.preventDefault();
    },
    true,
  );
  frame.onclick = (e) => {
    if (moved || e.target.closest("a,button") || tilt) return;
    const r = paper.getBoundingClientRect(),
      u = ((e.clientX - r.left) * 760) / r.width,
      v = ((e.clientY - r.top) * 927) / r.height;
    if ((u > 649 && v > 470) || (v > 587 && !(u > 457 && u < 497 && v < 624)))
      return;
    let closest = -1,
      min = 32;
    centers.forEach(([cx, cy], i) => {
      let d = Math.hypot(cx - u, cy - v);
      if ([4, 15, 22, 25, 28, 30].includes(i)) d *= 0.55;
      if (d < min) {
        min = d;
        closest = i;
      }
    });
    if (closest >= 0 && v < 620) paper.querySelectorAll("a")[closest].click();
  };
  const panel = frame.closest(".map-panel"),
    full = panel.querySelector("[data-full]");
  full.title = full.ariaLabel;
  function display(active) {
    panel.classList.toggle("expanded", active);
    document.body.classList.toggle("viewing-map", active);
    full.setAttribute("aria-pressed", active);
    full.title = active ? "Esc" : full.ariaLabel;
    requestAnimationFrame(() => {
      tilt = false;
      focus(1);
      full.focus({ preventScroll: true });
    });
  }
  full.onclick = async () => {
    if (document.fullscreenElement === panel) return document.exitFullscreen();
    if (panel.classList.contains("expanded")) return display(false);
    try {
      await panel.requestFullscreen();
    } catch {
      display(true);
    }
  };
  document.addEventListener("fullscreenchange", () =>
    display(document.fullscreenElement === panel),
  );
  document.addEventListener("keydown", (e) => {
    if (
      e.key === "Escape" &&
      panel.classList.contains("expanded") &&
      !document.fullscreenElement
    )
      display(false);
  });
  let width = frame.clientWidth;
  window.addEventListener("resize", () => {
    if (width !== frame.clientWidth) {
      width = frame.clientWidth;
      focus(1);
    }
  });
  draw();
  return (u, v, scale = 3) => {
    tilt = false;
    focus(scale, u, v);
  };
}
