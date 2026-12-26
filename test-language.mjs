import assert from "node:assert/strict";
import middleware, { config } from "./middleware.js";
import { languages, languageCookie } from "./languages.js";

export async function testLanguageRouting(browser, base) {
  assert.deepEqual(config.matcher, ["/"]);
  const cases = [
    ["US", "en"],
    ["CN", "zh"],
    ["HK", "zh"],
    ["TW", "zh"],
    ["MX", "es"],
    ["BR", "pt-BR"],
    ["PT", "pt-BR"],
    ["ID", "id"],
    ["EG", "ar"],
    ["FR", "fr"],
    ["DE", "de"],
    ["JP", "ja"],
    ["NL", "nl"],
    ["IT", "it"],
    ["KR", "ko"],
    ["CA", "fr", "fr-CA,en;q=0.9"],
    ["CH", "it", "de;q=0.3,it-CH;q=0.9,fr;q=0"],
    ["BE", "nl", "en-US"],
    ["SG", "zh", "zh-Hans-SG"],
    ["ZZ", "en", "ja-JP"],
    ["", "en", "zh-CN"],
    ["IN", "en"],
    ["JP", "fr", "ja", "other=1; unfolds-lang=fr; last=2"],
    ["JP", "ja", "en", "unfolds-lang=//other.invalid"],
  ];
  assert.deepEqual(new Set(cases.map(([, lang]) => lang)), new Set(languages));
  for (const [country, expected, accept = "en", cookie = ""] of cases) {
    const headers = { cookie, "accept-language": accept };
    if (country) headers["x-vercel-ip-country"] = country;
    const response = middleware(new Request(base + "?src=a%2Fb", { headers }));
    assert.equal(response.status, 307);
    assert.match(response.headers.get("cache-control"), /no-store/);
    assert.equal(
      response.headers.get("location"),
      "/" + expected + "/?src=a%2Fb",
      country,
    );
  }
  for (const path of [
    "en/",
    "fr/panda/",
    "ar/trip/?stops=army",
    "china.jpg",
    "robots.txt",
  ])
    assert.equal(middleware(new Request(base + path)), undefined);
  assert.equal(middleware(new Request(base, { method: "POST" })), undefined);
  assert.equal(
    middleware(new Request(base, { method: "HEAD" })).headers.get("location"),
    "/en/",
  );
  console.log(cases.length, "language selection cases passed");
  if (process.env.STATIC_TEST) return;

  const tab = await browser.newPage({
    locale: "zh-CN",
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  tab.setDefaultTimeout(5000);
  try {
    await tab.goto(base);
    assert.equal(tab.url(), base + "en/");
    await tab.setExtraHTTPHeaders({ "x-vercel-ip-country": "JP" });
    await tab.goto(base + "?src=a%2Fb#atlas");
    assert.equal(tab.url(), base + "ja/?src=a%2Fb#atlas");
    assert.equal(await tab.inputValue("#language"), "ja");
    assert.equal(
      (await tab.context().cookies()).some((c) => c.name === languageCookie),
      false,
    );
    await tab.selectOption("#language", "pt-BR");
    await tab.waitForURL(base + "pt-BR/?src=a%2Fb#atlas");
    await tab.goto(base + "ar/panda/");
    assert.equal(await tab.getAttribute("html", "dir"), "rtl");
    assert.equal(await tab.inputValue("#language"), "ar");
    await tab.goto(base);
    assert.equal(tab.url(), base + "pt-BR/");
    await tab.context().clearCookies();
    await tab.goto(base);
    assert.equal(tab.url(), base + "ja/");
    console.log(
      "Mobile entry, language switch, shared links and repeat visits passed",
    );
  } finally {
    await tab.close();
  }
}
