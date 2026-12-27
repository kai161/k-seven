// @ts-check
import { all } from "./spots.js";
import { locale } from "./locale.js";
import { aliases, indexNames, suggestion } from "./discovery.js";
const cache = new Map();
export function searchIndex(lang) {
  if (cache.has(lang)) return cache.get(lang);
  const { title, region } = locale(lang);
  const terms = new Set();
  const matches = all.map((p) => {
    const city = String(
      ("city" in p && p.city) ||
        all.flatMap((q) =>
          "parent" in q && q.parent === p[0] ? [q.city] : [],
        )[0] ||
        "",
    );
    const names = [
      ...p.slice(1, 5),
      city,
      city.split(" ").slice(0, -1).join(" "),
      title(p),
      region(p[3]),
      ...(aliases[p[0]] || []),
    ];
    names.forEach((name) => terms.add(name));
    return indexNames(names);
  });
  const index = {
    matches,
    recover(el, input, query, reset) {
      el.querySelector(".retry-search")?.remove();
      const name = suggestion(query, [...terms]);
      if (!name) return;
      const button = document.createElement("button");
      button.className = "retry-search line";
      button.textContent = name;
      button.onclick = () => {
        reset();
        input.value = name;
        input.dispatchEvent(new Event("input"));
        input.focus();
      };
      el.append(button);
    },
  };
  cache.set(lang, index);
  return index;
}
