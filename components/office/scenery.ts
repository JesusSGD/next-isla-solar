import { garden } from "./terrain";
import { center, desks, seats, tables } from "@/lib/office/world";

export type Block = [
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: string,
  turn?: number,
];
const cream = "#fff2d5",
  snow = "#f1fbff",
  gold = "#ffc451",
  red = "#ce4433",
  fir = "#146455",
  oak = "#b26b37",
  espresso = "#74452e",
  ink = "#1d3b3b",
  mint = "#86ce92";
const bulbs = [gold, "#ff8357", mint, "#ffeed2", "#ffdb68"];

export function buildIsland() {
  const blocks: Block[] = [];
  const lights: Block[] = [];
  const box = (...part: Block) => blocks.push(part);
  const glow = (...part: Block) => lights.push(part);

  function offset(dx: number, dz: number) {
    const shift =
      (put: (...part: Block) => void) =>
      (
        x: number,
        y: number,
        z: number,
        ...rest: [number, number, number, string, number?]
      ) =>
        put(x + dx, y, z + dz, ...rest);
    return { box: shift(box), glow: shift(glow) };
  }
  garden(box, glow);
  for (const x of [13.05, 14.95]) {
    box(x, 1.24, 1.1 - (x - 14) * 0.42, 0.16, 2.48, 0.16, espresso);
    box(x, 0.31, 1.1 - (x - 14) * 0.42, 0.56, 0.62, 0.56, cream);
  }
  for (const left of [true, false]) {
    for (let i = 0; i <= 96; i++) {
      const u = i / 6;
      const x = left ? 0.45 : 6 + u,
        z = left ? 5 + u : 0.72;
      const y =
        (left ? 3.9 : 5.47) - 0.71 * Math.abs(Math.sin((i * Math.PI) / 32));
      box(x, y, z, left ? 0.058 : 0.18, 0.064, left ? 0.18 : 0.058, espresso);
      if (i % 4 === 0)
        glow(x, y - 0.12, z, 0.17, 0.21, 0.17, i % 8 ? cream : gold);
      if (i % 32 === 0 && (left || i !== 32))
        box(x, y / 2, z, 0.136, y, 0.136, espresso);
    }
  }
  function solarRoof(z: number) {
    const { box } = offset(1, 0);
    for (const d of [-1, 1])
      box(-0.64, 1.9, z + d * 1.34, 0.117, 3.8, 0.117, cream);
    box(-0.43, 3.69, z, 0.16, 0.21, 2.88, espresso);
    box(-0.43, 3.85, z, 2.19, 0.141, 2.85, cream);
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 5; j++) {
        const x = -1.195 + i * 0.51,
          u = z + (j - 2) * 0.533;
        box(
          x,
          3.942,
          u,
          0.474,
          0.059,
          0.49,
          ["#19576b", "#166b75", "#357f91"][(i + j) % 3],
        );
        box(x, 3.974, u, 0.017, 0.009, 0.48, "#c0f7ef");
      }
    for (let i = 0; i < 9; i++)
      box(
        0.696,
        3.712,
        z + (i - 4) * 0.31,
        0.23,
        0.18 + (i % 3) * 0.078,
        0.34,
        i % 3 ? fir : "#5cab51",
      );
  }
  function helper(x: number, z: number) {
    box(x, 0.46, z, 0.74, 0.68, 0.58, cream);
    box(x, 0.34, z, 0.79, 0.18, 0.62, "#4015ca");
    box(x, 0.96, z, 0.94, 0.72, 0.81, cream);
    box(x, 1, z + 0.415, 0.82, 0.48, 0.086, ink);
    box(x, 1.42, z, 0.076, 0.31, 0.08, ink);
    glow(x, 1.58, z, 0.16, 0.16, 0.16, mint);
    for (const s of [-1, 1]) {
      glow(x + s * 0.19, 1.02, z + 0.47, 0.089, 0.165, 0.04, mint);
      box(x + s * 0.445, 0.63, z, 0.21, 0.4, 0.42, gold);
      box(x + s * 0.23, 0.133, z, 0.235, 0.26, 0.44, ink);
    }
  }

  helper(5.1, 20.2);
  helper(21.04, 5.13);
  function christmas() {
    const { box, glow } = offset(8.16, 0.28);
    function gift(x: number, z: number, s: number, c: string, ribbon: string) {
      box(x, s * 0.46, z, s, s * 0.86, s, c);
      box(x, s * 0.85, z, s * 1.07, s * 0.15, s * 1.07, c);
      box(x, s * 0.49, z, s * 0.18, s * 0.94, s * 1.08, ribbon);
      box(x, s * 0.49, z, s * 1.08, s * 0.94, s * 0.18, ribbon);
      for (const n of [-1, 1])
        box(
          x + n * s * 0.13,
          s,
          z,
          0.23 * s,
          0.19 * s,
          0.18 * s,
          ribbon,
          n * 0.45,
        );
    }

    box(1.45, 0.7, 1.13, 0.55, 1.4, 0.55, espresso);
    for (let i = 0; i < 13; i++) {
      const radius = 1.66 - i * 0.102 - (i % 4) * 0.105;
      const y = 1 + i * 0.315;
      for (const angle of [0, Math.PI / 4]) {
        box(
          1.45,
          y,
          1.13,
          radius * 1.81,
          0.42,
          radius * 1.81,
          ["#0a4d40", "#116449", "#167958", "#279161"][i % 4],
          angle,
        );
        if (i % 4 === 3)
          box(
            1.45,
            y + 0.22,
            1.13,
            radius * 1.66,
            0.083,
            radius * 1.66,
            snow,
            angle,
          );
      }
      for (let k = 0; k < 8; k++) {
        const theta = (k * Math.PI) / 4 + i * 0.39;
        const x = 1.45 + Math.sin(theta) * radius * 1.25;
        const z = 1.13 + Math.cos(theta) * radius * 1.25;
        if (x < -0.2 || z < -0.2) continue;
        if (k % 2 === 0)
          glow(x, y + 0.04, z, 0.15, 0.15, 0.15, bulbs[(i + k) % 5]);
        else
          box(x, y, z, 0.23, 0.23, 0.23, [red, gold, mint][(i + k) % 3], theta);
      }
    }
    const star = [
      "0001000",
      "0011100",
      "1111111",
      "0111110",
      "0011100",
      "0110110",
      "0100010",
    ];
    star.forEach((row, j) =>
      [...row].forEach((bit, i) => {
        if (bit === "1")
          glow(
            1.45 + (i - 3) * 0.098,
            5.84 - j * 0.138,
            1.13 - (i - 3) * 0.098,
            0.145,
            0.146,
            0.14,
            "#ffdc5a",
            Math.PI / 4,
          );
      }),
    );
    gift(0.27, 2.47, 0.64, red, cream);
    gift(1.06, 2.68, 0.74, "#644bd6", gold);
    gift(2.38, 2.2, 0.91, red, gold);
    gift(3.15, 1.89, 0.53, mint, cream);
    gift(3.33, 0.79, 0.75, gold, red);
  }
  christmas();
  function fireplace() {
    const { box } = offset(8, 1.5);
    box(10.87, 1.68, 0.16, 3.33, 3.36, 0.92, "#ae5245");
    box(10.87, 0.94, 0.72, 2.47, 1.77, 0.38, ink);
    for (const x of [9.5, 12.24]) {
      for (let j = 0; j < 6; j++)
        box(
          x,
          0.19 + j * 0.32,
          0.81,
          0.55,
          0.304,
          0.69,
          j % 2 ? "#dd8060" : "#bf5844",
        );
    }
    box(10.87, 2.02, 0.49, 3.74, 0.26, 1.74, espresso);
    box(10.87, 2.22, 0.49, 3.6, 0.16, 1.58, cream);
    box(10.87, 0.12, 1.05, 3.62, 0.2, 1.29, "#754243");
    for (let i = 0; i < 16; i++) {
      const angle = (Math.PI * i) / 8;
      box(
        10.87 + 0.49 * Math.sin(angle),
        2.88 + 0.49 * Math.cos(angle),
        0.74,
        0.25,
        0.26,
        0.24,
        i % 3 ? fir : red,
      );
    }
    for (const x of [9.86, 11.88]) {
      box(x, 1.7, 1.41, 0.28, 0.54, 0.19, red);
      box(x + 0.08, 1.48, 1.41, 0.45, 0.21, 0.2, red);
      box(x, 1.95, 1.41, 0.34, 0.18, 0.21, cream);
    }
    for (const i of [-1, 0, 1])
      box(10.87 + i * 0.43, 0.36, 1.28, 0.28, 0.29, 0.74, espresso, 0.3);
  }
  fireplace();
  function mug(x: number, y: number, z: number) {
    box(x, y + 0.16, z, 0.26, 0.32, 0.26, red);
    box(x, y + 0.325, z, 0.2, 0.012, 0.2, espresso);
    box(x + 0.16, y + 0.17, z, 0.1, 0.14, 0.1, cream);
  }
  for (const z of desks) {
    solarRoof(z);
    const { box, glow } = offset(1, 0);
    for (const end of [-1, 1])
      box(0.68, 0.54, z + end, 1.56, 1.08, 0.18, espresso);
    box(0.68, 1.04, z, 1.84, 0.18, 2.62, oak);
    box(0.68, 1.15, z, 1.83, 0.075, 2.62, cream);
    box(0.38, 1.46, z, 0.14, 0.64, 0.21, ink);
    box(0.42, 1.87, z, 0.16, 0.92, 1.49, ink);
    glow(0.514, 1.87, z, 0.04, 0.77, 1.32, "#196571");
    for (let j = 0; j < 4; j++)
      glow(
        0.54,
        2.1 - j * 0.135,
        z + 0.28 - j * 0.06,
        0.018,
        0.06,
        0.54 + j * 0.12,
        j % 2 ? mint : cream,
      );
    box(1.11, 1.23, z, 0.38, 0.08, 0.91, ink);
    mug(2, 1.2, z + 0.95);
  }

  for (const { x, z, angle } of seats) {
    const lounge = z === 4;
    const w = lounge ? 1.98 : 0.94;
    box(x, 0.26, z, w * 0.69, 0.46, 0.59, espresso, angle);
    box(x, 0.54, z, w, 0.26, 0.9, lounge ? "#ca7842" : fir, angle);
    box(x, 0.7, z, w, 0.11, 0.85, lounge ? "#ffbf64" : "#9ace89", angle);
    box(
      x - 0.382 * Math.sin(angle),
      0.94,
      z - 0.382 * Math.cos(angle),
      w,
      0.86,
      0.17,
      lounge ? "#e79851" : "#398768",
      angle,
    );
    box(
      x - 0.382 * Math.sin(angle),
      1.39,
      z - 0.382 * Math.cos(angle),
      w,
      0.08,
      0.18,
      cream,
      angle,
    );
  }
  for (const x of [9, 19]) box(x, 0.74, 4, 0.24, 0.64, 1, oak);
  for (const { x, z, places, across } of tables) {
    const angle = across ? 0 : Math.PI / 2;
    const slab = (
      y: number,
      width: number,
      h: number,
      d: number,
      color: string,
    ) => box(x, y, z, width, h, d, color, angle);
    const length = places * 2 - 0.14;
    const at = (i: number) => ({
      u: across ? x + i : x,
      v: across ? z : z + i,
    });
    slab(1, length, 0.19, 1.93, oak);
    slab(1.12, length, 0.09, 1.92, "#ffda96");
    slab(1.18, length + 0.02, 0.032, 0.64, "#348365");
    for (const sign of [-1, 1]) {
      const { u, v } = at(sign * (places - 1));
      box(u, 0.54, v, 0.33, 1, 1.34, espresso, angle);
      box(u, 1.4, v, 0.23, 0.46, 0.23, cream);
      glow(u, 1.7, v, 0.104, 0.19, 0.104, gold);
      mug(u + (across ? 0 : 0.66 * sign), 1.17, v + (across ? 0.66 * sign : 0));
    }
    box(x, 1.38, z, 0.61, 0.4, 0.61, cream);
    for (let i = 0; i < 8; i++) {
      box(
        x + 0.29 * Math.sin(i * 2.4),
        1.69,
        z + 0.29 * Math.cos(i * 2.4),
        0.29,
        0.27 + 0.11 * (i % 3),
        0.28,
        i % 2 ? fir : mint,
        i,
      );
    }
    glow(x, 1.99, z, 0.24, 0.3, 0.23, gold);
  }
  function cafe() {
    const { box } = offset(10, 4.52);
    box(14, 0.59, 3.48, 1.39, 1.15, 4.16, fir);
    for (let i = 0; i < 12; i++)
      box(14, 0.61, 1.62 + i * 0.34, 1.42, 1.15, 0.072, "#25856d");
    box(14, 1.24, 3.48, 1.56, 0.2, 4.35, cream);
    box(14, 1.86, 2.28, 1.04, 1.06, 1.14, ink);
    box(14, 2.3, 2.28, 1.14, 0.22, 1.23, "#b2cfdb");
    for (let i = 0; i < 3; i++) {
      mug(23.75, 1.35, 7.76 + i * 0.45);
      box(14.54, 2, 2 + i * 0.25, 0.1, 0.12, 0.15, bulbs[i]);
    }
    box(14, 1.4, 5.01, 0.88, 0.08, 0.85, snow);
    for (let i = 0; i < 5; i++)
      box(
        14 + 0.24 * Math.cos(i * 1.26),
        1.55,
        5 + 0.24 * Math.sin(i * 1.26),
        0.24,
        0.24,
        0.24,
        gold,
        i,
      );
  }
  cafe();
  for (let i = 0; i < 48; i++) {
    const a = (i * Math.PI) / 24;
    const paver = (r: number, w: number, d: number, y: number, c: string) =>
      box(
        center + Math.sin(a) * r,
        y,
        center + Math.cos(a) * r,
        w,
        0.018,
        d,
        c,
        a,
      );
    paver(3.84, 0.52, 0.29, 0.029, "#5e9249");
    paver(3.84, 0.433, 0.13, 0.04, "#ffe399");
    paver(1.36, 0.19, 0.2, 0.035, "#f8d677");
    if (i % 3 === 0) {
      paver(2.29, 0.24, i % 6 === 0 ? 1.47 : 0.79, 0.04, cream);
      paver(2.29, 0.116, i % 6 === 0 ? 1.32 : 0.66, 0.05, "#e4a33e");
      paver(3.3, 0.19, 0.2, 0.04, gold);
    }
  }
  function snowman() {
    const { box } = offset(1.8, 6.06);
    box(1.63, 0.61, 13.49, 1.24, 1.24, 1.24, snow);
    box(1.63, 1.68, 13.49, 0.95, 0.95, 0.95, snow);
    box(1.63, 1.2, 13.49, 1.25, 0.21, 1.25, red);
    for (const i of [-1, 1])
      box(1.63 + i * 0.21, 1.82, 13.98, 0.11, 0.11, 0.075, ink);
    box(1.63, 1.66, 14.1, 0.16, 0.16, 0.41, "#ff802d");
    box(1.63, 2.21, 13.49, 1.21, 0.13, 1.21, ink);
    box(1.63, 2.49, 13.49, 0.77, 0.56, 0.77, ink);
    box(1.63, 2.37, 13.49, 0.79, 0.14, 0.79, red);
  }
  snowman();
  function firTree(x: number, z: number) {
    const { box } = offset(x - 13.025, z - 11.987);
    for (let i = 0; i < 4; i++) {
      const size = 1.56 - i * 0.31;
      box(13.025, 0.61 + i * 0.53, 11.987, size, 0.61, size, fir, 0.4);
      box(13.025, 0.93 + i * 0.53, 11.987, size, 0.12, size, snow, 0.4);
    }
  }
  firTree(20.47, 21.16);

  firTree(6.67, 4.78);

  const glass: Block[] = [];
  const start = blocks.length;
  for (const z of [11, 13, 15, 17]) {
    box(25.73, 0.39, z, 3.39, 0.78, 0.22, cream);
    for (const sign of [-1, 1]) {
      box(25.73 + 1.6 * sign, 1.32, z, 0.12, 2.64, 0.13, cream);
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 12;
        box(
          25.73 + 1.6 * sign * Math.cos(a),
          2.64 + 1.6 * Math.sin(a),
          z,
          0.14 + 0.41 * Math.sin(a),
          0.14 + 0.41 * Math.cos(a),
          0.14,
          i % 3 ? cream : gold,
        );
      }
    }
  }
  for (const sign of [-1, 1]) {
    const x = 25.73 + 1.6 * sign;
    for (const y of [0.49, 2.45]) box(x, y, 14, 0.17, 0.15, 6.23, oak);
    for (const z of [12, 14, 16]) {
      glass.push([x, 1.53, z, 0.051, 1.8, 1.87, "#91e8d7"]);
      for (let i = 0; i < 4; i++) {
        const a = ((i + 0.5) * Math.PI) / 8;
        glass.push([
          25.73 + sign * 1.6 * Math.cos(a),
          2.61 + 1.6 * Math.sin(a),
          z,
          0.09 + 0.64 * Math.sin(a),
          0.09 + 0.64 * Math.cos(a),
          1.89,
          "#99f1db",
        ]);
      }
    }
    box(25.73 + sign * 0.89, 0.53, 14, 1.09, 0.99, 5.96, "#b16a3e");
    for (let j = 0; j < 12; j++) {
      const u = 25.73 + sign * 0.89,
        v = 11.29 + j * 0.49,
        h = 1.7 + 0.26 * (j % 4);
      box(u, h / 2, v, 0.08, h, 0.08, fir);
      for (let i = 0; i < 4; i++)
        box(
          u + 0.19 * Math.sin(i * 2),
          h - 0.22 * i,
          v + 0.21 * Math.cos(i * 2),
          0.46,
          0.28,
          0.43,
          ["#c4d958", "#8cbc40", "#51943c", fir][i],
          i,
        );
      box(u, h + 0.17, v, 0.21, 0.19, 0.22, j % 2 ? red : gold);
    }
  }
  box(25.73, 4.24, 14, 0.2, 0.19, 6.23, cream);
  for (const block of [...blocks.slice(start), ...glass]) {
    block[0] += 0.45;
    block[1] *= 0.62;
    block[2] = 13 + (block[2] - 14) * 0.8;
    block[4] *= 0.62;
    block[5] *= 0.8;
  }
  return { blocks, lights, glass };
}
