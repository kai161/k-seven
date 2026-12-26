import { topics } from "./guide-data.js";
import { extra, spotText } from "./spots.js";
import { names } from "./data.js";
import {
  extraLabels,
  extraNames,
  extraDesc,
  arabicRegions,
  jaRegions,
} from "./extra.js";
import { moreLabels, morePlaces, koRegions } from "./more.js";
export const displayNames = [
  "English",
  "简体中文",
  "Español",
  "Português (Brasil)",
  "Bahasa Indonesia",
  "العربية",
  "Français",
  "Deutsch",
  "日本語",
  "Nederlands",
  "Italiano",
  "한국어",
];
import { places, regions } from "./data.js";
import { translations } from "./guides.js";
export const languages = [
  "en",
  "zh",
  "es",
  "pt-BR",
  "id",
  "ar",
  "fr",
  "de",
  "ja",
  "nl",
  "it",
  "ko",
];
export function locale(lang) {
  const j = languages.indexOf(lang),
    t = (s, i) =>
      j < 3
        ? s.split("|")[j]
        : j < 9
          ? extraLabels[i][j - 3]
          : moreLabels[i][j - 9];
  const labels = `Map|地图|Mapa
Regions|地区|Regiones
Saved|收藏|Favoritos
Share|分享|Compartir
One country.|看见中国|Un país.
A thousand journeys.|千种旅程|Mil viajes.
Select a region on the map or search for a place below.|点选地图上的地区，或在下方搜索景点。|Elige una región en el mapa o busca un lugar abajo.
Explore regions|探索各地|Explorar regiones
Featured places|精选景点|Destinos
Find a place|搜索景点或地区|Buscar un destino
Save|收藏|Guardar
Copy|复制|Copiar
Close|关闭|Cerrar
Copied|已复制|Copiado
All|全部|Todo
Nature|自然|Naturaleza
Heritage|人文|Patrimonio
Cities|城市|Ciudades
Routes|旅行路线|Rutas
First trip|初访中国|Primer viaje
Mountain trails|山水之旅|Montañas y ríos
River cities|沿江城市|Ciudades fluviales
Nearby|周边景点|Lugares cercanos
Straight-line distance|直线距离|Distancia en línea recta
Open map|导航地图|Abrir mapa
Listen|听中文|Escuchar
No results|没有结果|Sin resultados
Add places with the heart button.|点击心形按钮收藏景点。|Pulsa el corazón para guardar lugares.
Full map|全国全图|Mapa completo
Taiwan, Diaoyu Dao & Chiwei Yu|台湾、钓鱼岛与赤尾屿|Taiwán, Diaoyu Dao y Chiwei Yu
South China Sea islands|南海诸岛|Islas del mar de China Meridional
Zoom in|放大|Acercar
Zoom out|缩小|Alejar
Original map|原图|Mapa original
Copy Chinese name|复制中文名称|Copiar nombre chino
Spring|春|Primavera
Summer|夏|Verano
Autumn|秋|Otoño
Winter|冬|Invierno
Seasonal illustrations|四季插画|Ilustraciones de temporada
Plan a trip|规划路线|Planear ruta
Move up|上移|Subir
Remove|移除|Quitar
Speech unavailable|设备不支持中文朗读|Voz no disponible
Open this itinerary|打开行程|Ver itinerario
Tilt map|倾斜视图|Inclinar mapa
Select and copy|请手动复制|Seleccionar y copiar
Places|景点|Lugares
Suggested visit|建议游览|Visita sugerida
One day|一天|Un día
Half a day|半天|Medio día
Two days|两天|Dos días
One evening|傍晚|Una tarde
Shared trip|分享的行程|Viaje compartido
Route order|行程顺序|Orden de visita
Map source|地图来源|Fuente del mapa
Search|搜索|Buscar
Return to map|返回地图|Volver al mapa
Travel guide|旅行指南|Guía de viaje
Save trip|保存行程|Guardar viaje
More regions|更多地区|Más regiones
Explore China|探索中国|Descubre China
Visit ideas|游览建议|Ideas de viaje
Travel time depends on the route. Check local transport before leaving.|实际用时取决于路线，出发前请核对当地交通。|El tiempo depende de la ruta. Consulta el transporte local antes de salir.
Storage unavailable|无法保存到此设备|Almacenamiento no disponible
3D terrain|3D 地形|Terreno 3D
Drag to rotate · Heights exaggerated|拖动旋转 · 高度已夸张显示|Arrastra para girar · Altitud exagerada
3D view unavailable on this browser.|当前浏览器无法加载 3D 视图。|Vista 3D no disponible en este navegador.`
    .split("\n")
    .map(t);
  const region = (r) =>
    lang === "ar"
      ? arabicRegions[names.indexOf(r)]
      : lang === "ja"
        ? jaRegions[names.indexOf(r)]
        : lang === "ko"
          ? koRegions[names.indexOf(r)]
          : j >= 3
            ? {
                Beijing: [
                  "Pequim",
                  "Beijing",
                  "",
                  "Pékin",
                  "Peking",
                  "",
                  "Peking",
                  "Pechino",
                ],
                Shanghai: [
                  "Xangai",
                  "Shanghai",
                  "",
                  "Shanghai",
                  "Shanghai",
                  "",
                  "Shanghai",
                  "Shanghai",
                ],
                "Inner-Mongolia": [
                  "Mongólia Interior",
                  "Mongolia Dalam",
                  "",
                  "Mongolie intérieure",
                  "Innere Mongolei",
                  "",
                  "Binnen-Mongolië",
                  "Mongolia Interna",
                ],
                Taiwan: [
                  "Taiwan",
                  "Taiwan",
                  "",
                  "Taïwan",
                  "Taiwan",
                  "",
                  "Taiwan",
                  "Taiwan",
                ],
              }[r]?.[j - 3] || r.replaceAll("-", " ")
            : j === 1
              ? places.find((p) => p[3] === r)[4]
              : j === 2
                ? {
                    Beijing: "Pekín",
                    "Inner-Mongolia": "Mongolia Interior",
                    Taiwan: "Taiwán",
                    Macao: "Macao",
                    Tibet: "Tíbet",
                    Shanghai: "Shanghái",
                    Guangdong: "Cantón",
                  }[r] || r.replaceAll("-", " ")
                : r.replaceAll("-", " ");
  const title = (p) =>
    p.parent
      ? p[j === 1 ? 2 : 1]
      : j >= 9
        ? morePlaces[places.indexOf(p)][j - 9]
        : j >= 3
          ? extraNames[places.indexOf(p)][j - 3]
          : [p[1], p[2], translations[places.indexOf(p)][0]][j];
  const desc = (p) =>
    p.parent
      ? spotText(p, j)[3]
      : j >= 9
        ? morePlaces[places.indexOf(p)][j - 6]
        : j >= 3
          ? extraDesc[places.indexOf(p)][j - 3]
          : [p[7] + " " + p[8], ...translations[places.indexOf(p)].slice(1)][j];
  return { labels, t, region, title, desc };
}
export const themes = places.map((p, i) =>
  [0, 2, 6, 11, 12, 14, 16, 17, 23, 24, 29, 30, 35].includes(i)
    ? 16
    : [8, 10, 25, 27, 34].includes(i)
      ? 17
      : 15,
);
export const routes = [
  [0, 2, 4, 8],
  [3, 5, 7, 6],
  [10, 24, 27, 8],
];
export const pages = [
  "essentials",
  ...topics.map((x) => "essentials/" + x),
  "home",
  "regions",
  "saved",
  "routes",
  "trip",
  ...regions,
  ...places.map((p) => p[0]),
  ...extra.map((p) => p[0]),
];
export function distance(a, b) {
  const rad = Math.PI / 180;
  return Math.round(
    12742 *
      Math.asin(
        Math.sqrt(
          Math.sin(((a[6] - b[6]) * rad) / 2) ** 2 +
            Math.cos(a[6] * rad) *
              Math.cos(b[6] * rad) *
              Math.sin(((a[5] - b[5]) * rad) / 2) ** 2,
        ),
      ),
  );
}
