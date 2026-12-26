// Small foreground silhouettes for the travel illustrations.
export function motif(n, c, rand) {
  const repeat = (count, fn) =>
    Array.from({ length: count }, (_, i) => fn(i)).join("");
  const group = (x, y, scale, s) =>
    `<g transform="translate(${x} ${y}) scale(${scale})">${s}</g>`;
  const ink = c[3],
    paper = "#fff3db";
  const tree = `<path fill="${ink}" d="M0 0v-86l-10 26 6-2-14 21 8-2-13 21 13-4-18 24 26-7v12h5v-12l24 7-17-24 12 4-11-21 7 2-14-22 7 3L0-86Z"/>`;
  const boat = `<path fill="${ink}" d="M-46 0Q0 8 52-4L40 7h-72ZM-12 1V-12q16-19 34 0V1H18v-10h-26v10M-30-7l5-14 4 14h-3v8h-5v-8M-34-19l8-6 9 6Z"/><path stroke="${ink}" stroke-width="2" d="M-39-23l19 31"/>`;
  const eave = `<path fill="${ink}" d="M-51-26Q-18-29 0-51Q18-29 51-26l-9 7H-42Z"/><path fill="${c[2]}" d="M-32-20H32V1H-32Z"/><path stroke="${paper}" stroke-width="4" d="M-22-17v17M-7-17v17M7-17v17M22-17v17"/>`;
  let s = "";
  if (n === 2) {
    const warrior = `<path fill="#432f28" d="M-35 0v-62l25-11v-14h20v14l25 11V0Z"/><path fill="#ad6446" d="M-18-103Q-12-121 18-103v22l-10 13h-16l-10-13Z"/><path fill="#583b30" d="M-20-97q-3-20 10-21v-11h14v10q18 4 16 22l-8-8h-24Z"/><path stroke="#583b30" stroke-width="3" d="M-14-94h10M4-94h10M0-94v9M-7-80h14"/><path fill="#95563c" d="M-28 0v-58l28 11 28-11V0Z"/>${repeat(5, (i) => '<path stroke="#d89060" d="M-26 ' + (-40 + i * 10) + 'h52"/>')}`;
    s += repeat(3, (j) =>
      repeat(8, (i) =>
        group(38 + 81 * i + j * 20, 185 + j * 50, 0.69 + j * 0.23, warrior),
      ),
    );
  }
  if (n === 4) {
    s += repeat(14, (i) =>
      group(
        i * 50,
        280,
        1 + rand(),
        '<path stroke="#205447" stroke-width="4" d="M0 0L28-184"/><path fill="#285f50" d="M20-141q34-35 50-21M17-110q-39-54-56-43M8-62q23-28 57-24"/>',
      ),
    );
    s += group(
      300,
      201,
      1.05,
      '<ellipse cy="56" rx="114" ry="77" fill="#142d2c"/><circle cx="-66" cy="-55" r="30" fill="#142d2c"/><circle cx="66" cy="-55" r="30" fill="#142d2c"/><ellipse rx="86" ry="76" fill="#f8f0d6"/><g fill="#142d2c"><ellipse cx="-38" rx="19" ry="29" transform="rotate(29 -38 0)"/><ellipse cx="38" rx="19" ry="29" transform="rotate(-29 38 0)"/><path d="M-15 27Q0 20 15 27Q0 47-15 27Z"/></g><g fill="white"><circle cx="-32" cy="-5" r="4"/><circle cx="32" cy="-5" r="4"/></g>',
    );
  }
  if ([1, 3, 15, 31, 33].includes(n))
    s += repeat(25, (i) =>
      group(
        i * 11,
        214,
        Math.max(0.14, (26 - i) * 0.055 * rand() + 0.17),
        tree,
      ),
    );
  if ([7, 10, 18, 20, 25, 26, 33].includes(n)) s += group(345, 236, 1.1, boat);
  if ([6, 11, 12, 14, 17, 18, 23, 24, 27, 29, 30].includes(n))
    s +=
      repeat(6, (i) => group(112 + i * 76, 246, 1 + rand() * 0.6, eave)) +
      repeat(4, (i) => group(333, 214 - i * 34, 1.8 - 0.28 * i, eave));
  if ([5, 9, 19, 21, 22, 28].includes(n))
    s += repeat(9, (i) => group(129 + i * 11, 282, rand() + 0.5, tree));
  if ([10, 13, 16, 20, 25, 27, 34, 35].includes(n) && n !== 13)
    s += repeat(13, (i) =>
      group(
        115 + i * 30,
        258,
        0.7 + rand(),
        `<rect fill="${ink}" y="-74" height="96" width="39"/><path stroke="${paper}" d="M8-67v51M20-67v51M31-67v51"/>`,
      ),
    );
  return s;
}
