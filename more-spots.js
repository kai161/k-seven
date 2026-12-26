import { languages } from "./locale.js";
import { icon } from "./ui.js";
import { extra, spotText } from "./spots.js";
export function moreSpots(p, lang) {
  const spots = extra.filter((q) => q.parent === (p.parent || p[0]) && q !== p),
    j = languages.indexOf(lang),
    zh = j === 1;
  return `<section class="more-spots"><h2>${spotText(spots[0], j)[0]} · <bdi>${zh ? spots[0][4] : spots[0].city}</bdi></h2><div>${spots
    .map((q) => {
      const [, kind, time] = spotText(q, j);
      return `<a href="/${lang}/${q[0]}/"><span><strong>${zh ? q[2] : q[1]}</strong>${zh ? "" : "<bdi>" + q[2] + "</bdi>"}<small>${kind} · ${time}</small></span>${icon("next")}</a>`;
    })
    .join("")}</div></section>`;
}
