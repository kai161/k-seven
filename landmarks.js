import { landmarkMaterial } from "./landmark-material.js";
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
// Interpretive scale models, deliberately separate from the measured terrain.
export function landmark(id) {
  const parts = [];
  let seed = 98231;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function add(g, x, y, z, col, ry = 0) {
    g.rotateY(ry);
    g.translate(x, y, z);
    const c = new T.Color(col),
      n = g.attributes.position.count,
      colors = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) c.toArray(colors, i * 3);
    g.setAttribute("color", new T.BufferAttribute(colors, 3));
    parts.push(g);
  }
  const box = (x, y, z, w, h, d, col, r) =>
    add(new T.BoxGeometry(w, h, d), x, y, z, col, r);
  const round = (x, y, z, r, h, col) =>
    add(new T.CylinderGeometry(r, r, h, 16), x, y, z, col);
  const crown = (x, y, z, s, col) =>
    add(
      new T.SphereGeometry(1, 7, 5).scale(s, 0.62 * s, s * 0.87),
      x,
      y,
      z,
      col,
    );
  const tree = (x, y, z, s) => {
    box(x, y + s * 0.55, z, 0.12 * s, s * 1.6, 0.12 * s, 0x40382d);
    crown(x, y + s * 1.6, z, s, rand() < 0.5 ? 0x326945 : 0x224e37);
    crown(x + s * 0.33, y + s * 2, z, 0.62 * s, 0x568449);
  };
  if (id === "peaks") {
    function spire(x, z, r, h) {
      const count = 16,
        levels = 25;
      const g = new T.CylinderGeometry(r * 0.8, r * 1.25, h, count, levels);
      const p = g.attributes.position,
        offsets = Array.from({ length: count }, () => 0.77 + rand() * 0.46);
      for (let i = 0; i < p.count; i++) {
        const u = p.getY(i) / h + 0.5,
          a =
            Math.round(
              (Math.atan2(p.getX(i), p.getZ(i)) * count) / (2 * Math.PI) +
                count,
            ) % count;
        const k =
          offsets[a] * (1 + Math.sin(u * 20 + a) * 0.05 + rand() * 0.035);
        p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k);
      }
      g.computeVertexNormals();
      add(
        g,
        x,
        h / 2 - 36,
        z,
        [0x938473, 0x897a68, 0x72685d, 0xb39a7b][Math.floor(rand() * 4)],
      );
      for (let i = 0; i < 18; i++) {
        const a = rand() * Math.PI * 2,
          d = rand() * r * 0.6;
        tree(
          x + Math.sin(a) * d,
          h - 36,
          z + Math.cos(a) * d,
          0.5 + rand() * 1.1,
        );
      }
      for (let i = 0; i < 18; i++) {
        const a = rand() * Math.PI * 2,
          u = rand();
        crown(
          x + Math.sin(a) * r * (1.03 - 0.38 * u),
          h * u - 36,
          z + Math.cos(a) * r * (1.22 - 0.42 * u),
          r * (0.18 + rand() * 0.22),
          0x37573a,
        );
      }
    }
    for (let i = 0; i < 68; i++) {
      const x = rand() * 200 - 100,
        z = rand() * 180 - 135;
      if (Math.abs(x) < 48 && z > -45) continue;
      spire(x, z, 4 + rand() * 10, (z > 4 ? 8 : 29) + rand() * 38);
    }
    spire(-18, 1, 7, 52);
    spire(4, -9, 8, 66);
    spire(22, -3, 5, 42);
    spire(12, 14, 5, 27);
    spire(-8, -23, 6, 47);
    box(0, -35, 0, 420, 2, 420, 0x416451);
  } else if (id === "wall") {
    const ridge = (x) => Math.sin(x * 0.084) * 10,
      height = (x) => 6 * Math.cos(x * 0.115) + 4 * Math.sin(x * 0.22);
    const ground = (x, z) =>
      height(x) -
      Math.abs(z - ridge(x)) * 0.56 +
      Math.sin(z * 0.3) * Math.min(2, Math.abs(z - ridge(x)) * 0.12);
    const g = new T.PlaneGeometry(240, 200, 160, 140).rotateX(-Math.PI / 2),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, ground(p.getX(i), p.getZ(i)));
    g.computeVertexNormals();
    add(g, 0, -0.15, 0, 0x557343);
    for (let i = 0; i < 2200; i++) {
      const x = rand() * 185 - 92,
        z = rand() * 125 - 63;
      if (Math.abs(z - ridge(x)) > 4)
        crown(
          x,
          ground(x, z),
          z,
          1 + rand() * 2.6,
          [0x325338, 0x567033, 0x9b682a, 0x953c20, 0x315135][i % 5],
        );
    }
    for (let x = -90; x < 90; x += 0.55) {
      const y = height(x) + 3,
        z = ridge(x),
        r = -Math.atan(0.84 * Math.cos(x * 0.084));
      box(x, y - 4, z, 1.3, 8, 4, 0x988774, r);
      for (const sign of [-1, 1]) {
        box(
          x + sign * 1.82 * Math.sin(r),
          y + 0.4,
          z + sign * 1.82 * Math.cos(r),
          1.4,
          0.9,
          0.48,
          0xc5b294,
          r,
        );
        if (Math.round(x / 0.55) % 3 === 0)
          box(
            x + sign * 1.82 * Math.sin(r),
            y + 1,
            z + sign * 1.82 * Math.cos(r),
            0.86,
            0.65,
            0.57,
            0xd2c1a3,
            r,
          );
      }
    }
    for (let x = -72; x <= 72; x += 36) {
      const y = height(x) + 5,
        z = ridge(x);
      box(x, y - 3, z, 8, 11, 7, 0xbda788);
      for (let i = -1; i <= 1; i++)
        box(x + i * 2, y + 0.4, z, 1, 2, 7.1, 0x362f2b);
      box(x, y + 2.7, z, 8.5, 0.5, 7.5, 0x695346);
      add(
        new T.CylinderGeometry(1, 6, 2, 4).rotateY(0.785),
        x,
        y + 4,
        z,
        0x414447,
      );
    }
  } else {
    box(0, -32, 0, 440, 2, 440, 0x4f98af);
    box(0, -31, -64, 250, 2, 150, 0xd9cdb5);
    for (let i = 0; i < 230; i++) {
      const x = rand() * 210 - 105,
        z = rand() * -90;
      if (Math.abs(x) < 17 && z > -28) continue;
      const h = 5 + rand() ** 2 * 43;
      box(
        x,
        h / 2 - 30,
        z,
        5,
        h,
        5,
        [0x55718c, 0x7094a9, 0xb7b9ac, 0x7e979f][i % 4],
      );
      for (let a = 3; a < h; a += 3)
        box(x, a - 30, z, 5.1, 0.34, 5.1, 0xbcdce0);
    }
    for (let i = 0; i < 3; i++) {
      const a = (i * 2 * Math.PI) / 3;
      round(Math.sin(a) * 2, -4, Math.cos(a) * 2, 1.05, 51, 0xcfd7d9);
      add(
        new T.CylinderGeometry(1.3, 1.9, 18, 10).rotateZ(0.54),
        Math.cos(a) * 5,
        -22,
        -Math.sin(a) * 5,
        0xe0e3dd,
        a,
      );
    }
    round(0, 27, 0, 0.5, 25, 0xe1e2dd);
    for (const [y, r] of [
      [-13, 8],
      [15, 5.9],
      [27, 2.5],
      [36, 0.82],
    ]) {
      add(new T.SphereGeometry(r, 36, 24), 0, y, 0, 0xc74561);
      round(0, y, 0, r + 0.2, r * 0.36, 0x493c54);
      for (const d of [-1, 1]) round(0, y + d * r * 0.21, 0, r, 0.4, 0xededde);
    }
    for (let j = 0; j < 5; j++) round(0, j * 3 - 4, 0, 3.2, 1.1, 0xb45569);
  }
  const merged = mergeGeometries(parts);
  parts.forEach((p) => p.dispose());
  return new T.Mesh(merged, landmarkMaterial(id));
}
