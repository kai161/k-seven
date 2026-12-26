import { journey, guidePaths } from "./journeys.js";
import { all } from "./spots.js";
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
export function renderJourney(lang, id) {
  const { s, n, name, route, cities, intro, hero } = journey(lang, id);
  const { title, desc, labels: L } = locale(lang),
    j = languages.indexOf(lang);
  const url = (k) => "/" + lang + "/" + k + "/";
  const place = (k) => all.find((p) => p[0] === k);
  const other = guidePaths
    .slice(1)
    .filter((k) => k !== id)
    .map((k) => {
      const g = journey(lang, k);
      return `<a href="${url(k)}">${shot(place(g.hero), lang, title)}<h3>${g.name} ${icon("next")}</h3><p>${g.route}</p></a>`;
    })
    .join("");
  const menu = topics
    .map(
      (k, i) =>
        `<a href="${url("essentials/" + k)}">${headings[j].split("|")[i]}${icon("next")}</a>`,
    )
    .join("");
  let day = 0;
  const timeline = cities
    .map(
      ({ city, days }) =>
        `<section class="journey-city"><h2>${s[4 + city]}</h2><div>${days
          .map((keys, i) => {
            const stops = keys.map(place);
            return `<section><small>${s[2].replace("#", ++day)}${!i && city ? " · " + s[8] : ""}</small><h3>${stops.map((p) => `<a href="${url(p[0])}">${title(p)}</a>`).join(" · ")}</h3><p>${advice[keys[0]]?.[j] || (!i && city ? s[9] + " " : "") + stops.map(desc).join(" ")}</p></section>`;
          })
          .join("")}</div></section>`,
    )
    .join("");
  const stops = cities.flatMap((c) => c.days.flat()).join(",");
  return `<article class="wrap journal">
 <a class="crumb" href="${n ? url("guides") : "/" + lang + "/#atlas"}">${icon("back")}${n ? s[0] : L[0]}</a>
 <section class="journey-lead"><div><h1>${name}</h1>${n ? `<b>${route}</b>` : ""}<p>${intro}</p><a class="dark" href="${n ? url("trip") + "?stops=" + stops : "#length"}">${n ? L[44] : L[18]}${icon("next")}</a></div>${shot(place(hero), lang, title, true)}</section>
 ${n ? timeline + `<a class="dark" href="${url("trip")}?stops=${stops}">${L[44]}${icon("next")}</a>` : ""}
 <section id="length"><h2>${L[18]}</h2><div class="journey-options">${other}</div></section>
 <section><h2>${s[10]}</h2><div class="journey-menu">${menu}</div></section></article>`;
}
