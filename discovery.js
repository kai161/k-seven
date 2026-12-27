/** @type {Record<string,string[]>} */
export const aliases = {
  "wall-tiantan": ["Temple of Heaven", "Tian Tan"],
  "wall-yiheyuan": ["Summer Palace", "Yi He Yuan"],
  "wall-forbidden-city": ["Palace Museum", "Gugong"],
  "wall-yonghegong": ["Lama Temple"],
  "army-dayanta": ["Giant Wild Goose Pagoda", "Big Wild Goose Pagoda"],
  "army-yongning-gate": ["Xi’an City Wall", "South Gate"],
  wall: ["Mutianyu Great Wall", "Great Wall of China"],
  army: ["Terracotta Warriors", "Terra Cotta Army"],
  panda: ["Chengdu Pandas", "Giant Panda Breeding Research Base"],
  "bund-yu-garden": ["Yuyuan Garden"],
  bund: ["Waitan", "Shanghai Bund"],
  "west-lake": ["Xihu"],
  "victoria-peak": ["The Peak"],
};
/** @param {string} value */
export function normalize(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f'’]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}
/** @param {string[]} fields */
export function indexNames(fields) {
  const names = fields.map(normalize).filter(Boolean);
  return (/** @type {string} */ query) => {
    if (!query) return true;
    if (query === "xian")
      return names.some((name) => name.split(" ").includes("xian"));
    return (
      names.some(
        (name) =>
          name.includes(query) ||
          name.replaceAll(" ", "").includes(query.replaceAll(" ", "")),
      ) ||
      query
        .split(" ")
        .every((token) => names.some((name) => name.includes(token)))
    );
  };
}
/** @param {string} a @param {string} b */
function typo(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length !== b.length)
    return (
      a.slice(i + Number(a.length > b.length)) ===
      b.slice(i + Number(b.length > a.length))
    );
  return (
    a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] &&
      b[i] === a[i + 1] &&
      a.slice(i + 2) === b.slice(i + 2))
  );
}
/** @param {string} query @param {string[]} candidates */
export function suggestion(query, candidates) {
  if (query.length < 4 || query.length > 90) return;
  return candidates.find((name) => typo(query, normalize(name)));
}

/** @param {unknown} values @param {string[]} allowed */
export function validRoutes(values, allowed) {
  return Array.isArray(values)
    ? [...new Set(values.filter((id) => allowed.includes(id)))]
    : [];
}

/** @param {string} text */
export function escapeMarkup(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/** @param {number} daily @param {number} days @param {number} rail @param {number} people @param {number} shared */
export function estimate(daily, days, rail, people, shared) {
  if (
    ![days, people].every((n) => Number.isSafeInteger(n) && n > 0) ||
    ![daily, rail, shared].every((v) => v >= 0 && Number.isFinite(v))
  )
    return null;
  const part = Math.round(daily * 100) * days * people;
  const fares = Math.round(rail * 100) * people;
  const sum = part + fares + Math.round(shared * 100);
  if (!Number.isSafeInteger(sum)) return null;
  return {
    part: part / 100,
    fares: fares / 100,
    total: sum / 100,
    each: Math.round(sum / people) / 100,
  };
}

/** @param {string[]} ordered @param {unknown} raw @param {string} current */
export function preparation(ordered, raw, current) {
  const done = new Set(validRoutes(raw, ordered));
  const start = ordered.indexOf(current) + 1;
  const next = [...ordered.slice(start), ...ordered.slice(0, start)].find(
    (key) => key !== current && !done.has(key),
  );
  return { done, next };
}
