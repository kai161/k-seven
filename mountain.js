import * as THREE from "three";
export function mountain(scene, raw, orbit, camera, canvas, name) {
  const low = Math.max(0, Math.min(...raw)),
    span = Math.max(320, Math.max(...raw) - low);
  const mesh = new THREE.PlaneGeometry(128, 128, 255, 255);
  const colors = [];
  const color = new THREE.Color(),
    green = new THREE.Color("#689963"),
    sand = new THREE.Color("#d4c391"),
    rock = new THREE.Color("#fff3dd");
  raw.forEach((v, i) => {
    const t = Math.max(0, (v - low) / span);
    mesh.attributes.position.setZ(i, t * 21);
    if (v <= 0) color.set("#2e829c");
    else
      color
        .set("#164943")
        .lerp(green, Math.min(1, t * 2))
        .lerp(sand, Math.max(0, (t - 0.5) * 2))
        .lerp(rock, Math.max(0, (t - 0.86) * 7));
    colors.push(color.r, color.g, color.b);
  });
  mesh.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  mesh.rotateX(-Math.PI / 2);
  mesh.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
  });
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying float level;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nlevel=position.y;",
      );
    shader.fragmentShader =
      "varying float level;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
 float contour=level*${(span / 21 / (span > 1000 ? 100 : 50)).toFixed(5)};
 float line=abs(fract(contour+0.5)-0.5)/max(fwidth(contour),0.001);
 diffuseColor.rgb*=1.0-0.26*(1.0-smoothstep(0.0,0.95,line))*step(0.01,level);
 `,
      );
  };
  const surface = new THREE.Mesh(mesh, mat);
  scene.add(surface);
  scene.userData.surface = surface;
  const point = 128 * 256 + 128;
  const center = new THREE.Vector3().fromBufferAttribute(
    mesh.attributes.position,
    point,
  );
  orbit.target.copy(center);
  camera.position.add(center);
  orbit.update();
  orbit.saveState();
  canvas.parentElement.querySelector(".landmark").textContent =
    name + " · ≈ " + Math.max(0, raw[point]) + " m";
  const ring = [];
  for (let i = 0; i < 255; i++) ring.push(i);
  for (let i = 0; i < 255; i++) ring.push(i * 256 + 255);
  for (let i = 0; i < 255; i++) ring.push(65535 - i);
  for (let i = 0; i < 255; i++) ring.push((255 - i) * 256);
  ring.push(0);
  const edges = [],
    indices = [];
  ring.forEach((n, i) => {
    const v = new THREE.Vector3().fromBufferAttribute(
      mesh.attributes.position,
      n,
    );
    edges.push(v.x, v.y, v.z, v.x, -4, v.z);
    const k = i * 2;
    if (i) indices.push(k - 2, k - 1, k, k, k - 1, k + 1);
  });
  const base = new THREE.BufferGeometry();
  base.setAttribute("position", new THREE.Float32BufferAttribute(edges, 3));
  base.setIndex(indices);
  scene.add(
    new THREE.Mesh(
      base,
      new THREE.MeshBasicMaterial({ color: "#21443e", side: THREE.DoubleSide }),
    ),
  );
}
