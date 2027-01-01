import { aliases } from "./discovery.js";
import { shareDialog } from "./sharing.js";
import { journey, allGuides, cityTrips, guidePaths } from "./journeys.js";
import { renderJourney, planner } from "./journey-page.js";
import { experience } from "./immersive.js";
import { topics, headings } from "./guide-data.js";
import { atlasHead } from "./atlas.js";
import { translate } from "./travel-text.js";
import { guide, practical } from "./essentials.js";
import { all, placesInRegion, spotText } from "./spots.js";
import { moreSpots } from "./more-spots.js";
import { visitInfo } from "./visit.js";
import { shot, caption } from "./photography.js";
import { places, regions } from "./data.js";
import { locale, displayNames, languages, routes, distance } from "./locale.js";
import { mapMarkup } from "./map.js";
import {
  icon,
  btn,
  photo,
  slot,
  brand,
  cover,
  placePreview,
  alternate,
  heading,
  row,
} from "./ui.js";
export const href = (lang, id) =>
  "/" + lang + "/" + (id === "home" ? "" : id + "/");
export function page(lang, id, list = []) {
  const { labels: L, title, desc, region } = locale(lang),
    url = (k) => href(lang, k);
  const link = (k, s, c = "") => `<a class="${c}" href="${url(k)}">${s}</a>`;
  const share = btn("share", L[3], "line", "share");
  const p = all.find((q) => q[0] === id),
    r = regions.includes(id);
  const count = (ps) => L[47] + " · " + ps.length.toLocaleString(lang);
  const t = translate(lang);
  const topic = id.split("/")[1];
  const guideTitle = journey(lang, "guides").name;
  const name = allGuides.includes(id)
    ? journey(lang, id).name
    : topic
      ? headings[languages.indexOf(lang)].split("|")[topics.indexOf(topic)]
      : id === "essentials"
        ? t("essentials")
        : p
          ? title(p)
          : r
            ? region(id)
            : L[{ home: 61, regions: 1, saved: 2, routes: 18, trip: 53 }[id]];
  const language = `<label class="language">${icon("globe")}<span>${displayNames[languages.indexOf(lang)]}</span><b>${lang.split("-")[0].toUpperCase()}</b>${icon("down")}<select id="language" aria-label="Language / 语言 / Idioma" dir="auto">${languages.map((l, i) => `<option value="${l}" ${l === lang ? "selected" : ""}>${displayNames[i]}</option>`).join("")}</select></label>`;
  const header = `<header><div class="wrap bar">${link("home", brand, "brand")}<nav id="nav"><a href="${url("home")}#atlas">${L[0]}</a>${link("guides", t("guides"), allGuides.includes(id) ? "current" : "")}${["regions", "routes", "essentials", "saved"].map((k, i) => link(k, k === "essentials" ? t(k) : (k === "saved" ? icon("heart") : "") + L[[1, 18, 0, 2][i]], id === k || (r && k === "regions") ? "current" : "")).join("")}</nav><div class="utility"><button aria-label="${L[3]}" title="${L[3]}" data-action="share">${icon("share")}</button>${language}<button id="menu" aria-label="${L[1]} / ${L[18]}" aria-controls="nav" aria-expanded="false">${icon("menu")}</button></div></div></header>`;

  const tile = (q) =>
    `<div class="destination" data-slug="${q[0]}">${link(
      q[0],
      `<figure>${shot(q, lang, title)}${caption(q, lang)}</figure><div><small>${region(q[3])}</small><h3>${title(q)}</h3><span>${alternate(q, lang)}</span></div>`,
      "card",
    )}${id === "saved" && list.length ? "" : `<button class="favorite" data-action="save" data-key="${q[0]}" aria-label="${L[10]} · ${title(q)}">${icon("heart")}</button>`}</div>`;
  const cards = (ps) => '<div class="grid">' + ps.map(tile).join("") + "</div>";
  const terrain = '<div id="terrain" data-terrain></div>';
  const routeLink = (ids) =>
    `<a class="dark" href="${url("trip")}?stops=${ids.map((n) => places[n][0]).join(",")}">${L[44]}</a>`;
  const itinerary = (ids, i) =>
    `<section class="route"><div><h2>${L[19 + i]}</h2><ol>${ids.map((n) => "<li>" + link(places[n][0], title(places[n])) + "</li>").join("")}</ol>${routeLink(ids)}</div><figure>${i === 0 ? photo("beijing") : i === 2 ? photo("shanghai") : shot(places[5], lang, title)}</figure></section>`;
  const helper = (q) =>
    `<div class="actions" data-place="${q[0]}">${btn("speak", L[25], "line", "listen")}${btn("copy", L[34], "line", "copy")}<a class="line" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q[2] + " " + q[4])}">${icon("pin")}${L[24]}</a></div><output></output>`;
  const alias =
    lang === "en" && aliases[id]
      ? "<p class=alias>" + aliases[id][0] + "</p>"
      : "";
  const cityTrip = p && cityTrips.find((t) => t.hero === (p.parent || id));
  const cityLink = cityTrip
    ? link(
        cityTrip.path,
        journey(lang, cityTrip.path).name + icon("next"),
        "line",
      )
    : "";
  const featuredTrips = () => `<section class="featured-trips">
    <div class="row"><h2>${t("cityTrips")}</h2>${link("guides", guideTitle + icon("next"))}</div>
    <p>${t("planIntro")}</p>
    <div class="city-photos">${cityTrips
      .map(({ path, hero }) => {
        const g = journey(lang, path);
        const stops = g.cities[0].days.map((day) =>
          title(all.find((p) => p[0] === day[0])),
        );
        return link(
          path,
          shot(
            all.find((p) => p[0] === hero),
            lang,
            title,
          ) +
            "<h3>" +
            g.name +
            icon("next") +
            "</h3><p>" +
            stops.join(" · ") +
            "</p>",
        );
      })
      .join("")}</div></section>`;
  let body = "";
  if (id === "home") {
    const slides = ["wall", "bund", "army", "panda"].map((key) =>
      places.find(([slug]) => slug === key),
    );
    const view = (key, n, glyph) =>
      `<button data-view="${key}" aria-label="${L[n]}" title="${L[n]}">${glyph ? icon(glyph) : L[n]}</button>`;
    body = `${cover(slides, languages.indexOf(lang), L, title, region, url)}
<div class="wrap flow"><div class="resume" hidden></div>
${featuredTrips()}
<section id="atlas" tabindex="-1">${atlasHead(lang, L)}<div class="map-panel"><div class="tools">${view("out", 32, "minus") + view("in", 31, "plus") + view("reset", 28) + view("tilt", 45, "tilt")}<button data-full aria-pressed="false" aria-label="${["Fullscreen", "全屏", "Pantalla completa", "Tela cheia", "Layar penuh", "ملء الشاشة", "Plein écran", "Vollbild", "全画面", "Volledig scherm", "Schermo intero", "전체 화면"][languages.indexOf(lang)]}">${icon("full")}</button></div>${mapMarkup(L, region, url)}<div class="islands">${view("east", 29) + view("south", 30)}</div><div class="credit">GS(2019)1818 · <a href="/china.jpg" target="_blank">${L[33]}</a></div></div></section>
<section class="prepare"><h2>${link("guides", guideTitle + icon("next"))}</h2>${link("essentials", t("check") + icon("next"), "dark")}</section>${slot("after-map")}
<section id="find" tabindex="-1">${row("<h2>" + L[8] + "</h2>", '<label class="search-field">' + icon("search") + '<input type="search" aria-label="' + L[56] + '" placeholder="' + L[9] + '"></label>')}
<div class="filters">${[14, 15, 16, 17].map((n) => btn(n, L[n], n === 14 ? "on" : "")).join("")}</div><p id="empty" hidden>${L[26]}</p>${cards([...new Set([0, 5, 8, 4, 2, 3, 7, 29].map((i) => places[i]).concat(all))])}<button id="expand" class="line" aria-expanded="false">${L[14]} · ${all.length} ${icon("down")}</button></section>
<section class="mountains"><div><h2>${title(places[5])}</h2><p>${desc(places[5])}</p>${terrain}<div class="models">${[0, 8].map((i) => `<a href="${url(places[i][0])}#tour">${title(places[i])} · 360° / 4K</a>`).join("")}</div></div><figure><img class="photo" loading="lazy" src="/photos/places/peaks-1400.webp" alt="${L[65]}"></figure></section>
<section class="trips">${row("<h2>" + L[18] + "</h2>", link("routes", L[14] + " " + icon("next")))}<div class="sample-trip"><h3>${L[19]}</h3><ol>${routes[0].map((n) => `<li>${link(places[n][0], placePreview(places[n]) + "<span>" + title(places[n]) + "<small>" + region(places[n][3]) + "</small></span>")}</li>`).join("")}</ol>${routeLink(routes[0])}</div></section>

<section class="helper"><div><h2>${title(places[8])}</h2><p>${alternate(places[8], lang)}</p>${helper(places[8])}</div><figure>${photo("bund")}</figure></section>
<section class="plan">${icon("heart")}<div><h2>${L[40]}</h2><p>${L[27]}</p></div>${link("saved", L[2], "dark")}</section></div>`;
  } else if (allGuides.includes(id)) {
    body = renderJourney(lang, id);
  } else if (id.startsWith("essentials")) {
    body = guide(lang, L, topic);
  } else if (p?.parent) {
    const [, kind, time, why] = spotText(p, languages.indexOf(lang));
    body = `<article class="wrap detail">${link(p[3], icon("back") + region(p[3]), "crumb")}<section class="feature"><figure>${shot(p, lang, title, true)}</figure><div>${heading(name, alternate(p, lang))}${alias}${row(btn("save", L[10], "dark", "heart"), share)}<p>${why}</p><b>${kind} · ${L[48]} · ${time}</b><p>${p.city}</p>${helper(p)}${cityLink}</div></section>${practical(lang, p, L)}${terrain}${moreSpots(p, lang)}</article>`;
  } else if (p) {
    const near = places
      .filter((q) => q !== p && distance(p, q) > 20)
      .sort((a, b) => distance(a, p) - distance(b, p))
      .slice(0, 3);
    body = `<article class="wrap detail">${link(p[3], icon("back") + region(p[3]), "crumb")}
<section class="feature"><figure>${shot(p, lang, title, true)}${caption(p, lang)}</figure><div>${heading(name, alternate(p, lang))}${alias}${row(btn("save", L[10], "dark", "heart"), share)}${visitInfo(lang, id, L)}${helper(p)}${cityLink}</div></section>
${experience(id, lang, L)}${practical(lang, p, L)}${moreSpots(p, lang, L)}${terrain}${slot("detail")}
<section class="near"><h2>${t("next")}</h2><p>${L[23]}</p>${near.map((q) => link(q[0], placePreview(q) + title(q) + "<span>" + distance(p, q) + " km</span>" + icon("next"))).join("")}</section><a href="${url("home")}#atlas" class="line">${L[57]}</a></article>`;
  } else if (r) {
    const local = placesInRegion(id);
    const cityIndex = cityTrips.findIndex((trip) =>
      local.some((place) => place[0] === trip.hero),
    );
    const routesHere =
      cityIndex < 0
        ? ""
        : [cityTrips[cityIndex].path, ...guidePaths.slice(1)]
            .map((path) => {
              const guide = journey(lang, path);
              const index = guide.cities.findIndex((c) => c.city === cityIndex);
              if (index < 0) return "";
              const first =
                1 +
                guide.cities
                  .slice(0, index)
                  .reduce((sum, c) => sum + c.days.length, 0);
              const label = guide.solo
                ? guide.name
                : guide.name +
                  " · " +
                  guide.s[4 + cityIndex] +
                  " · " +
                  guide.s[2].replace("#", first);
              return `<a href="${url(path)}${guide.solo ? "" : "#day-" + first}"><span>${label}</span>${icon("next")}</a>`;
            })
            .join("");
    const subtitle = lang === "zh" ? id.replaceAll("-", " ") : local[0][4];
    const highlights = local
      .filter((q) => !q.parent)
      .map(
        (q) =>
          `<details><summary>${title(q)} · ${L[48]}</summary>${visitInfo(lang, q[0], L)}</details>`,
      )
      .join("");
    body = `<article class="wrap region">${link("regions", icon("back") + L[1], "crumb")}${row(heading(name, subtitle + " · " + count(local)), share)}${routesHere ? `<section class="region-itineraries"><h2>${t("guides")}</h2><div class="journey-menu">${routesHere}</div></section>` : ""}${cards(local)}${highlights}${terrain}${slot("region")}<a class="line" href="${url("home")}#atlas">${L[57]}</a></article>`;
  } else if (id === "regions") {
    body =
      '<article class="wrap">' +
      heading(name, count(all)) +
      '<div class="directory">' +
      regions
        .map((k) => {
          const ps = placesInRegion(k);
          return link(
            k,
            placePreview(ps[0]) +
              "<div><h3>" +
              region(k) +
              "</h3><small>" +
              count(ps) +
              "</small><span>" +
              ps.map(title).join(" · ") +
              "</span></div>" +
              icon("next"),
          );
        })
        .join("") +
      "</div></article>";
  } else if (id === "routes") {
    body =
      '<article class="wrap">' +
      heading(name) +
      planner(lang) +
      '<h2 class="theme-title">' +
      L[62] +
      "</h2>" +
      routes.map(itinerary).join("") +
      "</article>";
  } else {
    const ps = list.map((k) => all.find((q) => q[0] === k)).filter(Boolean);
    body =
      '<article class="wrap saved">' +
      row(heading(name), ps.length ? share : "") +
      (id === "saved"
        ? '<section class="route-library" hidden></section>'
        : "") +
      (ps.length
        ? (id === "trip" ? btn("import", L[59], "dark", "heart") : "") +
          '<button class="line" data-offline>' +
          t("download") +
          " · TXT</button>" +
          ps
            .map(
              (q, i) =>
                `<div class="stop">${link(q[0], i + 1 + ". " + title(q))}<span>${i ? distance(q, ps[i - 1]) + " km" : ""}</span>${id === "saved" ? (i ? btn("up-" + i, L[41], "", "up") : "") + (i < ps.length - 1 ? btn("down-" + i, t("moveDown"), "", "down") : "") + btn("remove-" + i, L[42], "", "close") : ""}</div>`,
            )
            .join("") +
          "<p>" +
          L[23] +
          " · " +
          L[63] +
          "</p>" +
          cards(ps)
        : '<div class="blank"><div>' +
          icon("heart") +
          "<p>" +
          L[27] +
          "</p>" +
          `<a class="dark" href="${url("home")}#find">${L[8]}</a>` +
          "</div>" +
          photo("shanghai") +
          "</div>" +
          (id === "saved" ? cards([0, 5, 7, 8].map((i) => places[i])) : "")) +
      "</article>";
  }
  return {
    name,
    html:
      header +
      "<main>" +
      body +
      "</main>" +
      `<footer><div class="wrap">${link("home", brand, "brand")}${link("regions", L[1])}${link("routes", L[18])}<a href="https://www.gov.cn/guoqing/">${L[55]} · 中国政府网</a></div></footer>${shareDialog(L, languages.indexOf(lang))}`,
  };
}
