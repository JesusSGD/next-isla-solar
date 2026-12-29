import { center, side, open, tableAt } from "@/lib/office/world";
import type { Block } from "./scenery";

type Place = (...block: Block) => void;
const moss = ["#7bad58", "#8bb761", "#91ba62", "#93bf67", "#80b05b"];
const cliff = [
  "#945d40",
  "#bf8053",
  "#b9784f",
  "#ac704a",
  "#d59b65",
  "#c28555",
];
const foliage = ["#205441", "#347349", "#57964d", "#7cae47", "#accc61"];
const petals = ["#ffcf4c", "#fff7cd", "#ffa338", "#fff7ce", "#f59a54"];
const noise = (x: number, z: number) =>
  Math.abs(Math.sin(x * 431.47 + z * 43.57) * 14261) % 1;
function pick(colors: string[], x: number, z: number) {
  return colors[Math.floor(noise(x, z) * colors.length)];
}

export const lanterns = [
  [3, 6],
  [7, 6],
  [10, 3],
  [16, 3],
  [20, 5],
  [23, 10],
  [24, 17],
  [23.2, 21.8],
  [23.2, 26.2],
  [18, 24.9],
  [12, 25.6],
  [6, 24.6],
  [5, 19],
  [1, 18.8],
] as const;

export const falls = [
  { x: 9, z: 27.56, angle: 0 },
  { x: 27.56, z: 10, angle: Math.PI / 2 },
];

export function garden(box: Place, glow: Place) {
  function bush(x: number, y: number, z: number, size: number) {
    for (let j = 0; j < 6; j++) {
      const a = j * 2.4;
      const w = (0.39 + noise(x, j + z) * 0.32) * size;
      box(
        x + Math.cos(a) * size * 0.42,
        y + j * size * 0.09,
        z + Math.sin(a) * size * 0.42,
        w,
        w * 0.83,
        w,
        foliage[Math.floor(j * 0.84)],
        a,
      );
    }
    for (let j = 0; j < 3; j++) {
      const a = j * 2.12;
      box(
        x + Math.sin(a) * size * 0.38,
        y + size * 0.71,
        z + Math.cos(a) * size * 0.38,
        0.15 * size,
        0.16 * size,
        0.15 * size,
        pick(petals, x + j, z),
      );
    }
  }
  function canopy(x: number, y: number, z: number, r: number, fruit: boolean) {
    for (let i = 0; i < 23; i++) {
      const t = i * 2.4 + noise(x, z) * 2;
      const radius = Math.sqrt(i / 23);
      const dx = x + (Math.round(5 * radius * Math.sin(t)) * r) / 5;
      const dz = z + (Math.round(5 * radius * Math.cos(t)) * r) / 5;
      const top = y + r * (0.74 - radius * 0.56 + noise(dx, dz) * 0.37);
      const w = r * (0.45 + 0.34 * noise(i, z));
      const h = r * (0.49 + 0.28 * noise(z, i));
      const tint = Math.floor(noise(i, x) * 1.74);
      box(dx, top - h * 0.55, dz, w, h, w, foliage[tint]);
      box(
        dx,
        top - h * 0.19,
        dz,
        w * 1.03,
        h * 0.51,
        w * 1.02,
        foliage[1 + tint],
      );
      box(
        dx,
        top + h * 0.12,
        dz,
        w * 0.87,
        h * 0.31,
        w * 0.87,
        foliage[2 + tint],
      );
      box(
        dx,
        top + h * 0.3,
        dz,
        w * 0.52,
        h * 0.13,
        w * 0.55,
        foliage[3 + tint],
      );
      if (!fruit && i % 2 === 0) {
        const leaf = foliage[3 + Math.floor(noise(dz, i) * 2)];
        box(
          dx + 0.41 * w,
          top + 0.19 * h,
          dz + 0.25 * w,
          0.33 * w,
          0.17 * h,
          0.28 * w,
          leaf,
        );
        box(
          dx + 0.29 * w,
          top + 0.13 * h,
          dz + 0.46 * w,
          0.24 * w,
          0.18 * h,
          0.26 * w,
          leaf,
        );
      }
      if (fruit && i > 3) {
        const u = dx + 0.62 * w * Math.sin(t),
          v = dz + 0.62 * w * Math.cos(t);
        box(
          u,
          top - 0.21,
          v,
          0.28,
          0.32,
          0.28,
          i % 2 ? "#ff9926" : "#ffbe37",
          t,
        );
        box(u, top - 0.04, v, 0.21, 0.07, 0.13, foliage[2], t);
      }
    }
  }
  function orchard(x: number, z: number, h: number) {
    box(x, h * 0.45, z, 0.41, h * 0.9, 0.41, "#875038");
    canopy(x, h, z, 1.44, true);
    bush(x, 0.13, z, 1.32);
  }
  function heritageTree() {
    const x = 4.5,
      z = 4.5;
    for (let i = 0; i < 10; i++) {
      const a = i * 2.4;
      for (let j = 0; j < 10; j++) {
        const reach =
          0.47 + Math.max(0, 3 - j) * 0.54 + Math.max(0, j - 5) * 0.48;
        const w = 1 - j * 0.059;
        box(
          x + Math.sin(a) * reach,
          0.36 + j * 0.54,
          z + Math.cos(a) * reach,
          w,
          0.83,
          w,
          ["#78482e", "#965731", "#aa693b", "#865032"][i % 4],
          a,
        );
      }
      const u = x + Math.sin(a) * 3.24,
        v = z + Math.cos(a) * 3.24;
      const y = 5.12 + noise(i, z) * 1.52;
      canopy(u, y, v, 1.78, false);
      if (i % 2 === 0) {
        box(u, 4.28, v, 0.055, 2.14, 0.055, "#805333");
        glow(u, 3.17, v, 0.32, 0.49, 0.32, "#ffcc61");
        box(u, 3.44, v, 0.43, 0.09, 0.43, "#a26229");
      }
    }
    canopy(x, 6.55, z, 2.66, false);
    for (let i = 0; i < 9; i++)
      bush(x + 2.3 * Math.sin(i * 0.7), 0.12, z + 2.3 * Math.cos(i * 0.7), 1.2);
  }
  function lantern(x: number, z: number) {
    box(x, 0.19, z, 0.46, 0.38, 0.46, "#88623d");
    box(x, 0.83, z, 0.16, 1.53, 0.16, "#875031");
    box(x, 1.03, z, 0.51, 0.13, 0.51, "#584733");
    glow(x, 1.35, z, 0.39, 0.56, 0.39, "#ffe593");
    box(x, 1.68, z, 0.57, 0.15, 0.57, "#315445");
    box(x, 1.81, z, 0.35, 0.15, 0.35, "#ba8341");
    box(x, 1.94, z, 0.12, 0.13, 0.12, "#ffd66d");
    for (const s of [-1, 1])
      for (const t of [-1, 1])
        box(x + 0.195 * s, 1.35, z + 0.195 * t, 0.052, 0.58, 0.052, "#956334");
  }
  for (let x = -2; x <= side + 1; x++)
    for (let z = -2; z <= side + 1; z++) {
      const r = Math.hypot(x - center, z - center);
      const rShop = Math.hypot(x - 25.5, z - 25.5);
      const rBridge = Math.hypot(x - 20.5, z - 20.5);
      const rWest = Math.hypot(x - 2.4, z - 23.1);
      const hash = noise(x, z);
      const water =
        (z >= 25 && z <= 27 && Math.abs(x - 9) < 2) ||
        (x >= 25 && x <= 27 && Math.abs(z - 10) < 2);
      const onMain = r <= 14.7 + hash * 0.69;
      const onShop = rShop <= 7.2 + hash * 0.45;
      const onBridge =
        x >= 17 && x <= 25 && z >= 17 && z <= 25 && rBridge <= 6.1 + hash * 0.35;
      const onWest = rWest <= 5.4 + hash * 0.35;
      if (!onMain && !onShop && !onBridge && !onWest && !water) continue;
      if (water && (x > 27 || z > 27)) continue;
      const effR = onMain
        ? r
        : onShop
          ? Math.max(8, rShop * 2)
          : onWest
            ? Math.max(8.5, rWest * 2.2)
            : Math.max(9, rBridge * 2.1);
      const depth =
        1.35 + Math.max(0, 15 - effR) * 0.664 + noise(z, x) * 1.56;
      box(x, -0.24 - depth / 2, z, 1.001, depth, 1.001, pick(cliff, x, z));
      box(x, -0.37, z, 1.012, 0.38, 1.012, "#608841");
      box(x, -0.108, z, 0.997, 0.216, 0.997, pick(moss, x, z));
      const isEdge =
        (onMain && r > 12.5 && !onShop && !onBridge && !onWest) ||
        (onShop && rShop > 5.7 && !onMain && !onBridge) ||
        (onWest && rWest > 4.2 && !onMain);
      if (isEdge) {
        box(x, -0.76, z, 1.014, 0.43, 1.014, "#deb073");
        if (hash > 0.38) {
          box(x, -depth - 0.61, z, 0.74, 1.16, 0.74, "#945638");
          box(x, -depth - 1.39, z, 0.45, 0.41, 0.45, "#75452e");
        }
        if (hash > 0.5 && !water) {
          const length = Math.floor(hash * 14);
          for (let j = 0; j < length; j++) {
            const w = 0.45 - j * 0.021;
            const cx = onShop && !onMain ? 25.5 : onWest && !onMain ? 2.4 : center;
            const cz = onShop && !onMain ? 25.5 : onWest && !onMain ? 23.1 : center;
            box(
              x + (x - cx) / 17 + 0.1 * Math.sin(j),
              -0.18 - j * 0.22,
              z + (z - cz) / 17,
              w,
              0.3,
              w,
              foliage[(j + 1) % 4],
              j,
            );
          }
        }
      }
      const shopCourtyard =
        (x >= 22 && x <= 29 && z >= 21 && z <= 27) ||
        (x >= 0 && x <= 7 && z >= 20 && z <= 26);
      const deck =
        tableAt({ x, z }) ||
        shopCourtyard ||
        (x <= 3 && z >= 7 && z <= 18) ||
        (z >= 2 && z <= 4 && x >= 9 && x <= 19) ||
        (x >= 22 && x <= 24 && z >= 6 && z <= 10) ||
        (z >= 20 && z <= 23 && x >= 9 && x <= 17) ||
        (x >= 5 && x <= 8 && z >= 11 && z <= 15) ||
        (x >= 19 && x <= 22 && z >= 12 && z <= 16);
      const path =
        open({ x, z }) &&
        (Math.abs(r - 5) < 0.81 ||
          x === 13 ||
          z === 13 ||
          (x === 4 && z >= 7 && z <= 18) ||
          (z === 5 && x >= 8 && x <= 19) ||
          (z === 19 && x >= 8 && x <= 20) ||
          (Math.abs(x - z) <= 1 && x >= 17 && x <= 24) ||
          (z === 24 && x >= 20 && x <= 25));
      if (deck || path) {
        const color = shopCourtyard
          ? pick(["#f5dfc2", "#edd1af", "#f8e6ce"], x, z)
          : deck
            ? pick(["#da9d61", "#ddab6a", "#edbb79"], x, z)
            : pick(["#ffe3a9", "#f3cd8a", "#ffdda1"], x, z);
        box(
          x,
          0.011,
          z,
          deck ? 0.985 : 0.92,
          0.022,
          deck ? 0.985 : 0.92,
          color,
        );
        if (deck && !shopCourtyard)
          box(x - 0.22, 0.024, z, 0.019, 0.005, 0.96, "#b9824f");
      } else if (
        !water &&
        ((onMain && r > 13.32 && !onShop && !onBridge) ||
          (onShop && rShop > 6.1 && !onMain && !onBridge)) &&
        hash > 0.26
      ) {
        bush(x, 0.12, z, 0.55 + hash * 0.63);
      } else if (!water && hash > 0.36) {
        box(x - 0.23, 0.028, z + 0.26, 0.21, 0.055, 0.12, "#c9e571");
        if (hash > 0.72)
          box(x - 0.25, 0.12, z + 0.26, 0.14, 0.15, 0.14, pick(petals, z, x));
      }
    }
  for (const { x, z, angle } of falls) {
    for (let k = -5; k <= 5; k++) {
      const u = angle ? x : x + k * 0.2,
        v = angle ? z + k * 0.2 : z;
      const depth = 4.5 + noise(k, x) * 2.3;
      const shade = ["#48c2be", "#89e8cf", "#7cdad9", "#b3f5e3"][
        Math.abs(k) % 4
      ];
      box(
        u - Math.sin(angle) * 1.48,
        0.053,
        v - Math.cos(angle) * 1.48,
        0.206,
        0.084,
        3.09,
        shade,
        angle,
      );
      box(u, -depth / 2, v, 0.206, depth + 0.12, 0.31, shade, angle);
      box(u, 0.05, v, 0.23, 0.18, 0.43, "#effff2", angle);
      box(u, -depth, v, 0.37, 0.38, 0.4, "#cafff7");
    }
  }
  heritageTree();
  for (const [x, z, h] of [
    [0.42, 7.3, 3],
    [0.15, 16.71, 2.91],
    [1.8, 27.2, 1.69],
    [7.4, 1, 3.41],
    [18.7, -0.35, 2.31],
    [20.92, 1.95, 2.33],
    [25.54, 5.92, 1.35],
    [29.8, 28.4, 2.2],
    [22.4, 29.8, 1.9],
  ])
    orchard(x, z, h);
  for (const [x, z] of lanterns) lantern(x, z);
}
