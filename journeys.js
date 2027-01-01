import { languages } from "./languages.js";
export const durations = [7, 10, 14];
export const guidePaths = [
  "guides",
  ...durations.map((n) => "guides/china-" + n + "-days"),
];
export const cityTrips = [
  {
    slug: "beijing",
    hero: "wall",
    days: [
      ["wall-forbidden-city", "wall-jingshan"],
      ["wall"],
      ["wall-tiantan", "wall-shichahai"],
    ],
  },
  {
    slug: "xian",
    hero: "army",
    days: [
      ["army-yongning-gate"],
      ["army"],
      [
        "army-shaanxi-history-museum",
        "army-dayanta",
        "army-datang-everbright-city",
      ],
    ],
  },
  {
    slug: "chengdu",
    hero: "panda",
    days: [
      ["panda", "panda-renmin-park"],
      ["panda-wuhou-ci", "panda-jinli"],
      ["panda-du-fu-caotang", "panda-kuanzhai-xiangzi"],
    ],
  },
  {
    slug: "shanghai",
    hero: "bund",
    days: [
      ["bund-yu-garden", "bund"],
      ["bund-shanghai-museum-east", "bund-lujiazui"],
      ["bund-wukang-road"],
    ],
  },
].map((trip) => ({ ...trip, path: "guides/" + trip.slug + "-3-days" }));
export const allGuides = [...guidePaths, ...cityTrips.map((t) => t.path)];
const cityNames = [
  "3 Days in @",
  "@三日游",
  "3 días en @",
  "3 dias em @",
  "3 hari di @",
  "٣ أيام في @",
  "3 jours à @",
  "3 Tage in @",
  "@の3日間",
  "3 dagen in @",
  "3 giorni a @",
  "@ 3일 여행",
];
const strings = [
  "China Travel Guides|China in # Days|Day #|Choose a route by how much time you have. Each plan leaves room for transfers and links to the places you can save.|Beijing|Xi’an|Chengdu|Shanghai|Travel day|Keep the afternoon flexible. Check the exact station or airport before booking a timed entrance.|Before you go",
  "中国旅行攻略|中国#日自由行|第#天|按假期长短选择路线。每天都有具体景点，城市之间留出转场时间，喜欢的路线可以整条收藏。|北京|西安|成都|上海|转场日|下午留出机动时间。核对出发和抵达的车站或机场，再预约限时入场的景点。|出发前准备",
  "Guías de China|China en # días|Día #|Elige una ruta según tus días. Hay tiempo para traslados y puedes guardar las paradas.|Pekín|Xi’an|Chengdú|Shanghái|Día de traslado|Deja la tarde flexible. Confirma la estación o el aeropuerto antes de reservar entradas.|Antes de viajar",
  "Guias da China|China em # dias|Dia #|Escolha pela duração. Cada roteiro reserva tempo para deslocamentos e permite salvar as paradas.|Pequim|Xi’an|Chengdu|Xangai|Dia de viagem|Deixe a tarde livre. Confira a estação ou o aeroporto antes de reservar ingressos.|Antes de viajar",
  "Panduan Tiongkok|# hari di Tiongkok|Hari #|Pilih rute sesuai waktu Anda. Setiap rute menyediakan waktu perjalanan dan tempat yang dapat disimpan.|Beijing|Xi’an|Chengdu|Shanghai|Perjalanan|Biarkan sore fleksibel. Periksa stasiun atau bandara sebelum memesan tiket masuk.|Sebelum berangkat",
  "أدلة السفر إلى الصين|الصين في # أيام|اليوم #|اختر مسارك حسب مدة الرحلة. خصصنا وقتاً للتنقل ويمكنك حفظ المحطات.|بكين|شيآن|تشنغدو|شنغهاي|يوم انتقال|اترك فترة بعد الظهر مرنة وتحقق من المحطة أو المطار قبل حجز تذاكر الدخول.|قبل السفر",
  "Guides de Chine|La Chine en # jours|Jour #|Choisissez selon votre temps. Chaque parcours prévoit les transferts et permet de garder les étapes.|Pékin|Xi’an|Chengdu|Shanghai|Trajet|Gardez l’après-midi libre. Vérifiez la gare ou l’aéroport avant de réserver une visite.|Avant de partir",
  "China-Reiseführer|China in # Tagen|Tag #|Wähle nach Reisedauer. Jeder Plan enthält Zeit für Transfers und Orte zum Speichern.|Peking|Xi’an|Chengdu|Shanghai|Reisetag|Halte den Nachmittag frei. Prüfe Bahnhof oder Flughafen vor der Buchung eines Zeitfensters.|Vor der Reise",
  "中国旅行ガイド|中国#日間の旅|#日目|日数に合わせてコースを選びましょう。移動時間に余裕を持たせ、行きたい場所を保存できます。|北京|西安|成都|上海|移動日|午後は余裕を持たせ、時間指定の予約前に駅や空港を確認しましょう。|出発前に",
  "Reisgidsen voor China|China in # dagen|Dag #|Kies op reisduur. Elke route geeft tijd voor vervoer en laat je de haltes bewaren.|Peking|Xi’an|Chengdu|Shanghai|Reisdag|Houd de middag vrij. Controleer het station of de luchthaven voor je tickets boekt.|Voor vertrek",
  "Guide della Cina|Cina in # giorni|Giorno #|Scegli in base ai giorni disponibili. Ogni percorso include tempo per i trasferimenti e tappe da salvare.|Pechino|Xi’an|Chengdu|Shanghai|Trasferimento|Lascia il pomeriggio libero. Controlla stazione o aeroporto prima di prenotare gli ingressi.|Prima di partire",
  "중국 여행 가이드|중국 #일 여행|#일차|여행 기간에 맞는 코스를 고르세요. 이동 시간을 고려했으며 방문지를 저장할 수 있습니다.|베이징|시안|청두|상하이|이동일|오후는 여유롭게 두세요. 입장권 예약 전에 역이나 공항을 확인하세요.|출발 전",
];
export const plans = [
  {
    city: 0,
    days: [
      ["wall-shichahai"],
      ["wall-forbidden-city", "wall-jingshan"],
      ["wall"],
      ["wall-tiantan", "wall-yiheyuan"],
    ],
  },
  {
    city: 1,
    days: [
      ["army-yongning-gate"],
      ["army"],
      ["army-dayanta", "army-datang-everbright-city"],
    ],
  },
  {
    city: 2,
    days: [
      ["panda-kuanzhai-xiangzi"],
      ["panda", "panda-renmin-park"],
      ["panda-wuhou-ci", "panda-jinli"],
      ["panda-du-fu-caotang", "panda-wenshu-yuan"],
    ],
  },
  {
    city: 3,
    days: [["bund"], ["bund-yu-garden", "bund-lujiazui"], ["bund-wukang-road"]],
  },
];
export function journey(lang, id) {
  const j = languages.indexOf(lang),
    s = strings[j].split("|"),
    solo = cityTrips.findIndex((t) => t.path === id),
    trip = cityTrips[solo],
    n = trip ? trip.days.length : durations[guidePaths.indexOf(id) - 1];
  const cities = trip
    ? [{ city: solo, days: trip.days }]
    : plans.filter(
        ({ city }) =>
          city === 0 || city === 3 || (city === 1 && n >= 10) || n === 14,
      );
  const route = cities
    .map((c) => s[c.city + 4])
    .join(lang === "ar" ? " ← " : " → ");
  const name = trip
    ? cityNames[j].replace("@", route)
    : n
      ? s[1].replace("#", n)
      : s[0];
  if (trip) return { s, n, name, route, cities, hero: trip.hero, solo: true };
  const intro = [
    [
      "A week for two cities. Give the Great Wall a full day and keep your last morning in Shanghai close to your hotel if you have an early flight.",
      "一周只安排两座城市。给长城留足一天，若回程航班较早，上海最后半天改在酒店附近散步。",
    ],
    [
      "Add three nights in Xi’an between Beijing and Shanghai. Spend the first evening on the city wall and reserve a separate day for the Terracotta Warriors.",
      "在北京和上海之间加上西安三晚。抵达当晚沿城墙散步，兵马俑另留一整天，避免赶车。",
    ],
    [
      "Four cities in two weeks. Slow the pace in Chengdu with a morning at the panda base and a long tea break in People’s Park.",
      "两周串联四座城市。在成都放慢节奏，上午去熊猫基地，下午留给人民公园的一壶茶。",
    ],
  ][durations.indexOf(n)]?.[j];
  return {
    s,
    n,
    name,
    route,
    cities,
    description: n ? route + " · " + (intro || s[3]) : s[3],
    intro: intro || s[3],
    hero: !n ? "bund" : n === 10 ? "army" : n === 14 ? "panda" : "wall",
  };
}

export function guideHeading(lang, id) {
  const { name, n, solo, route } = journey(lang, id);
  if (lang !== "en") return name;
  if (!n) return "China itineraries by trip length";
  return solo ? route + " 3-Day Itinerary" : n + "-Day China Itinerary";
}
