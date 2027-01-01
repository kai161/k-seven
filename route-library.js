// @ts-check
import { journey, allGuides } from "./journeys.js";
import { validRoutes } from "./discovery.js";
import { translate } from "./travel-text.js";
import { locale } from "./locale.js";
import { icon } from "./ui.js";
const routes = allGuides.slice(1),
  key = "cu-guides",
  last = "cu-last";
export function remember(route) {
  if (routes.includes(route))
    try {
      sessionStorage.setItem(last, route);
    } catch {}
}
export function initLibrary(lang, id, stops) {
  const { labels: L } = locale(lang),
    t = translate(lang);
  function saved() {
    try {
      return validRoutes(JSON.parse(localStorage.getItem(key)), routes);
    } catch {
      return [];
    }
  }
  const link = (route) =>
    `<a href="/${lang}/${route}/">${journey(lang, route).name} ${icon("next")}</a>`;
  function draw() {
    const ids = saved();
    const mark = /** @type {HTMLButtonElement} */ (
      document.querySelector("[data-guide-save]")
    );
    if (mark) {
      mark.hidden = false;
      const route =
        /** @type {HTMLSelectElement} */ (document.querySelector("#plan-route"))
          ?.value || id;
      mark.dataset.guideSave = route;
      mark.setAttribute("aria-pressed", String(ids.includes(route)));
      mark.innerHTML =
        icon("heart") +
        (ids.includes(route) ? L[42] : L[10]) +
        " · " +
        journey(lang, route).name;
    }
    const panel = /** @type {HTMLElement} */ (
      document.querySelector(".route-library")
    );
    if (panel) {
      panel.hidden = !ids.length;
      panel.innerHTML = ids.length
        ? `<h2>${t("guides")}</h2>` +
          ids
            .map(
              (route) =>
                `<div>${link(route)}<button class="line" aria-label="${L[42]} · ${journey(lang, route).name}" data-guide-save="${route}">${L[42]}</button></div>`,
            )
            .join("") +
          "<h2>" +
          L[47] +
          "</h2>"
        : "";
    }
    const resume = /** @type {HTMLElement} */ (
      document.querySelector(".flow .resume")
    );
    if (resume) {
      let route;
      try {
        route = sessionStorage.getItem(last);
      } catch {}
      resume.hidden = !routes.includes(route);
      if (!resume.hidden)
        resume.innerHTML =
          t("resume") +
          " · " +
          link(route) +
          `<button type="button" aria-label="${L[12]}" data-dismiss>${icon("close")}</button>`;
    }
  }
  if (id === "trip" && stops.length) {
    const route = routes.find(
      (r) =>
        journey(lang, r)
          .cities.flatMap((c) => c.days.flat())
          .join() === stops.join(),
    );
    if (route)
      document
        .querySelector(".saved .row")
        .insertAdjacentHTML(
          "afterend",
          `<div class="resume">${t("guides")} · ${link(route)}</div>`,
        );
  }
  draw();
  window.addEventListener("pageshow", draw);
  window.addEventListener("storage", (event) => {
    if (event.key === key) draw();
  });
  /** @type {HTMLSelectElement} */ (
    document.querySelector("#plan-route")
  )?.addEventListener("change", draw);
  document.addEventListener("click", (e) => {
    if (!(e.target instanceof Element)) return;
    const button = /** @type {Element} */ (e.target).closest(
      "[data-guide-save],[data-dismiss]",
    );
    if (!(button instanceof HTMLButtonElement)) return;
    const route = button.dataset.guideSave;
    const ids = saved();
    try {
      if (button.hasAttribute("data-dismiss")) sessionStorage.removeItem(last);
      else if (routes.includes(route))
        localStorage.setItem(
          key,
          JSON.stringify(
            ids.includes(route)
              ? ids.filter((x) => x !== route)
              : [route, ...ids],
          ),
        );
    } catch {
      alert(L[64]);
      return;
    }
    draw();
  });
}
