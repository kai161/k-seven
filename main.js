import { translate } from "./travel-text.js";
import { initPreparation } from "./preparation.js";
import { initLibrary } from "./route-library.js";
import { searchIndex } from "./place-search.js";
import { normalize } from "./discovery.js";
import { initSharing } from "./sharing.js";
import { initExperience } from "./immersive.js";
import "./immersive.css";
import { startAtlas } from "./atlas.js";
import { initGuide } from "./essentials.js";
import { photoLabel } from "./photo-view.js";
import { icon } from "./ui.js";
import { startCarousel } from "./carousel.js";
import { initTripFiles } from "./trip-files.js";
import { inject, track } from "@vercel/analytics";
import { page, href } from "./pages.js";
import { languages, locale, themes, pages } from "./locale.js";
import { languageCookie } from "./languages.js";
import { all as places } from "./spots.js";
import { setupMap } from "./map.js";
if (import.meta.env.PROD && import.meta.env.VITE_VERCEL_ENV === "production") {
  inject({
    mode: "production",
    beforeSend(event) {
      // Retain page and language, never send search terms or itinerary IDs.
      const url = new URL(event.url, location.origin);
      return { ...event, url: url.origin + url.pathname };
    },
  });
}
const [, code, ...parts] = location.pathname.split("/");
const key = parts.filter(Boolean).join("/");
const lang = languages.includes(code) ? code : "en",
  id = pages.includes(key) ? key : "home";
const { labels: L, title, region } = locale(lang);
const $ = (s) => document.querySelector(s);
const clean = (items) =>
  Array.isArray(items)
    ? [...new Set(items)].filter((k) => places.some((q) => q[0] === k))
    : [];
let saved = [];
try {
  saved = clean(JSON.parse(localStorage.getItem("unfolds-v1")));
} catch {}
const requested = new URLSearchParams(location.search)
  .getAll("stops")
  .flatMap((value) => value.split(","));
const stops = clean(requested);
const skipped = id === "trip" && requested.length !== stops.length;
const content =
  $("#app").children.length && !["trip", "saved"].includes(id)
    ? { name: document.title.split(" | ")[0] }
    : page(lang, id, id === "saved" ? saved : stops);
if (!$("#app").children.length || ["trip", "saved"].includes(id))
  $("#app").innerHTML = content.html;
if (skipped) {
  const warning = document.createElement("p");
  warning.setAttribute("role", "alert");
  warning.textContent =
    translate(lang)("skipped") + " (" + (requested.length - stops.length) + ")";
  $(".saved .row").after(warning);
}
document.title = content.name + " | China Unfolds";
document.documentElement.lang = lang;
document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
$("#language").onchange = (e) => {
  const selected = e.target.value;
  if (!languages.includes(selected)) return;
  try {
    const secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${languageCookie}=${selected}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
  } catch {
    // The language switch still works when the browser blocks cookies.
  }
  location.assign(href(selected, id) + location.search + location.hash);
};
const p = places.find((q) => q[0] === id);
function persist() {
  try {
    localStorage.setItem("unfolds-v1", JSON.stringify(saved));
    return true;
  } catch {
    alert(L[64]);
    return false;
  }
}
const undoKey = "cu-stop-undo";
function updateStops(next) {
  const previous = saved;
  saved = next;
  if (persist()) return true;
  saved = previous;
  return false;
}
if (id === "saved") {
  try {
    const moved = sessionStorage.getItem("cu-moved");
    sessionStorage.removeItem("cu-moved");
    const position = saved.indexOf(moved);
    if (position >= 0) document.querySelectorAll(".stop a")[position]?.focus();
    const { key, index, remaining } = JSON.parse(
      sessionStorage.getItem(undoKey) || "{}",
    );
    const place = places.find((q) => q[0] === key);
    if (
      place &&
      !saved.includes(key) &&
      Number.isInteger(index) &&
      index >= 0 &&
      index <= saved.length &&
      remaining === saved.join()
    ) {
      const undo = document.createElement("button");
      undo.className = "line";
      undo.dataset.undo = "";
      undo.textContent = translate(lang)("undo") + " · " + title(place);
      undo.onclick = () => {
        if (
          clean(JSON.parse(localStorage.getItem("unfolds-v1"))).join() !==
          remaining
        )
          return location.reload();
        const next = saved.slice();
        next.splice(index, 0, key);
        if (updateStops(next)) location.reload();
      };
      $(".saved .row").after(undo);
    } else sessionStorage.removeItem(undoKey);
  } catch {}
}
const navSaved = $('#nav a[href$="/saved/"]');
const countBadge = document.createElement("span");
navSaved.append(countBadge);
function mark() {
  countBadge.textContent = saved.length ? " (" + saved.length + ")" : "";
  document
    .querySelectorAll(".favorite,[data-key][data-action=save]")
    .forEach((el) => {
      const key = el.dataset.key,
        active = saved.includes(key);
      el.setAttribute("aria-pressed", active);
      el.title =
        (active ? L[42] : L[10]) +
        " · " +
        title(places.find((q) => q[0] === key));
      el.setAttribute("aria-label", el.title);
    });

  if (p) {
    const el = $("[data-action=save]");
    el.setAttribute("aria-pressed", saved.includes(id));
    el.innerHTML = icon("heart") + (saved.includes(id) ? L[2] : L[10]);
  }
}
mark();
function refreshSaved() {
  try {
    const next = clean(JSON.parse(localStorage.getItem("unfolds-v1")));
    if (id === "saved" && next.join() !== saved.join()) location.reload();
    else {
      saved = next;
      mark();
    }
  } catch {}
}
window.addEventListener("pageshow", refreshSaved);
window.addEventListener("storage", refreshSaved);
const notice = document.createElement("div");
notice.className = "notice";
notice.setAttribute("role", "status");
document.body.append(notice);
let timeout;
let theme = 14,
  expanded = false;
function filter() {
  const q = normalize($("#find input").value);
  let count = 0;
  document.querySelectorAll(".grid a").forEach((a) => {
    const i = places.findIndex((q) => q[0] === a.parentElement.dataset.slug);
    const ok =
      (theme === 14 ||
        (places[i].parent
          ? [16, 17, 15, 17, 16, 15][places[i].k]
          : themes[i]) === theme) &&
      searchIndex(lang).matches[i](q);
    a.parentElement.hidden =
      !ok || (!expanded && !q && theme === 14 && count >= 8);
    if (ok) count++;
  });
  if (!count)
    searchIndex(lang).recover($("#empty"), $("#find input"), q, () =>
      $(".filters button").click(),
    );
  $("#empty").hidden = count > 0;
  $("#expand").hidden = !!q || theme !== 14;
}
if (id === "home") {
  startAtlas(lang, setupMap, mark, observe);
  filter();
  window.addEventListener("pageshow", filter);
  document
    .querySelectorAll(".filters button")
    .forEach((b, i) => b.setAttribute("aria-pressed", i === 0));
  $("#expand").onclick = () => {
    expanded = !expanded;
    filter();
    $("#expand").setAttribute("aria-expanded", expanded);
    if (!expanded) {
      $("#find").focus();
      $("#find").scrollIntoView();
    } else {
      document.querySelectorAll(".grid a")[8].focus();
    }
  };
  $("#find input").oninput = filter;
}
initGuide(lang, L);
// Additional events are opt-in. Never include form values, queries or personal stops.
const growth =
  import.meta.env.PROD &&
  import.meta.env.VITE_VERCEL_ENV === "production" &&
  import.meta.env.VITE_GROWTH_EVENTS === "true";
function record(event, route) {
  if (!import.meta.env.PROD || import.meta.env.VITE_VERCEL_ENV !== "production")
    return;
  if (
    !growth &&
    !["calendar_export", "offline_export", "route_selected"].includes(event)
  )
    return;
  track(event, { lang, page: id, ...(route ? { route } : {}) });
}
if (growth) {
  const actions = [
    [".region-itineraries a", "region_guide_open"],
    [".day-ranges a", "guide_city_jump"],
    [".journey-options a", "length_guide_open"],
    [".retry-search", "search_retry"],
    [".route-library a", "saved_guide_open"],
    [".saved .resume a", "shared_guide_open"],
    [".flow .resume a", "resume_open"],
    ["[data-guide-save][aria-pressed=false]", "guide_save_click"],
    ["[data-pack]", "phrase_export"],
    [".budget-link", "budget_open"],
    ["#save-budget", "budget_export"],
    [".task-row a", "task_open"],
    ["[data-next-task]", "next_task"],
    [".prep-link", "prep_open"],
  ];
  document.addEventListener(
    "click",
    (event) => {
      const match = actions.find(([selector]) =>
        event.target.closest(selector),
      );
      if (match) record(match[1]);
    },
    true,
  );
  let calculated = false;
  document.addEventListener("change", (event) => {
    if (event.target.matches("[data-task]:checked")) record("task_checked");
    if (
      !calculated &&
      event.target.closest(".budget") &&
      !$("#save-budget").disabled
    ) {
      calculated = true;
      record("budget_calculated");
    }
  });
}
initTripFiles(lang, id, id === "saved" ? saved : stops, record);
initLibrary(lang, id, skipped ? [] : stops);
initPreparation(lang, L);
initExperience();
const openShare = initSharing(L, content.name);
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-action]");
  if (!b) return;
  const a = b.dataset.action;
  const target =
    p || places.find((q) => q[0] === b.closest("[data-place]")?.dataset.place);
  if (a === "share") {
    const link =
      id === "saved" && saved.length
        ? location.origin + href(lang, "trip") + "?stops=" + saved.join(",")
        : location.href;
    openShare(link);
    return;
  }
  if (a === "copy") {
    try {
      await navigator.clipboard.writeText(target[2]);
      b.textContent = L[13] + " ✓";
    } catch {
      openShare(target[2], false);
    }
  }
  if (a === "add" || a === "save") {
    const key = b.dataset.key || id,
      previous = saved;
    saved =
      a === "add"
        ? clean([...saved, key])
        : saved.includes(key)
          ? saved.filter((k) => k !== key)
          : saved.concat(key);
    if (!persist()) {
      saved = previous;
      return;
    }
    mark();
    if (a === "add") return location.assign(href(lang, "saved"));
    if (id === "saved") {
      location.reload();
      return;
    }
    notice.innerHTML =
      '<a href="' +
      href(lang, "saved") +
      '">' +
      icon("heart") +
      " " +
      L[2] +
      " (" +
      saved.length +
      ") · " +
      title(places.find((q) => q[0] === key)) +
      "</a>";
    clearTimeout(timeout);
    timeout = setTimeout(() => notice.replaceChildren(), 2800);
  }
  if (a === "import") {
    if (updateStops(clean([...stops, ...saved])))
      location.assign(href(lang, "saved"));
  }
  if (a.startsWith("remove-") || a.startsWith("up-") || a.startsWith("down-")) {
    const i = Number(a.split("-")[1]);
    const next = saved.slice();
    const removing = a.startsWith("remove");
    const key = saved[i];
    if (removing) next.splice(i, 1);
    else {
      const to = i + (a.startsWith("down-") ? 1 : -1);
      if (!next[to]) return;
      [next[i], next[to]] = [next[to], next[i]];
    }
    if (!updateStops(next)) return;
    try {
      if (removing)
        sessionStorage.setItem(
          undoKey,
          JSON.stringify({ key, index: i, remaining: next.join() }),
        );
      else {
        sessionStorage.removeItem(undoKey);
        sessionStorage.setItem("cu-moved", key);
      }
    } catch {}
    location.reload();
  }
  if (a === "speak") {
    try {
      const s = new SpeechSynthesisUtterance(target[2]);
      s.lang = "zh-CN";
      s.onerror = () => ($("output").textContent = L[43]);
      speechSynthesis.cancel();
      speechSynthesis.speak(s);
    } catch {
      $("output").textContent = L[43];
    }
  }
  if (+a >= 14 && +a <= 17) {
    theme = +a;
    filter();
  }
  if (+a) {
    b.parentElement.querySelectorAll("button").forEach((btn) => {
      btn.classList.toggle("on", btn === b);
      btn.setAttribute("aria-pressed", btn === b);
    });
  }
});
const reliefId =
  p?.[0] ||
  places.find((q) => q[3] === id)?.[0] ||
  (id === "home" ? "peaks" : null);
if (p?.parent) {
  terrain(p, L);
} else if (reliefId) {
  const box = document.createElement("div");
  box.className = "relief";
  const label = photoLabel(lang) + " / " + L[65];
  const desc = L[66];
  box.innerHTML =
    '<button class="toggle" aria-expanded="false">' +
    label +
    " · " +
    title(places.find((q) => q[0] === reliefId)) +
    '</button><div hidden><div class="terrain-view"><canvas aria-label="' +
    label +
    '"></canvas><span class="landmark"></span></div><div class="row"><small>' +
    desc +
    '</small><button class="reset">' +
    L[28] +
    '</button></div><a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">Mapzen · SRTM / NASA · GMTED2010 / USGS ↗</a></div>';
  $("[data-terrain]").append(box);
  const panel = box.querySelector("div"),
    btn = box.querySelector(".toggle");
  let loaded = false;
  btn.onclick = async () => {
    panel.hidden = !panel.hidden;
    btn.setAttribute("aria-expanded", String(!panel.hidden));
    if (!panel.hidden) box.scrollIntoView({ block: "nearest" });
    if (loaded) return;
    loaded = true;
    try {
      const { showRelief } = await import("./viewer.js");
      box.querySelector(".reset").onclick = await showRelief(
        box.querySelector("canvas"),
        reliefId,
        title(places.find((q) => q[0] === reliefId)),
        lang,
        L,
      );
    } catch {
      panel.textContent = L[67];
    }
  };
}
if (reliefId) {
  const preview = document.querySelector(".mountains figure");
  if (preview) {
    preview.tabIndex = 0;
    preview.setAttribute("role", "button");
    preview.setAttribute("aria-label", $(".toggle").textContent);
    preview.onclick = () => $(".toggle").click();
    preview.onkeydown = (e) => {
      if (["Enter", " "].includes(e.key)) {
        e.preventDefault();
        preview.click();
      }
    };
  }
  if (location.hash === "#terrain") document.querySelector(".toggle").click();
}
const menu = $("#menu");
function showMenu(open) {
  menu.setAttribute("aria-expanded", open);
  $("#nav").classList.toggle("open", open);
}
menu.onclick = () => {
  const open = menu.getAttribute("aria-expanded") !== "true";
  showMenu(open);
  if (open) $("#nav a").focus();
};
document.addEventListener("focusin", (e) => {
  if (!e.target.closest("header")) showMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    showMenu(false);
    menu.focus();
  }
});
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) showMenu(false);
});
if (id === "home") startCarousel($(".hero"), languages.indexOf(lang));
import { observe, terrain } from "./spot-media.js";
observe();
