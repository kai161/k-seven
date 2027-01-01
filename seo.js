import { aliases } from "./discovery.js";
import { all, placesInRegion, spotText } from "./spots.js";
import { regions } from "./data.js";
import { languages, locale } from "./locale.js";
import { topics, headings, notes, shortNotes } from "./guide-data.js";
import { translate } from "./travel-text.js";
import { href } from "./pages.js";
import { allGuides, journey, guideHeading } from "./journeys.js";

// Used at build time only. Each row describes the home, directory and routes pages.
const overview = {
  en: [
    "Explore China on an interactive map, from the Great Wall at Mutianyu to Chengdu’s giant pandas. See panoramic views and plan a trip.",
    "Browse China’s 34 regions, from Beijing to Yunnan. Compare landmarks, mountain walks and city sights to decide where to go.",
    "Plan a first trip to China, a mountain walk or a journey through riverside cities. Save the stops and share your itinerary.",
  ],
  zh: [
    "从慕田峪长城到成都大熊猫繁育研究基地，在互动地图上探索中国，观看实景全景与航拍，收藏沿途想去的景点。",
    "按省级行政区浏览中国 34 个地区的旅行指南，查看各地的自然风光、历史古迹和城市景点。",
    "初次来华、山水之旅或沿江城市之旅，按主题浏览中国旅行路线，调整停留顺序并分享行程。",
  ],
  es: [
    "Explora China en un mapa interactivo, desde la Gran Muralla en Mutianyu hasta los pandas de Chengdu. Descubre panorámicas y prepara tu viaje.",
    "Recorre las 34 regiones de China. Compara monumentos, paisajes de montaña y ciudades para elegir tu próximo destino.",
    "Elige una ruta para tu primer viaje a China, una excursión por la montaña o un recorrido por ciudades junto al río. Guarda y comparte las paradas.",
  ],
  "pt-BR": [
    "Explore a China no mapa interativo, da Grande Muralha em Mutianyu aos pandas de Chengdu. Veja panoramas e planeje sua viagem.",
    "Conheça as 34 regiões da China. Compare monumentos, paisagens de montanha e atrações urbanas para escolher aonde ir.",
    "Escolha um roteiro para sua primeira viagem à China, uma trilha nas montanhas ou um passeio por cidades às margens dos rios. Salve e compartilhe as paradas.",
  ],
  id: [
    "Jelajahi Tiongkok di peta interaktif, dari Tembok Besar di Mutianyu hingga panda di Chengdu. Lihat panorama dan rencanakan perjalanan.",
    "Temukan tujuan wisata di 34 wilayah Tiongkok. Bandingkan situs bersejarah, pegunungan dan tempat menarik di kota.",
    "Pilih rute untuk kunjungan pertama ke Tiongkok, pendakian gunung atau perjalanan ke kota tepi sungai. Simpan dan bagikan rencana perjalanan.",
  ],
  ar: [
    "استكشف الصين على خريطة تفاعلية من سور الصين العظيم في موتيانيو إلى حيوانات الباندا في تشنغدو. شاهد الصور البانورامية وخطط لرحلتك.",
    "تصفّح أدلة السفر إلى مناطق الصين الـ34 وقارن بين المعالم التاريخية والجبال والوجهات الحضرية لاختيار وجهتك.",
    "اختر مسارًا لزيارتك الأولى إلى الصين أو رحلة جبلية أو جولة في مدن الأنهار. احفظ محطات الرحلة وشاركها.",
  ],
  fr: [
    "Explorez la Chine sur une carte interactive, de la Grande Muraille à Mutianyu aux pandas de Chengdu. Découvrez des panoramas et préparez votre voyage.",
    "Parcourez les 34 régions de Chine. Comparez monuments, paysages de montagne et sites urbains pour choisir votre destination.",
    "Préparez un premier voyage en Chine, une randonnée en montagne ou un circuit dans les villes fluviales. Enregistrez et partagez vos étapes.",
  ],
  de: [
    "Entdecken Sie China auf der interaktiven Karte, von der Großen Mauer in Mutianyu bis zu den Pandas in Chengdu. Planen Sie Ihre Reise mit Panoramabildern.",
    "Erkunden Sie die 34 Regionen Chinas. Vergleichen Sie historische Stätten, Berglandschaften und Sehenswürdigkeiten in den Städten.",
    "Planen Sie Ihre erste Chinareise, eine Bergwanderung oder eine Tour durch Städte am Fluss. Speichern und teilen Sie Ihre Reiseroute.",
  ],
  ja: [
    "慕田峪の万里の長城から成都のパンダまで、中国の観光スポットを地図で探せます。パノラマ写真や空撮映像を見ながら旅の計画を立てましょう。",
    "中国の34地域を一覧で紹介。歴史的な名所や山の風景、街の見どころを地域ごとに比較して、旅先を探せます。",
    "初めての中国旅行、山歩き、川沿いの街巡りのモデルコースを紹介。立ち寄り先を並べ替えて旅程を共有できます。",
  ],
  nl: [
    "Verken China op de interactieve kaart, van de Chinese Muur bij Mutianyu tot de panda’s van Chengdu. Bekijk panorama’s en plan je reis.",
    "Ontdek de 34 regio’s van China. Vergelijk historische plekken, berglandschappen en bezienswaardigheden in de stad.",
    "Plan je eerste reis naar China, een bergwandeling of een tocht langs rivierstadjes. Bewaar de tussenstops en deel je route.",
  ],
  it: [
    "Esplora la Cina sulla mappa interattiva, dalla Grande Muraglia a Mutianyu ai panda di Chengdu. Guarda le panoramiche e organizza il viaggio.",
    "Scopri le 34 regioni della Cina. Confronta siti storici, paesaggi di montagna e attrazioni in città per scegliere la tua meta.",
    "Pianifica il primo viaggio in Cina, una camminata in montagna o un itinerario tra le città fluviali. Salva e condividi le tappe.",
  ],
  ko: [
    "무톈위 만리장성부터 청두의 판다까지 중국의 여행지를 지도에서 찾아보세요. 파노라마 사진과 항공 영상을 보며 여행을 계획할 수 있습니다.",
    "중국 34개 지역의 여행 정보를 살펴보세요. 지역별 유적지와 산악 풍경, 도심 명소를 비교하고 여행지를 고를 수 있습니다.",
    "첫 중국 여행, 산길 여행, 강변 도시 여행을 위한 추천 코스를 살펴보세요. 방문 순서를 정하고 일정을 저장해 공유할 수 있습니다.",
  ],
};

const escapeHTML = (s) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

const itinerarySnippets = {
  guides: [
    "China Itineraries for 3, 7, 10 or 14 Days",
    "Compare three days in one city with a week or two across China. Pick a route, add travel dates and download the daily plan.",
  ],
  "guides/beijing-3-days": [
    "for First-Time Visitors",
    "Pair the Forbidden City with Jingshan, spend day two at Mutianyu Great Wall and finish at the Temple of Heaven and Shichahai. Save the plan offline.",
  ],
  "guides/xian-3-days": [
    "with the Terracotta Warriors",
    "Start at Yongning Gate, set aside day two for the Terracotta Warriors and plan a final day around Shaanxi History Museum and the Giant Wild Goose Pagoda.",
  ],
  "guides/chengdu-3-days": [
    "with Pandas and Teahouses",
    "Plan a morning at Chengdu Panda Base, slow down in People’s Park and pair Wuhou Shrine with Jinli. Download all three days with Chinese place names.",
  ],
  "guides/shanghai-3-days": [
    "from Yu Garden to the Bund",
    "Visit Yu Garden and the Bund on day one, explore Pudong on day two and leave the last day for Wukang Road. Add dates or save the route offline.",
  ],
  "guides/china-7-days": [
    "for Beijing and Shanghai",
    "Split a week between four days in Beijing and three in Shanghai. See where the Great Wall and the Bund fit and export the route to your calendar.",
  ],
  "guides/china-10-days": [
    "with Beijing, Xi’an and Shanghai",
    "Spend four days in Beijing, three in Xi’an and three in Shanghai. See which days include a city change and when to visit the Terracotta Warriors.",
  ],
  "guides/china-14-days": [
    "for Four Cities",
    "Add four days in Chengdu to a Beijing, Xi’an and Shanghai route. Follow the two-week plan day by day and save Chinese place names for offline use.",
  ],
};
const searchSummaries = {
  "essentials/budget": [
    "Estimate your China trip cost per person and for the group. Enter your own daily spending, transport and shared costs, then download the breakdown.",
  ],
  essentials: [
    "Prepare for a first trip to China with a 12-item checklist covering entry, payments, internet access, train travel and useful Mandarin phrases.",
  ],
  panda: [
    "Compare morning and afternoon entry at Chengdu Panda Base, book with a passport and find the south gate from Panda Avenue station.",
    "比较成都熊猫基地上午和下午入园时段，了解护照预约、退票方式，以及如何从熊猫大道站前往南门。",
  ],
  wall: [
    "Plan a trip from Beijing to Mutianyu Great Wall. Check what admission covers, how to book with a passport and when to turn back on the ridge.",
    "从北京出发游览慕田峪长城，了解护照预约、门票与摆渡车和缆车的区别，以及沿山脊步行的折返安排。",
  ],
  army: [
    "Book a timed visit to the Terracotta Warriors with your passport. Plan your route through Pit 1 and take the shuttle to Lishan Garden.",
    "用护照分时预约参观秦始皇兵马俑。从一号坑看军阵，再搭乘免费摆渡车前往丽山园，安排两个院区的游览时间。",
  ],
  river: [
    "Choose the right pier for your Li River cruise from Guilin, check what the ticket covers and plan your return from Yangshuo.",
    "分清磨盘山和竹江两个码头，了解桂林到阳朔漓江精华游的单程船票、航行时长与返程交通。",
  ],
  peaks: [
    "Spend two days in Zhangjiajie National Forest Park. Start at the east gate for Yuanjiajie and Tianzi Mountain, then walk Golden Whip Stream from the south gate.",
    "张家界国家森林公园两日路线，第一天从东门去袁家界和天子山，第二天从南门沿金鞭溪散步。了解门站选择与交通衔接。",
  ],
};
const searchTitles = {
  "essentials/budget": [
    "China Trip Budget Calculator for Solo and Group Travel",
  ],
  home: ["China Travel Guide & Interactive Map", "中国旅游指南与互动景点地图"],
  regions: ["Where to Go in China by Region", "中国各地旅游景点与目的地推荐"],
  routes: [
    "China Itineraries for First Trips, Mountains and River Cities",
    "中国自由行路线推荐｜经典初游、山野徒步与沿江城市",
  ],
  essentials: [
    "First Trip to China: Visas, Payments and Transport",
    "外国人来华旅行指南｜签证、支付与交通",
  ],
  "essentials/payments": [
    "How to Pay in China with Alipay, WeChat Pay or Cash",
    "外国游客在中国如何使用支付宝、微信支付和现金",
  ],
  "essentials/transport": [
    "How to Book China Train Tickets with a Passport",
    "外国游客如何用护照购买中国火车票",
  ],
  "essentials/entry": [
    "China Visa and Transit Checklist for Travelers",
    "来华签证与过境条件核对清单",
  ],
  "essentials/language": [
    "Useful Mandarin Phrases for Traveling in China",
    "来华旅行常用中文与离线沟通卡",
  ],
  wall: [
    "Mutianyu Great Wall from Beijing: Tickets and Transport",
    "北京慕田峪长城攻略｜门票、交通与游览路线",
  ],
  army: [
    "Terracotta Warriors in Xi’an: Tickets and Visiting Guide",
    "西安兵马俑攻略｜预约购票与丽山园参观路线",
  ],
  panda: [
    "Chengdu Panda Base: Tickets, Opening Hours and Directions",
    "成都大熊猫繁育研究基地攻略｜门票预约、开放时间与交通",
  ],
  peaks: [
    "Zhangjiajie National Forest Park: Gates and Two-Day Route",
    "张家界国家森林公园两日游｜门站选择与游览路线",
  ],
  river: [
    "Guilin to Yangshuo Li River Cruise: Tickets and Piers",
    "桂林到阳朔漓江游船攻略｜船票、码头与返程",
  ],
};

export function pageMetadata(lang, id, name, origin, indexable) {
  const { labels, title, region, desc } = locale(lang);
  const j = languages.indexOf(lang);
  const place = all.find((p) => p[0] === id);
  const isRegion = regions.includes(id);
  const local = isRegion ? placesInRegion(id) : [];
  const topic = topics.indexOf(id.split("/")[1]);
  const guide = allGuides.includes(id) && journey(lang, id);
  const list = (items) => new Intl.ListFormat(lang).format(items);
  const path = href(lang, id);
  const canonical = origin + path;
  const trail = [["home", labels[61]]];
  let description =
    overview[lang][["home", "regions", "routes"].indexOf(id)] || name;
  let context = labels[61];
  if (place) {
    context = region(place[3]);
    trail.push(["regions", labels[1]], [place[3], context]);
    description = desc(place);
    if (place.parent) {
      const [, kind, time, why] = spotText(place, j);
      description = [name, context, kind, why, time].join(" · ");
    }
  } else if (isRegion) {
    context = labels[58];
    trail.push(["regions", labels[1]]);
    description = [name, labels[8], list(local.slice(0, 4).map(title))].join(
      " · ",
    );
  } else if (topic !== -1) {
    trail.push(["essentials", translate(lang)("essentials")]);
    description = j < 2 ? notes[topic][j] : shortNotes[j - 2].split("|")[topic];
  } else if (id === "essentials") {
    description = labels[61] + " · " + list(headings[j].split("|").slice(0, 6));
  } else if (id === "home") {
    context = labels[58];
  }
  description = searchSummaries[id]?.[j] || description;
  if (guide) {
    description = guide.solo
      ? name +
        " · " +
        list(
          guide.cities[0].days
            .flat()
            .map((key) => title(all.find((p) => p[0] === key))),
        )
      : guide.description;
    context = guide.n && !guide.solo ? guide.route : labels[18];
    if (guide.n) trail.push(["guides", guide.s[0]]);
  }
  const snippet = lang === "en" && itinerarySnippets[id];
  if (snippet) description = snippet[1];
  if (id !== "home") trail.push([id, name]);
  const preferred =
    lang === "en" && place?.parent && aliases[id]
      ? aliases[id][0] + " (" + name + ")"
      : name;
  const pageTitle =
    (snippet
      ? (guide.n ? guideHeading(lang, id) + " " : "") + snippet[0]
      : searchTitles[id]?.[j] ||
        (indexable ? preferred + " · " + context : name)) + " | China Unfolds";
  const tags = [
    `<title>${escapeHTML(pageTitle)}</title>`,
    `<meta name="description" content="${escapeHTML(description)}">`,
    `<meta property="og:title" content="${escapeHTML(pageTitle)}">`,
    `<meta property="og:description" content="${escapeHTML(description)}">`,
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="China Unfolds">',
  ];
  if (!indexable)
    return tags.join("") + '<meta name="robots" content="noindex,follow">';
  tags.push('<meta name="robots" content="max-image-preview:large">');
  tags.push(`<link rel="canonical" href="${canonical}">`);
  for (const code of [...languages, "x-default"]) {
    const url = origin + href(code === "x-default" ? "en" : code, id);
    tags.push(`<link rel="alternate" hreflang="${code}" href="${url}">`);
  }
  if (!origin) return tags.join("");

  const subject =
    place || local[0] || (guide && all.find((p) => p[0] === guide.hero));
  const image =
    origin +
    (subject
      ? "/photos/places/" +
        subject[0] +
        (subject.parent ? "-900.webp" : "-1400.webp")
      : id.startsWith("essentials")
        ? "/photos/bund1920.webp"
        : id === "routes"
          ? "/photos/beijing1800.webp"
          : "/photos/wall1920.webp");
  const data = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    url: canonical,
    name,
    description,
    inLanguage: lang,
    image,
    isPartOf: { "@type": "WebSite", name: "China Unfolds", url: origin + "/" },
  };
  if (place)
    data.mainEntity = {
      "@type": "TouristAttraction",
      name,
      alternateName: lang === "zh" ? place[1] : place[2],
      geo: {
        "@type": "GeoCoordinates",
        latitude: place[6],
        longitude: place[5],
      },
      url: canonical,
      image,
    };
  if (trail.length > 1)
    data.breadcrumb = {
      "@type": "BreadcrumbList",
      itemListElement: trail.map(([key, label], i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: label,
        item: origin + href(lang, key),
      })),
    };
  tags.push(
    `<meta property="og:url" content="${canonical}">`,
    `<meta property="og:image" content="${image}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<script type="application/ld+json">${JSON.stringify(data).replaceAll("<", "\\u003c")}</script>`,
  );
  return tags.join("");
}
