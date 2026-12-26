import { languageCookie, languages } from "./languages.js";

export const config = { matcher: ["/"] };

// First entry is the regional default. Use browser preferences only where
// several of the site's languages are common in the same market.
const regions = new Map();
for (const [codes, options] of [
  ["CN HK MO TW", ["zh"]],
  ["AR BO CL CO CR CU DO EC ES GQ GT HN MX NI PA PE PR PY SV UY VE", ["es"]],
  ["AO BR CV GW MZ PT ST TL", ["pt-BR"]],
  ["ID", ["id"]],
  ["AE BH EG IQ JO KW LY OM PS QA SA SD SO SY YE", ["ar"]],
  ["DJ DZ KM LB MA MR TN", ["ar", "fr"]],
  [
    "BF BJ BL CD CF CG CI FR GA GF GN GP MC MF ML MQ NC NE PF PM RE SN TD TG WF YT",
    ["fr"],
  ],
  ["CM MG MU RW SC VU", ["fr", "en"]],
  ["AT DE LI", ["de"]],
  ["JP", ["ja"]],
  ["AW BQ CW NL SR SX", ["nl"]],
  ["IT SM VA", ["it"]],
  ["KP KR", ["ko"]],
  ["BE", ["nl", "fr", "de"]],
  ["CA", ["en", "fr"]],
  ["CH", ["de", "fr", "it"]],
  ["LU", ["fr", "de"]],
  ["SG", ["en", "zh"]],
]) {
  for (const code of codes.split(" ")) regions.set(code, options);
}

function homeLanguage(headers) {
  const saved = headers
    .get("cookie")
    ?.split(/;\s*/)
    .find((item) => item.startsWith(languageCookie + "="))
    ?.slice(languageCookie.length + 1);
  if (languages.includes(saved)) return saved;

  const country = headers.get("x-vercel-ip-country")?.toUpperCase();
  const options = regions.get(country);
  if (!options) return "en";
  if (options.length === 1) return options[0];

  let best = options[0];
  let weight = 0;
  for (const entry of (headers.get("accept-language") || "").split(",")) {
    const match = entry
      .trim()
      .match(/^([a-z]{2})(?:-[a-z0-9]+)*(?:\s*;\s*q=(\d(?:\.\d+)?))?$/i);
    if (!match) continue;
    const language = match[1].toLowerCase();
    const q = Number(match[2] ?? 1);
    if (q > weight && q <= 1 && options.includes(language)) {
      best = language;
      weight = q;
    }
  }
  return best;
}

export default function middleware(request) {
  const url = new URL(request.url);
  if (url.pathname !== "/" || !["GET", "HEAD"].includes(request.method)) return;
  const language = homeLanguage(request.headers);
  return new Response(null, {
    status: 307,
    headers: {
      Location: "/" + language + "/" + url.search,
      "Cache-Control": "private, no-store",
      Vary: "Cookie, X-Vercel-IP-Country, Accept-Language",
    },
  });
}
