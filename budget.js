// @ts-check
import { estimate } from "./discovery.js";
import { allGuides, journey } from "./journeys.js";
import { download } from "./pocket.js";
import { translate } from "./travel-text.js";
export function budget(t, names) {
  const money = (id, label) =>
    `<label>${label} · CNY<input id="${id}" type="number" min="0" step="0.01" placeholder="0"></label>`;
  const count = (id, label, n) =>
    `<label>${label}<input id="${id}" type="number" min="1" required value="${n}"></label>`;
  return `<a id="budget-back" class="line" hidden></a><div class="fields budget">
 ${count("days", t("days"), 7)}${count("people", t("people"), 1)}
 ${money("daily", t("budget") + " · " + t("each"))}
 ${money("rail", names[4] + " · " + t("each"))}
 ${money("shared", t("shared"))}
 <label>1 CNY → <select id="currency">${["USD", "EUR", "JPY", "GBP", "KRW", "AUD", "BRL", "IDR", "CAD", "SGD"].map((c) => "<option>" + c + "</option>").join("")}</select></label>
 <label>1 CNY ≈ <input id="rate" type="number" min="0" step="any" placeholder="—"></label></div><output id="total"></output><div id="parts"></div><button class="line" id="save-budget" disabled>${t("download")} · TXT</button> <button class="line" id="clear-budget">${t("clear")}</button>`;
}
export function initBudget(lang) {
  const $ = (id) => document.getElementById(id);
  const t = translate(lang),
    fields = /** @type {HTMLElement} */ (document.querySelector(".budget"));
  const input = (id) => /** @type {HTMLInputElement} */ ($(id));
  const back = /** @type {HTMLAnchorElement} */ ($("budget-back"));
  const save = /** @type {HTMLButtonElement} */ ($("save-budget"));
  const requested = new URLSearchParams(location.search).get("route");
  const route = allGuides.slice(1).includes(requested) ? requested : "";
  const plan = route && journey(lang, route);
  const key = "cu-budget-" + route;
  if (plan) {
    back.hidden = false;
    back.href = "/" + lang + "/" + route + "/";
    back.textContent = plan.name;
    input("days").defaultValue = String(plan.n);
  }
  const controls = [
    .../** @type {NodeListOf<HTMLInputElement|HTMLSelectElement>} */ (
      fields.querySelectorAll("input,select")
    ),
  ];
  try {
    const saved = JSON.parse(sessionStorage.getItem(key));
    if (saved)
      for (const el of controls)
        if (
          typeof saved[el.id] === "string" &&
          (!(el instanceof HTMLSelectElement) ||
            [...el.options].some((o) => o.value === saved[el.id]))
        )
          el.value = saved[el.id];
  } catch {}
  function update() {
    const val = (id) => Number(input(id).value);
    let valid = true;
    for (const el of controls) {
      const ok =
        el.validity.valid && (el.id !== "rate" || !el.value || val("rate") > 0);
      el.setAttribute("aria-invalid", String(!ok));
      valid = valid && ok;
    }
    const result = estimate(
      val("daily"),
      val("days"),
      val("rail"),
      val("people"),
      val("shared"),
    );
    const rate = val("rate");
    const invalid = !valid || !result || !Number.isFinite(result.total * rate);
    const empty = ["daily", "rail", "shared"].every((k) => !input(k).value);
    $("parts").textContent = "";
    $("total").textContent = invalid ? t("invalid") : "";
    save.disabled = invalid || empty;
    if (invalid || empty) return;
    const fx = new Intl.NumberFormat(lang, {
      style: "currency",
      currency: /** @type {HTMLSelectElement} */ ($("currency")).value,
      currencyDisplay: "code",
    });
    const fmt = (n) =>
      "CNY " + Number(n.toFixed(2)) + (rate ? " ≈ " + fx.format(n * rate) : "");
    $("total").textContent =
      (val("people") === 1 ? "" : t("group") + " · ") + fmt(result.total);
    $("parts").innerText = [
      t("each") + " ≈ " + fmt(result.each),
      ...["daily", "rail", "shared"].map(
        (id, i) =>
          $(id).parentElement.textContent.trim() +
          " · " +
          val(id) +
          " × " +
          [val("people") * val("days"), val("people"), 1][i] +
          " = " +
          fmt([result.part, result.fares, val("shared")][i]),
      ),
    ].join("\n");
  }
  fields.oninput = (e) => {
    if (e.target instanceof HTMLSelectElement && e.target.id === "currency")
      input("rate").value = "";
    update();
    try {
      sessionStorage.setItem(
        key,
        JSON.stringify(
          Object.fromEntries(controls.map((el) => [el.id, el.value])),
        ),
      );
    } catch {}
  };
  $("clear-budget").onclick = () => {
    for (const el of controls)
      el.value = el instanceof HTMLInputElement ? el.defaultValue : "USD";
    try {
      sessionStorage.removeItem(key);
    } catch {}
    update();
  };
  save.onclick = () =>
    download(
      "china-budget.txt",
      "text/plain",
      "\uFEFF" +
        [
          plan && plan.name,
          t("days") + " · " + input("days").value,
          t("people") + " · " + input("people").value,
          $("total").textContent,
          $("parts").innerText,
        ]
          .filter(Boolean)
          .join("\n"),
    );

  update();
}
