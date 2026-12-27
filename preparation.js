// @ts-check
import { topics, headings } from "./guide-data.js";
import { languages } from "./locale.js";
import { translate } from "./travel-text.js";
import { preparation } from "./discovery.js";

export const phases = [
  [0, 10, 6],
  [1, 2, 3, 4, 7, 9, 11],
  [5, 8],
];
const order = phases.flat().map((i) => topics[i]);
export function initPreparation(lang, L) {
  const boxes = [
    .../** @type {NodeListOf<HTMLInputElement>} */ (
      document.querySelectorAll("[data-task]")
    ),
  ];
  const counters = [...document.querySelectorAll("[data-prep-count]")];
  if (!counters.length) return;
  const t = translate(lang),
    names = headings[languages.indexOf(lang)].split("|");
  const next = /** @type {HTMLAnchorElement} */ (
    document.querySelector("[data-next-task]")
  );
  const key = "cu-prep";
  let memory = [];
  function load() {
    try {
      memory = JSON.parse(localStorage.getItem(key) || "[]");
    } catch {}
    return preparation(order, memory, next ? boxes[0].value : "");
  }
  function draw() {
    const { done, next: task } = load();
    boxes.forEach((box) => (box.checked = done.has(box.value)));
    const summary = done.size + " / " + order.length;
    const bar = /** @type {HTMLProgressElement} */ (
      document.querySelector(".checklist progress")
    );
    if (bar) bar.value = done.size;
    counters.forEach(
      (node) =>
        (node.textContent =
          summary +
          (bar
            ? " · " + Math.round((done.size / order.length) * 100) + "%"
            : "")),
    );
    if (next) {
      next.hidden = !task;
      if (task) {
        next.href = "/" + lang + "/essentials/" + task + "/";
        next.textContent = t("nextTask") + " · " + names[topics.indexOf(task)];
      }
    }
  }
  function save(done) {
    memory = [...done];
    try {
      localStorage.setItem(key, JSON.stringify(memory));
      draw();
    } catch {
      counters.forEach((node) => (node.textContent = L[64]));
    }
  }
  for (const box of boxes)
    box.onchange = () => {
      const { done } = load();
      if (box.checked) done.add(box.value);
      else done.delete(box.value);
      save(done);
    };
  document
    .querySelector("[data-reset]")
    ?.addEventListener("click", () => save(new Set()));
  draw();
  window.addEventListener("pageshow", draw);
  window.addEventListener("storage", (e) => {
    if (e.key === key || e.key === null) draw();
  });
}
