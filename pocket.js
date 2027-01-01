// @ts-check
import { phrases } from "./guide-data.js";
import { locale, languages } from "./locale.js";
import { translate } from "./travel-text.js";
import { escapeMarkup as esc } from "./discovery.js";
import { icon } from "./ui.js";

export function download(filename, type, text) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([text], { type: type + ";charset=utf-8" }),
  );
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}
function booklet(lang, title, entries) {
  const css =
    "body{max-width:38rem;margin:auto;padding:1rem;font:1.15rem/1.5 system-ui;color:#102f30;background:white;overflow-wrap:anywhere}a{display:block;color:#8b351e;padding:.45rem}section{border-top:1px solid #bbb;padding:1.5rem 0;break-inside:avoid}b{display:block;font-size:2rem;margin:1rem 0}section:target{background:#f1f5f2}";
  const menu = entries
    .map(({ name }, i) => `<a href="#p${i}">${i + 1}. ${esc(name)}</a>`)
    .join("");
  const body = entries
    .map(
      ({ name, cn, detail }, i) =>
        `<section id="p${i}">${esc(detail)}<h2>${esc(name)}</h2><b lang="zh" dir="ltr">${esc(cn)}</b><a href="#top">↑ ${esc(title)}</a></section>`,
    )
    .join("");
  return `<!doctype html><html lang="${lang}" dir="${lang === "ar" ? "rtl" : "ltr"}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'"><title>${esc(title)}</title><style>${css}</style><body><h1 id="top">${esc(title)}</h1>${menu}${body}</body></html>`;
}
export function phrasePack(lang) {
  const t = translate(lang),
    j = languages.indexOf(lang);
  const items = phrases.map(([cn, detail, label]) => ({
    cn,
    detail,
    name: label === "taxi" ? t("taxi") : label.split("|")[j],
  }));
  download(
    "china-phrases.html",
    "text/html",
    booklet(lang, document.querySelector("h1").textContent, items),
  );
}
export function attachPocket(lang, offline, days, dates, record, id) {
  const { labels: L } = locale(lang),
    t = translate(lang);
  document.querySelector("#pocket")?.remove();
  document.querySelector("[data-pocket]")?.remove();
  const button = document.createElement("button");
  button.className = "line";
  button.dataset.pocket = "";
  button.textContent = t("showStops");
  offline.after(button);
  const dialog = document.createElement("dialog");
  dialog.id = "pocket";
  dialog.setAttribute("aria-label", t("showStops"));
  dialog.innerHTML = `<form method="dialog"><button aria-label="${L[12]}">${icon("close")}</button></form><label>${t("showStops")}<select></select></label><p></p><b dir="ltr" lang="zh"></b><button class="line">${L[34]}</button><button class="dark">${t("download")} · HTML</button>`;
  document.body.append(dialog);
  const select = dialog.querySelector("select"),
    copy = /** @type {HTMLButtonElement} */ (dialog.querySelector(".line")),
    target = dialog.querySelector("b");
  const items = days.flatMap(({ label, ps, names }, day) =>
    ps.map((p, i) => ({
      day,
      name: names[i],
      cn: "请带我去这里。" + p[2] + "（" + p[4] + "）",
      label,
    })),
  );
  items.forEach(({ name }, i) =>
    select.add(new Option(i + 1 + ". " + name, i)),
  );
  const show = () => {
    const item = items[select.selectedIndex];
    target.textContent = item.cn;
    dialog.querySelector("p").textContent = [
      item.label,
      dates()[item.day],
      t("taxi"),
    ]
      .filter(Boolean)
      .join(" · ");
    copy.textContent = L[34];
  };
  select.onchange = show;
  const open = () => {
    show();
    dialog.showModal();
    select.focus();
    record("pocket_open", id);
  };
  button.onclick = open;
  document.querySelectorAll(".saved .stop").forEach((row, i) => {
    const trigger = document.createElement("button");
    trigger.className = "line";
    trigger.dataset.show = String(i);
    trigger.textContent = t("showStops");
    trigger.setAttribute("aria-label", t("showStops") + " · " + items[i].name);
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.onclick = () => {
      select.selectedIndex = i;
      open();
    };
    row.querySelector("span").after(trigger);
  });
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(items[select.selectedIndex].cn);
      copy.textContent = L[13];
    } catch {
      const range = document.createRange();
      range.selectNodeContents(target);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      copy.textContent = L[46];
    }
  };
  /** @type {HTMLButtonElement} */ (dialog.querySelector(".dark")).onclick =
    () => {
      download(
        "china-places.html",
        "text/html",
        booklet(
          lang,
          t("showStops"),
          items.map((item) => ({
            ...item,
            detail: [item.label, dates()[item.day], t("taxi")]
              .filter(Boolean)
              .join(" · "),
          })),
        ),
      );
      record("pocket_export", id);
    };
}
