import { all, spotText } from "./spots.js";
import { regions } from "./data.js";
import { languages, locale } from "./locale.js";
import { topics, headings, notes, shortNotes } from "./guide-data.js";
import { translate } from "./travel-text.js";
import { href } from "./pages.js";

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

export function pageMetadata(lang, id, name, origin, indexable) {
  const { labels, title, region, desc } = locale(lang);
  const j = languages.indexOf(lang);
  const place = all.find((p) => p[0] === id);
  const isRegion = regions.includes(id);
  const local = isRegion ? all.filter((p) => p[3] === id) : [];
  const topic = topics.indexOf(id.split("/")[1]);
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
  if (id !== "home") trail.push([id, name]);
  const pageTitle =
    (indexable ? name + " · " + context : name) + " | China Unfolds";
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
  tags.push(`<link rel="canonical" href="${canonical}">`);
  for (const code of [...languages, "x-default"]) {
    const url = origin + href(code === "x-default" ? "en" : code, id);
    tags.push(`<link rel="alternate" hreflang="${code}" href="${url}">`);
  }
  if (!origin) return tags.join("");

  const subject = place || local[0];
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
