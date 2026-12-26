import { motif } from "./motifs.js";
export function art(n) {
  let seed = (n + 7) * 753,
    rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
    c = [
      ["#f9cb94", "#d78155", "#984e35", "#502f2c"],
      ["#c3e5e0", "#66acaa", "#227779", "#0e434b"],
      ["#f0d8b1", "#ba9358", "#936546", "#493d38"],
    ][[15, 19, 31, 33, 5].includes(n) ? 1 : n % 3];
  let s =
    '<svg class="art" viewBox="0 0 600 278" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="600" height="278" fill="' +
    c[0] +
    '"/><circle cx="' +
    (150 + rand() * 300) +
    '" cy="84" r="51" fill="#fff4d5"/>';
  for (let k = 1; k <= 3; k++) {
    let d = "M-10 300",
      y = 0;
    for (let x = -10; x < 630; x += 5) {
      y =
        55 +
        k * 45 +
        Math.sin(x / 60 + n + k) * 25 +
        Math.cos(x / 25 + k) * 13 +
        rand() * 7;
      if ([5, 7, 9].includes(n))
        y -= Math.pow(Math.abs(Math.cos(x / 39 + k)), 0.45) * 86;
      d += "L" + x + " " + Math.round(y);
    }
    s += '<path d="' + d + 'V300Z" fill="' + c[k] + '"/>';
  }
  if ([1, 3, 7, 8, 10, 15, 18, 20, 25, 26, 31, 33].includes(n)) {
    s += '<path fill="' + c[1] + '" d="M0 210H600V280H0Z"/>';
    for (let i = 0; i < 43; i++)
      s +=
        '<path stroke="#fff6" d="M' +
        rand() * 600 +
        " " +
        (215 + rand() * 62) +
        "h" +
        rand() * 50 +
        '"/>';
  }
  if (n === 8)
    for (let x = 15; x < 590; x += 27) {
      let h = rand() * 105 + 20;
      s +=
        '<rect x="' +
        x +
        '" y="' +
        (210 - h) +
        '" width="24" height="' +
        h +
        '" fill="' +
        c[3] +
        '"/>';
    }
  if (n === 0) {
    s +=
      '<path stroke="#f3d29b" stroke-width="12" fill="none" d="M0 256 Q98 150 210 198T395 160T610 190"/>';
    for (let [x, y] of [
      [107, 190],
      [380, 180],
      [516, 133],
    ])
      s +=
        '<path transform="translate(' +
        x +
        " " +
        y +
        ')" fill="' +
        c[3] +
        '" d="M-19 5L-16 -29H-28L0 -43L28 -29H16L19 5Z"/>';
  }
  return (
    s +
    motif(n, c, rand) +
    '<path stroke="#333b39" stroke-width="2" fill="none" d="M75 56q9 0 13 7q3 -9 12 -10M114 41q6 1 9 5q4 -6 10 -7"/></svg>'
  );
}
