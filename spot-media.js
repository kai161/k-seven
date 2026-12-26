import { extra } from "./spots.js";
import { lookup } from "./spot-source.js";
import assets from "./spot-assets.json" with { type: "json" };
async function photo(el) {
  const p = extra.find((q) => q[0] === el.dataset.photo);
  if (assets[p[0]]?.photo) {
    const img = new Image();
    img.alt = p[2];
    img.src = "/photos/places/" + p[0] + "-900.webp";
    await img.decode();
    el.replaceChildren(img);
    return;
  }
  const res = await fetch(lookup(p), {
    signal: AbortSignal.timeout(9000),
  });
  const a = (await res.json()).query.pages[0],
    c = a.coordinates?.[0];
  if (
    !a.thumbnail ||
    a.pageprops?.disambiguation !== undefined ||
    !c ||
    Math.hypot(c.lon - p[5], c.lat - p[6]) > 0.15
  )
    return;
  const img = new Image();
  img.alt = p[2];
  img.src = a.thumbnail.source;
  await img.decode();
  el.replaceChildren(img);
}
const observer = new IntersectionObserver((entries) => {
  for (const e of entries)
    if (e.isIntersecting) {
      observer.unobserve(e.target);
      photo(e.target).catch(() => {});
    }
});
const observed = new WeakSet();
export function observe() {
  document.querySelectorAll("[data-photo]").forEach((el) => {
    if (observed.has(el)) return;
    observed.add(el);
    observer.observe(el);
    el.removeAttribute("data-pending");
  });
}
async function elevation(p) {
  if (assets[p[0]]?.terrain) {
    const r = await fetch("/relief/" + p[0] + ".bin");
    if (r.ok) return new Int16Array(await r.arrayBuffer());
  }
  const x = ((180 + p[5]) / 360) * 4096,
    y = 2048 * (1 - Math.asinh(Math.tan((p[6] * Math.PI) / 180)) / Math.PI);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d");
  await Promise.all(
    [0, 1, 2, 3].map(async (i) => {
      const u = Math.floor(x - 0.5) + (i % 2),
        v = Math.floor(y - 0.5) + (i >> 1);
      const r = await fetch(
        "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/" +
          u +
          "/" +
          v +
          ".png",
        { signal: AbortSignal.timeout(15000) },
      );
      if (!r.ok) throw Error("DEM");
      const image = await createImageBitmap(await r.blob(), {
        colorSpaceConversion: "none",
      });
      ctx.drawImage(
        image,
        Math.round((u - x + 0.5) * 256),
        Math.round((v - y + 0.5) * 256),
      );
      image.close();
    }),
  );
  const data = ctx.getImageData(0, 0, 256, 256).data;
  return Int16Array.from(
    { length: 65536 },
    (_, i) => data[4 * i] * 256 + data[4 * i + 1] - 32768,
  );
}
export function terrain(p, L) {
  const host = document.querySelector("[data-terrain]");
  host.innerHTML = `<button class="dark" aria-expanded="false">${L[65]} · ${p[2]}</button><div hidden><div class="terrain-view"><canvas aria-label="${L[65]}"></canvas><span class="landmark"></span></div><small>${L[66]} · Mapzen / NASA SRTM / USGS</small><button data-top>${L[28]}</button></div>`;
  const [btn, panel] = host.children;
  let loaded = false;
  btn.onclick = async () => {
    panel.hidden = !panel.hidden;
    btn.setAttribute("aria-expanded", String(!panel.hidden));
    if (loaded) return;
    loaded = true;
    panel.setAttribute("aria-busy", "true");
    try {
      const [{ createTerrain }, raw] = await Promise.all([
        import("./relief.js"),
        elevation(p),
      ]);
      const view = await createTerrain(
        panel.querySelector("canvas"),
        p[0],
        p[2],
        { wrap: panel.firstElementChild, toolbar: panel, credit: {}, raw },
      );
      panel.querySelector("button").onclick = view.reset;
    } catch {
      panel.textContent = L[67];
    } finally {
      panel.removeAttribute("aria-busy");
    }
  };
}
