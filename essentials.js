import {
  topics,
  headings,
  tasks,
  notes,
  phrases,
  emergency,
  shortNotes,
  visaFields,
} from "./guide-data.js";
import { translate } from "./travel-text.js";
import { guides, brief, faq } from "./visits-guide.js";
import { locale, languages, distance } from "./locale.js";
import { all } from "./spots.js";
import { icon } from "./ui.js";
const info = "https://english.www.gov.cn/2025special/bizexpatsinchina2025";
const links = [
  [
    "https://en.nia.gov.cn/",
    "https://en.nia.gov.cn/n147418/n147463/c183412/content.html?lv=true",
  ],
  [
    "https://english.www.gov.cn/news/202404/11/content_WS6617c858c6d0868f4e8e5f4d.html",
    info,
  ],
  [info],
  [info, "https://www.12306.cn/en/"],
  ["https://www.12306.cn/en/faq.html?item=2", "https://www.12306.cn/en/"],
  [
    "https://english.beijing.gov.cn/specials/beijingservice/pek/trafficsix/",
    "https://english.shanghai.gov.cn/en-Individuals-Transportation-PublicTransport/20260813/7366238930024ac8b22e5adf82217bd8.html",
  ],
  [info],
  [],
  [],
  [],
  [],
  [
    "https://english.beijing.gov.cn/travellinginbeijing/quickguideontravelservices/traveltips/202108/t20210811_2466839.html",
  ],
];
const sources = (t, urls) =>
  !urls.length
    ? ""
    : `<div class="refs"><small>${t("source")} · 2026-12-26</small>${urls.map((url) => `<a target="_blank" rel="noopener" href="${url}">${new URL(url).hostname} ↗</a>`).join("")}</div>`;
function phrase(lang, L, entry) {
  const [zh, py, translation] = entry,
    t = translate(lang);
  const text =
    translation === "taxi"
      ? t("taxi")
      : translation.split("|")[languages.indexOf(lang)];
  return `<div class="phrase"><button class="showPhrase"><span>${text}</span><b dir="ltr" lang="zh">${zh}</b><small dir="ltr">${py}</small>${icon("full")}</button><div><button data-voice>${icon("listen")}${L[25]}</button><button data-clip>${icon("copy")}${L[11]}</button><button data-download>↓ ${t("download")}</button></div></div>`;
}
const dialog = (L) =>
  `<dialog id="largeText"><div></div><button class="dark">${L[12]}</button></dialog>`;
export function guide(lang, L, topic) {
  const t = translate(lang),
    j = languages.indexOf(lang),
    names = headings[j].split("|"),
    steps = tasks[j].split("|"),
    n = topics.indexOf(topic),
    url = (i) => "/" + lang + "/essentials/" + topics[i] + "/";
  const checklist = `<section class="checklist"><div class="match"><h2>${t("check")}</h2><button data-reset>${t("clear")}</button></div><progress max="12" value="0"></progress><output aria-live="polite"></output>${[
    [0, 10, 6],
    [1, 2, 3, 4, 7, 9, 11],
    [5, 8],
  ]
    .map(
      (group, k) =>
        `<h3>${t(["before", "depart", "arrive"][k])}</h3>${group.map((i) => `<label><input type="checkbox" value="${topics[i]}">${steps[i]}</label>`).join("")}`,
    )
    .join("")}</section>`;
  const menu = `<div class="chapters">${names.map((v, i) => `<a href="${url(i)}" ${i === n ? 'aria-current="page"' : ""}><span>${v}</span>${icon("next")}</a>`).join("")}</div>`;
  const vf = visaFields[j].split("|");
  const tool = (i) => {
    if (i === 0)
      return `<div class="fields"><label>${t("country")}<select id="nation"></select></label><label>${vf[0]}<select id="passType"><option>${vf[1]}</option><option>${vf[2]}</option></select></label><label>${vf[3]}<select id="purpose"><option>${vf[4]}</option><option>${vf[5]}</option><option>${vf[2]}</option></select></label><label>${t("departureDate")}<input type="date"></label><label>${t("days")}<input type="number" min="1" value="7"></label></div><output id="visa"></output><p>${vf[6]}</p>`;
    if (i === 10)
      return `<div class="fields"><label>${t("budget")} · CNY<input type="number" min="0" id="daily" placeholder="0"></label><label>${t("days")}<input id="days" type="number" min="1" value="7"></label><label>${names[4]} · CNY<input id="rail" type="number" min="0" placeholder="0"></label><label>1 CNY → <select id="currency">${["USD", "EUR", "JPY", "GBP", "KRW", "AUD", "BRL", "IDR", "CAD", "SGD"].map((c) => "<option>" + c + "</option>").join("")}</select></label><label>1 CNY ≈ <input id="rate" type="number" min="0" step="any" placeholder="—"></label></div><output id="total"></output>`;
    if (i === 3)
      return [
        ["Alipay · 支付宝", 1],
        ["WeChat · 微信", 1],
        ["Railway 12306 · 铁路12306", 4],
        ["DiDi · 滴滴出行", 4],
      ]
        .map(
          ([app, k]) =>
            '<a class="guide-link" href="' +
            url(k) +
            '">' +
            app +
            " · " +
            names[k] +
            icon("next") +
            "</a>",
        )
        .join("");
    if (i === 11) {
      const [area, calls] = emergency.split("|")[j].split(" · ");
      return `<div class="calls"><b>${area}</b>${calls
        .split(" / ")
        .map(
          (c, k) =>
            `<a href="tel:${[110, 119, 120][k]}">${c} · ${[110, 119, 120][k]}</a>`,
        )
        .join("")}<button data-download>↓ ${t("download")}</button></div>`;
    }
    return [
      "",
      "Alipay 支付宝 · Weixin Pay 微信支付",
      "China Mobile 中国移动 · China Telecom 中国电信 · China Unicom 中国联通",
      "Alipay · WeChat · Railway 12306 · DiDi",
      "车站 → 安检 → 检票口 → 站台",
      "PEK / PKX · PVG / SHA · CAN · TFU / CTU",
      "酒店 · 前台 · 行李寄存",
      "菜单 · 忌口 · 结账",
      "请勿拍照 · 请排队",
      "",
    ][i];
  };
  const cards = [
    [0],
    [6],
    [],
    [],
    [3, 4],
    [0, 2],
    [1],
    [5, 6],
    [],
    phrases.map((_, i) => i),
    [],
    [8, 9],
  ];
  return `<article class="wrap essentials"><a class="crumb" href="/${lang}/${n < 0 ? "#atlas" : "essentials/"}">${icon("back")}${n < 0 ? L[0] : t("essentials")}</a><h1>${n < 0 ? t("essentials") : names[n]}</h1>${n < 0 ? `<div class="guide-layout"><div><img src="/photos/places/bund-760.webp" alt="">${menu}</div>${checklist}</div>` : `<div class="guide-layout"><section class="reading"><h3>${steps[n]}</h3><p>${j < 2 ? notes[n][j] : shortNotes[j - 2].split("|")[n]}</p>${tool(n)}${cards[n].map((k) => phrase(lang, L, phrases[k])).join("")}${sources(t, links[n])}<a class="dark" href="/${lang}/essentials/">${t("check")}</a></section>${menu}</div>`}</article>${dialog(L)}`;
}
export function practical(lang, p, L) {
  const t = translate(lang),
    g = guides[p[0]],
    j = languages.indexOf(lang),
    { title } = locale(lang),
    h = headings[j].split("|");
  const nearby = all
    .filter((q) => q !== p && distance(q, p) <= 20)
    .sort((a, b) => distance(p, a) - distance(p, b))
    .slice(0, 4);
  const copy = g?.[lang] || g?.en;
  const add = `<button class="dark" data-action="add" data-key="${p[0]}">${icon("plus")}${t("add")}</button>`;
  const cn = g?.address || p[4] + " · " + p[2];
  return `<section class="practical"><div class="match"><h2>${L[58]}</h2>${add}</div><div class="guide-layout"><div>${g ? `<h3>${t("tickets")}</h3><strong dir="ltr">${g.fee}</strong><p>${j < 2 ? copy[0] : brief[p[0]].split("|")[j - 2]}</p><p>${t("verify")}</p>${sources(t, g.source)}<h3>${t("plan")}</h3><bdi>${g.route}</bdi>${j < 2 ? `<ol><li>${copy[1]}</li><li>${copy[2]}</li></ol><h3>${h[6]}</h3><p>${copy[3]}</p>` : `<p>${locale(lang).desc(p)}</p>`}` : `<h3>${t("tickets")}</h3><p>${t("verify")}</p>${[4, 1, 6, 7].map((i) => `<a class="guide-link" href="/${lang}/essentials/${topics[i]}/">${h[i]}${icon("next")}</a>`).join("")}`}</div><aside><h3>${h[9]}</h3>${phrase(lang, L, ["请带我去这里。 " + cn, "Qǐng dài wǒ qù zhèlǐ.", "taxi"])}<a class="line" href="/${lang}/essentials/language/">${h[9]}${icon("next")}</a></aside></div>
 ${
   g && j < 2
     ? `<div class="questions"><h3>${j ? "常见问题" : "FAQ"}</h3>${faq[p[0]][j]
         .split("|")
         .map(
           (question, i) =>
             `<details><summary>${question}</summary><p>${copy[[2, 0, 0, 1, 3][i]]}</p></details>`,
         )
         .join("")}</div>`
     : ""
 }
 ${nearby.length ? `<section class="near"><h2>${L[22]}</h2><p>${L[23]}</p>${nearby.map((q) => `<a href="/${lang}/${q[0]}/">${title(q)}<span>${distance(p, q) || "&lt;1"} km</span>${icon("next")}</a>`).join("")}</section>` : ""}
 </section>${dialog(L)}`;
}
export function initGuide(lang, L) {
  const $ = (s) => document.querySelector(s),
    large = $("#largeText");
  if (!large) return;
  large.querySelector("button").onclick = () => large.close();
  const boxes = [...document.querySelectorAll(".checklist input")];
  if (boxes.length) {
    const update = () => {
      const n = boxes.filter((b) => b.checked).length;
      $("progress").value = n;
      $(".checklist output").textContent =
        n +
        " / " +
        boxes.length +
        " · " +
        Math.round((n / boxes.length) * 100) +
        "%";
    };
    const save = () => {
      update();
      try {
        localStorage.setItem(
          "cu-prep",
          JSON.stringify(boxes.filter((b) => b.checked).map((b) => b.value)),
        );
      } catch {
        $(".checklist output").textContent = L[64];
      }
    };
    try {
      const done = JSON.parse(localStorage.getItem("cu-prep") || "[]");
      boxes.forEach((b) => (b.checked = done.includes(b.value)));
    } catch {}
    update();
    $(".checklist").onchange = save;
    $("[data-reset]").onclick = () => {
      boxes.forEach((b) => (b.checked = false));
      save();
    };
  }
  if ($("#nation")) {
    const dn = new Intl.DisplayNames([lang], { type: "region" });
    const regions =
      "US GB AU CA DE FR JP KR IT NL SG ID BR ES NZ IN ZA MX MY RU AE AT AR BE BG BO CH CL CO CR CZ DK EG FI GR HK HU IE IL IS KE KH KZ LA LK MA MO MN NG NO NP PE PH PK PL PT QA RO SA SE TH TR TW UA UY VN AD AF AG AI AL AM AO AQ AS AW AX AZ BA BB BD BF BH BI BJ BL BM BN BQ BS BT BV BW BY BZ CC CD CF CG CI CK CM CN CU CV CW CX CY DJ DM DO DZ EC EE EH ER ET FJ FK FM FO GA GD GE GF GG GH GI GL GM GN GP GQ GS GT GU GW GY HM HN HR HT IM IO IQ IR JE JM JO KG KI KM KN KP KW KY LB LC LI LR LS LT LU LV LY MC MD ME MF MG MH MK ML MM MP MQ MR MS MT MU MV MW MZ NA NC NE NF NI NR NU OM PA PF PG PM PN PR PS PW PY RE RS RW SB SC SD SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TJ TK TL TM TN TO TT TV TZ UG UM UZ VA VC VE VG VI VU WF WS YE YT ZM ZW".split(
        " ",
      );
    regions
      .map((code) => dn.of(code))
      .sort((a, b) => a.localeCompare(b, lang))
      .forEach((name) => $("#nation").add(new Option(name)));
    const render = () => {
      $("#visa").textContent = [
        $("#nation").value,
        $("#passType").value,
        $("#purpose").value,
        $("[type=date]").value,
        lang === "zh"
          ? $("[type=number]").value + " 天"
          : translate(lang)("days") + " " + $("[type=number]").value,
        tasks[languages.indexOf(lang)].split("|")[0],
      ]
        .filter(Boolean)
        .join(" · ");
    };
    const refresh = () => {
      render();
      const transit = $("#purpose").selectedIndex === 1;
      $(".refs a:last-child").hidden = !transit;
    };
    $(".fields").oninput = refresh;
    refresh();
  }
  if ($("#daily"))
    $(".fields").oninput = (e) => {
      if (e.target.id === "currency") $("#rate").value = "";
      const sum =
        Math.max(0, $("#daily").value) *
          Math.max(1, Math.floor($("#days").value)) +
        Math.max(0, $("#rail").value);
      const money = (value, currency) =>
        new Intl.NumberFormat(lang, {
          style: "currency",
          currency,
          currencyDisplay: "code",
        }).format(value);
      $("#total").textContent =
        "CNY " +
        Number(sum.toFixed(2)) +
        ($("#rate").value > 0
          ? " ≈ " + money(sum * $("#rate").value, $("#currency").value)
          : "");
    };
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("button"),
      el = b?.closest(".phrase,.calls");
    if (!el) return;
    const text = el.querySelector("b").textContent;
    const show = () => {
      large.querySelector("div").textContent = text;
      large.showModal();
    };
    if (b.matches(".showPhrase")) show();
    if (b.hasAttribute("data-clip"))
      try {
        await navigator.clipboard.writeText(text);
        b.textContent = L[13];
      } catch {
        show();
      }
    if (b.hasAttribute("data-voice"))
      try {
        const v = new SpeechSynthesisUtterance(text);
        v.lang = "zh-CN";
        v.onerror = () => (b.textContent = L[43]);
        speechSynthesis.cancel();
        speechSynthesis.speak(v);
      } catch {
        b.textContent = L[43];
      }
    if (b.hasAttribute("data-download")) {
      const value =
        el.querySelector(".showPhrase")?.innerText ||
        [...el.querySelectorAll("b,a")].map((a) => a.textContent).join("\n");
      const a = document.createElement("a");
      a.download =
        "China-" + text.slice(0, 20).replace(/[\\/:*?"<>|]/g, "") + ".txt";
      a.href = URL.createObjectURL(
        new Blob(["\ufeff" + value], { type: "text/plain;charset=utf-8" }),
      );
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 3000);
    }
  });
}
