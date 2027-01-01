import { journey, guidePaths, cityTrips, guideHeading } from "./journeys.js";
import { translate } from "./travel-text.js";
import { all, spotText } from "./spots.js";
import { locale, languages } from "./locale.js";
import { headings, topics } from "./guide-data.js";
import { shot } from "./photography.js";
import { icon } from "./ui.js";

const advice = {
  "wall-shichahai": [
    "After check-in, pick one shore and follow it until dinner. Leave the first evening unbooked in case your flight is late.",
    "办完入住，沿一侧湖岸走到晚饭时间。第一晚不订限时入场的景点，给航班晚点留余地。",
  ],
  "wall-forbidden-city": [
    "Book the palace first. Walk north through the courtyards and finish on Jingshan for a view back over the roofs. If the palace is unavailable, swap this day with the temple day.",
    "先约故宫，沿中轴线向北，出宫后上景山回望屋顶。若当天约不到，可与天坛那天对调。",
  ],
  wall: [
    "Agree on a return pickup before climbing. Pick a watchtower as your turnaround point and skip any timed evening booking back in Beijing.",
    "登城前约好返程集合点。挑一座敌楼作为折返点，晚上回京后不安排定时活动。",
  ],
  "wall-tiantan": [
    "Walk the temple grounds in the morning. The Summer Palace is across town, so choose a short lakeside section or skip it if you want an easier afternoon.",
    "上午逛天坛，下午去颐和园要穿城。只走一段湖岸，想轻松些也可以省去下午行程。",
  ],
  "army-yongning-gate": [
    "Take the train from Beijing to Xi’an. Drop bags first and walk a short section of the wall near the south gate if time allows.",
    "从北京乘火车到西安。先放行李，时间允许就从永宁门上城墙走一小段。",
  ],
  army: [
    "Use the morning for the pits. Leave enough time for the second site and shuttle before returning to town. Keep the original booking document with you.",
    "上午看俑坑，下午给丽山园和摆渡车留时间。随身带好预约使用的证件原件。",
  ],
  "army-dayanta": [
    "Start around the pagoda in the afternoon and stay for the lights. Keep your morning free for a slow breakfast or laundry.",
    "下午从大雁塔一带出发，傍晚走到大唐不夜城。上午可慢慢吃早餐，顺便洗衣。",
  ],
  "panda-kuanzhai-xiangzi": [
    "Travel by train from Xi’an to Chengdu. Save the alleys for an easy evening, then get an early night before the panda visit.",
    "从西安乘火车到成都。晚饭前后逛宽窄巷子，早点休息，第二天去熊猫基地。",
  ],
  panda: [
    "Book a morning slot if available. Choose a short loop through the enclosures and return to town for tea instead of trying to cover every path.",
    "尽量预约上午场。挑一小段兽舍环线，下午回市区喝茶，不必走完所有步道。",
  ],
  "panda-wuhou-ci": [
    "Visit the shrine first for the history, then walk into Jinli for snacks. These adjacent stops make a good short day.",
    "先逛武侯祠了解三国历史，再去旁边的锦里尝小吃。两处相邻，适合少走路的一天。",
  ],
  "panda-du-fu-caotang": [
    "Choose the cottage gardens for a quiet morning. Treat the monastery as optional and use the afternoon to pack for Shanghai.",
    "早上在杜甫草堂的庭园里慢走。文殊院可按体力取舍，下午整理去上海的行李。",
  ],
  bund: [
    "Compare arrival times and the journey from the terminal to your hotel. After dropping bags, walk north along the Bund around dusk.",
    "比较抵达时间和车站或机场到酒店的路程。放下行李，傍晚沿外滩向北走。",
  ],
  "bund-yu-garden": [
    "Begin in the garden before crossing the river. Look back from Lujiazui at the waterfront you walked the evening before.",
    "先游豫园，再过江到陆家嘴，回望前一晚走过的外滩。",
  ],
  "bund-wukang-road": [
    "Keep the final walk short. Check the airport code and leave a buffer for luggage pickup and the journey to your terminal.",
    "最后一天只安排短途散步。确认机场代码，留出取行李和前往航站楼的时间。",
  ],
};
const localTips = {
  "wall-tiantan": [
    "Start at the Temple of Heaven. Rest after lunch and head to Shichahai for an evening walk by the water.",
    "上午逛天坛，午饭后休息，傍晚到什刹海沿湖散步。",
  ],
  "army-yongning-gate": [
    "Start at the south gate. Walk a short stretch of the wall and come back before dinner. Keep the rest of the day free for arrival.",
    "从永宁门上城墙，走一小段后原路返回。当天不排其他景点，方便抵达后安顿。",
  ],
  "army-shaanxi-history-museum": [
    "Check museum availability first. If you cannot get a slot, start at the pagoda in the afternoon and stay for the evening lights.",
    "先确认博物馆预约情况。若约不到，下午从大雁塔出发，傍晚逛大唐不夜城。",
  ],
  "panda-du-fu-caotang": [
    "Spend the morning in the cottage gardens. Leave the alleys for lunch and skip them if you have a train to catch.",
    "上午慢逛草堂，中午去宽窄巷子吃饭。若要赶车，可省去巷子。",
  ],
  "bund-yu-garden": [
    "Visit the garden first. Leave time for lunch in the old town and walk along the Bund as the lights come on.",
    "上午逛豫园，午饭留在老城厢，傍晚等灯光亮起再沿外滩散步。",
  ],
  "bund-shanghai-museum-east": [
    "Check that your booking is for the East Museum. Pick one gallery to explore slowly, then head to the river at Lujiazui.",
    "确认预约的是东馆，挑一个展厅细看，再到陆家嘴江边散步。",
  ],
};

export function dayTip(lang, solo, transfer, keys) {
  const { desc } = locale(lang),
    j = languages.indexOf(lang);
  const stops = keys.map((key) => all.find((p) => p[0] === key));
  return (
    ((solo && localTips[keys[0]]) || advice[keys[0]])?.[j] ||
    (!solo && transfer ? journey(lang, "guides").s[9] + " " : "") +
      stops
        .map((p) => {
          if (!p.parent) return desc(p);
          const [, , time, why] = spotText(p, j);
          return why + " (" + time + ")";
        })
        .join(" · ")
  );
}
function tripTools(t, lang) {
  return `<div class="trip-tools"><label>${t("departureDate")}<input type="date" id="trip-start" min="1000-01-01" max="9999-12-15"></label><output class="trip-range" aria-live="polite"></output><button class="line" data-calendar title="${t("calendar")} · ICS" disabled>${icon("calendar")}${t("calendar")}</button><button class="line" data-offline title="${t("download")} · TXT">${icon("download")}${t("download")}</button><button class="line" data-guide-save hidden></button><a class="prep-link" href="/${lang}/essentials/#checklist">${t("check")} <span data-prep-count></span>${icon("next")}</a></div>`;
}
function budgetLink(lang, id) {
  return `<a class="budget-link" href="/${lang}/essentials/budget/?route=${id}">${headings[languages.indexOf(lang)].split("|")[10]} ${icon("next")}</a>`;
}
export function previewTrip(lang, id) {
  const { s, cities, hero, name, route, solo } = journey(lang, id);
  const { title, labels: L } = locale(lang);
  const place = (key) => all.find((p) => p[0] === key);
  let day = 0;
  const rows = cities.flatMap(({ city, days }) =>
    days.map((keys) => {
      const label = s[2].replace("#", ++day);
      return `<li><small>${label}<time></time></small><a href="/${lang}/${id}/#day-${day}">${solo ? "" : s[4 + city] + " · "}${keys.map((key) => title(place(key))).join(" · ")}</a></li>`;
    }),
  );
  return `<div class="plan-photo">${shot(place(hero), lang, title, true)}<strong>${solo ? name : route}</strong></div><ol>${rows.join("")}</ol><a class="full-plan" href="/${lang}/${id}/">${L[44]}${icon("next")}</a>${budgetLink(lang, id)}`;
}
export function planner(lang) {
  const t = translate(lang),
    { labels: L } = locale(lang);
  const options = [...cityTrips.map((c) => c.path), ...guidePaths.slice(1)];
  return `<section class="planner"><div class="plan-form"><h2>${L[40]}</h2><p>${t("planIntro")}</p><label>${L[18]}<select id="plan-route">${options.map((id) => `<option value="${id}">${journey(lang, id).name}</option>`).join("")}</select></label>${tripTools(t, lang)}</div><div class="plan-preview" aria-live="polite">${previewTrip(lang, options[0])}</div></section>`;
}
const paceAdvice = {
  7: "Choose this week if the Great Wall and the Bund are your priorities. With one change of city, you can keep a full day for Mutianyu. If you land late, skip the first evening walk at Shichahai.",
  10: "Is ten days enough for Beijing, Xi’an and Shanghai? This plan counts the moves on days 5 and 8 as part of the ten days. Keep the Terracotta Warriors on day 6. If you lose a day, shorten the Shanghai walks before squeezing the warriors into arrival day.",
  14: "The extra four days go to Chengdu. Choose this route for pandas, tea in People’s Park and the gardens at Du Fu Cottage. For fewer hotel changes, stretch the ten-day plan over two weeks and keep the extra nights in your favourite cities.",
};
function dayRanges(g) {
  let end = 0;
  return g.cities
    .map(({ city, days }) => {
      const start = end + 1;
      end += days.length;
      return `<a href="#day-${start}">${g.s[4 + city]} · ${g.s[2].replace("#", start)}–${g.s[2].replace("#", end)}</a>`;
    })
    .join(" · ");
}
export function renderJourney(lang, id) {
  const heading = guideHeading(lang, id);
  const t = translate(lang);
  const current = journey(lang, id);
  const { s, n, route, cities, intro, hero, solo } = current;
  const { title, labels: L } = locale(lang),
    j = languages.indexOf(lang);
  const url = (k) => "/" + lang + "/" + k + "/";
  const place = (k) => all.find((p) => p[0] === k);
  const cityMenu = cityTrips
    .filter((c) => c.path !== id)
    .map((c) => {
      const g = journey(lang, c.path);
      return `<a href="${url(c.path)}"><span>${g.name}</span>${icon("next")}</a>`;
    })
    .join("");
  const overview = solo
    ? cities[0].days
        .map(
          (keys, i) =>
            `<a href="#day-${i + 1}">${s[2].replace("#", i + 1)} · ${title(place(keys[0]))}</a>`,
        )
        .join("<br>")
    : intro;
  const other = guidePaths
    .slice(1)
    .filter((k) => k !== id)
    .map((k) => {
      const g = journey(lang, k);
      return `<a href="${url(k)}">${shot(place(g.hero), lang, title)}<h3>${g.name} ${icon("next")}</h3><p>${g.route}</p>${lang === "en" && !n ? `<p class="pace">${paceAdvice[g.n]}</p>` : ""}</a>`;
    })
    .join("");
  const menu = topics
    .map(
      (k, i) =>
        `<a href="${url("essentials/" + k)}${n && i === 10 ? "?route=" + id : ""}">${headings[j].split("|")[i]}${icon("next")}</a>`,
    )
    .join("");
  let day = 0;
  const timeline = cities
    .map(
      ({ city, days }) =>
        `<section class="journey-city"><h2>${s[4 + city]}</h2><div>${days
          .map((keys, i) => {
            const stops = keys.map(place);
            return `<section id="day-${++day}"><small>${s[2].replace("#", day)}${!solo && !i && city ? " · " + s[8] : ""}<time></time></small><h3>${stops.map((p) => `<a href="${url(p[0])}">${title(p)}</a>`).join(" · ")}</h3><p>${dayTip(
              lang,
              solo,
              !i && city,
              keys,
            )}</p></section>`;
          })
          .join("")}</div></section>`,
    )
    .join("");
  const stops = cities.flatMap((c) => c.days.flat()).join(",");
  return `<article class="wrap journal">
 <a class="crumb" href="${n ? url("guides") : "/" + lang + "/#atlas"}">${icon("back")}${n ? s[0] : L[0]}</a>
 ${n ? `<section class="journey-lead"><div><h1>${heading}</h1>${!solo ? `<b>${route}</b>` : ""}<p>${overview}</p>${!solo ? `<p class="day-ranges">${dayRanges(current)}</p>` : ""}${tripTools(t, lang)}${budgetLink(lang, id)}<a class="dark" href="${url("trip")}?stops=${stops}">${L[44]}${icon("next")}</a></div>${shot(place(hero), lang, title, true)}</section>` : `<h1>${heading}</h1>${lang === "en" ? `<a class="line" href="#length">Compare 7, 10 and 14 days ${icon("down")}</a>` : ""}${planner(lang)}`}
 ${n ? timeline + `<a class="dark" href="${url("trip")}?stops=${stops}">${L[44]}${icon("next")}</a>` : ""}
 <section id="city-trips"><h2>${t("cityTrips")}</h2><div class="journey-menu">${cityMenu}</div></section>
 <section id="length"><h2>${lang === "en" && !n ? "How many days do you need in China?" : L[18]}</h2><div class="journey-options">${other}</div></section>
 <section><h2>${s[10]}</h2><div class="journey-menu">${menu}</div></section></article>`;
}
