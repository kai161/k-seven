import { mountain } from "./mountain.js";

import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
export async function createTerrain(canvas, id, name, ui) {
  let raw = ui.raw;
  if (!raw) {
    const response = await fetch("/relief/" + id + ".bin");
    if (!response.ok) throw Error(id);
    raw = new Int16Array(await response.arrayBuffer());
  }
  if (raw.length !== 65536) throw Error("DEM");
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const { wrap, toolbar, credit, hasModel } = ui;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(38, 2, 0.5, 1400);
  const orbit = new OrbitControls(camera, canvas);
  orbit.enablePan = false;
  orbit.maxPolarAngle = 1.5;
  orbit.minDistance = 22;
  orbit.maxDistance = 340;
  const land = new T.Group();
  scene.add(land);
  mountain(land, raw, orbit, camera, canvas, name);
  const target = orbit.target.clone();
  const surface = land.userData.surface,
    original = surface.material;
  const sun = new T.DirectionalLight(0xffedcf, 2.6);
  sun.position.set(-80, 110, 45);
  const sky = new T.HemisphereLight(0xfff8ee, 0x839daf, 1.65);
  scene.add(sun, sky);
  let model, mode, imagery;
  function draw() {
    renderer.render(scene, camera);
  }
  orbit.addEventListener("change", () => {
    if (land.scale.y !== 1) {
      const limit = Math.max(
        0,
        64 - orbit.getDistance() * Math.tan((19 * Math.PI) / 180),
      );
      const next = orbit.target.clone();
      next.x = T.MathUtils.clamp(
        next.x,
        -Math.max(0, 64 - (64 - limit) * camera.aspect),
        Math.max(0, 64 - (64 - limit) * camera.aspect),
      );
      next.z = T.MathUtils.clamp(next.z, -limit, limit);
      next.y = 0;
      camera.position.add(next.clone().sub(orbit.target));
      orbit.target.copy(next);
    }
    draw();
  });
  function resize() {
    if (!canvas.clientWidth) return;
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    draw();
  }
  function reset() {
    land.scale.y = 1;
    orbit.enableRotate = true;
    orbit.enablePan = false;
    orbit.touches.ONE = T.TOUCH.ROTATE;
    orbit.mouseButtons.LEFT = T.MOUSE.ROTATE;
    toolbar.querySelector("[data-top]").setAttribute("aria-pressed", "false");
    const close = mode === "model";
    orbit.target.copy(close ? new T.Vector3(0, 6, 0) : target);
    camera.position.copy(orbit.target).add(
      close
        ? new T.Vector3(
            ...{
              wall: [31, 25, 52],
              peaks: [8, 36, 120],
              bund: [24, 24, 143],
            }[id],
          )
        : new T.Vector3(22, 88, 112),
    );
    orbit.update();
    draw();
  }
  function select(next) {
    if (next === mode) {
      reset();
      return true;
    }
    const close = next === "model";
    if ((close && !model) || (next === "satellite" && !imagery)) return;

    mode = next;
    land.visible = !close;
    if (model) model.visible = close;
    orbit.minDistance = close ? 22 : 95;
    surface.material = mode === "satellite" ? imagery : original;
    credit.hidden = mode !== "satellite";
    scene.fog = close
      ? new T.Fog(0xd1e2e4, id === "wall" ? 54 : 104, id === "wall" ? 142 : 233)
      : null;
    sky.intensity = mode === "satellite" ? 2.6 : 1.65;
    sun.intensity = mode === "satellite" ? 1.85 : 2.6;
    reset();
    return true;
  }
  function top() {
    if (mode !== "satellite") {
      camera.position
        .copy(orbit.target)
        .add(new T.Vector3(0, orbit.getDistance(), 0.05));
    } else {
      land.scale.y = 0.00001;
      orbit.enableRotate = false;
      orbit.enablePan = true;
      orbit.mouseButtons.LEFT = T.MOUSE.PAN;
      orbit.touches.ONE = T.TOUCH.PAN;
      orbit.target.set(0, 0, 0);
      const d = 182;
      camera.position.set(0, d, 0.001);
    }
    toolbar.querySelector("[data-top]").setAttribute("aria-pressed", "true");
    orbit.update();
    draw();
  }
  function zoom(factor) {
    orbit.dollyIn(1 / factor);
    orbit.update();
  }
  const satellite = ui.raw
    ? null
    : Promise.all([
        new T.TextureLoader().loadAsync("/satellite/" + id + ".webp"),
        fetch("/satellite/" + id + ".json").then((r) => r.json()),
      ])
        .then(([map, info]) => {
          map.colorSpace = T.SRGBColorSpace;
          map.anisotropy = Math.min(
            8,
            renderer.capabilities.getMaxAnisotropy(),
          );
          imagery = new T.MeshBasicMaterial({ map, side: T.DoubleSide });
          imagery.onBeforeCompile = (shader) => {
            shader.fragmentShader = shader.fragmentShader.replace(
              "#include <map_fragment>",
              "#include <map_fragment>\ndiffuseColor.rgb = pow(diffuseColor.rgb,vec3(.69));",
            );
          };
          credit.href = "https://registry.opendata.aws/sentinel-2-l2a-cogs/";
          credit.textContent =
            "Contains modified Copernicus Sentinel data " +
            info.date.slice(0, 4) +
            " · " +
            info.date;
          toolbar.querySelector('[data-mode="satellite"]').disabled = false;
        })
        .catch(() => {
          toolbar.querySelector('[data-mode="satellite"]').hidden = true;
        });
  if (hasModel) {
    const { landmark } = await import("./landmarks.js");
    model = landmark(id);
    scene.add(model);
  }
  await satellite;
  resize();
  new ResizeObserver(resize).observe(canvas);
  return { reset, select, top, zoom };
}
