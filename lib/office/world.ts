import { DEFAULT_AVATAR, type AvatarConfig } from "./avatar";

export type Tile = { x: number; z: number };
export const side = 35;
export const center = 13;
export const SHOP_DOOR: Tile = { x: 5, z: 23 };
export const isShopDoor = (tile: Tile) =>
  tile.x === SHOP_DOOR.x && tile.z === SHOP_DOOR.z;
export const stepMs = 225;
export const desks = [8, 11, 14, 17];
export const sofas = [10, 12, 14, 16, 18];
export const tables = [
  { x: 6.5, z: 13, places: 3, across: false },
  { x: 20.5, z: 14, places: 3, across: false },
  { x: 13, z: 21.5, places: 5, across: true },
];

export const seats = [
  ...desks.map((z) => ({ x: 3, z, angle: -Math.PI / 2 })),
  ...sofas.map((x) => ({ x, z: 4, angle: 0 })),
  ...[7, 9].map((z) => ({ x: 22, z, angle: Math.PI / 2 })),
  { x: 24, z: 24, angle: Math.PI / 2 },
  { x: 29, z: 24, angle: -Math.PI / 2 },
  { x: 26, z: 22, angle: 0 },
  { x: 26, z: 27, angle: Math.PI },
  ...tables.flatMap(({ x, z, places, across }) =>
    Array.from({ length: places }, (_, i) => 2 * i - places + 1).flatMap(
      (offset) =>
        [-1, 1].map((sign) =>
          across
            ? {
                x: x + offset,
                z: z + sign * 1.5,
                angle: sign < 0 ? 0 : Math.PI,
              }
            : {
                x: x + sign * 1.5,
                z: z + offset,
                angle: (-sign * Math.PI) / 2,
              },
        ),
    ),
  ),
];
export const same = (a: Tile, b: Tile) => a.x === b.x && a.z === b.z;
export const seatAt = (tile: Tile) => seats.find((s) => same(s, tile));
export function tableAt({ x, z }: Tile) {
  return tables.some((table) => {
    const dx = Math.abs(x - table.x),
      dz = Math.abs(z - table.z);
    return table.across
      ? dx < table.places && dz < 1
      : dz < table.places && dx < 1;
  });
}
export function inBoutiqueBuilding({ x, z }: Tile) {
  return x >= 0 && x <= 4 && z >= 20 && z <= 26;
}
export function inFountain({ x, z }: Tile) {
  return x >= 26 && x <= 27 && z >= 24 && z <= 25;
}
export function open(tile: Tile) {
  const { x, z } = tile;
  if (
    !Number.isInteger(x) ||
    !Number.isInteger(z) ||
    x < 0 ||
    x >= side ||
    z < 0 ||
    z >= side
  )
    return false;
  const inMain = Math.hypot(x - center, z - center) <= 13.25;
  const inFountainPlaza =
    Math.hypot(x - 25.5, z - 25.5) <= 6.2 ||
    (x >= 18 && x <= 25 && z >= 18 && z <= 25 && Math.hypot(x - 21, z - 21) <= 5.5);
  const inWestBoutiquePlaza = x >= 5 && x <= 8 && z >= 19 && z <= 25;
  if (!inMain && !inFountainPlaza && !inWestBoutiquePlaza) return false;
  if (inBoutiqueBuilding(tile) || inFountain(tile)) return false;
  if (z < 4 || (x <= 7 && z <= 6) || (x <= 2 && z <= 18)) return false;
  if ((x >= 24 && z <= 17) || (x === 23 && z <= 10) || (x >= 20 && z <= 5))
    return false;
  if (x <= 4 && z >= 19) return false;
  if (!inFountainPlaza && !inWestBoutiquePlaza && z > 24) return false;
  return !tableAt(tile);
}
export const arrivals: Tile[] = [
  [13, 13],
  [11, 14],
  [14, 11],
  [10, 16],
  [16, 10],
  [15, 18],
  [18, 15],
  [9, 9],
  [17, 17],
  [8, 17],
  [17, 8],
  [7, 10],
  [10, 7],
  [12, 6],
  [14, 20],
  [5, 12],
  [7, 19],
  [19, 7],
  [3, 13],
  [12, 23],
  [6, 21],
  [21, 6],
  [19, 22],
  [6, 24],
  [3, 16],
  [10, 24],
  [3, 7],
  [19, 13],
  [20, 11],
  [14, 5],
  [10, 9],
  [16, 9],
  [11, 18],
  [17, 19],
].map(([x, z]) => ({ x, z }));
const distance = (a: Tile, b: Tile) =>
  Math.abs(a.x - b.x) + Math.abs(a.z - b.z);
export function pathTo(start: Tile, goal: Tile): Tile[] | null {
  if (!open(goal)) return null;
  const pending = [{ tile: start, cost: 0, path: [start] }];
  const best = new Map([[start.x * side + start.z, 0]]);
  while (pending.length) {
    pending.sort(
      (a, b) =>
        b.cost + distance(b.tile, goal) - a.cost - distance(a.tile, goal),
    );
    const current = pending.pop()!;
    const { tile, path } = current;
    if (same(tile, goal)) return path;
    const cost = current.cost + 1;
    for (const [dx, dz] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const next = { x: tile.x + dx, z: tile.z + dz };
      const key = next.x * side + next.z;
      if (
        !open(next) ||
        (seatAt(next) && !same(next, goal)) ||
        (best.get(key) ?? Infinity) <= cost
      )
        continue;
      pending.push({ tile: next, cost, path: [...path, next] });
      best.set(key, cost);
    }
  }
  return null;
}
export type Toss = { from: Tile; to: Tile; started: number };
export const flightMs = 840;
export const splashMs = 360;
export const tossMs = flightMs + splashMs;
export type Player = {
  mandarin?: Toss;
  id: string;
  name: string;
  path: Tile[];
  started: number;
  pose: "wave" | "dance" | "idle";
  posed: number;
  shirt: number;
  avatar: AvatarConfig;
  faceCode: string;
  photo?: string;
  speech?: { text: string; until: number };
};
export { DEFAULT_AVATAR };
export function position(player: Player, now: number) {
  const { path, started } = player;
  const progress = Math.min(
    path.length - 1,
    Math.max(0, (now - started) / stepMs),
  );
  const index = Math.floor(progress);
  const tile = path[index];
  const next = path[index + 1];
  const from = next ? tile : path[index - 1];
  const to = next ?? tile;
  const seat = next ? undefined : seatAt(tile);
  const angle =
    seat?.angle ??
    (from ? Math.atan2(to.x - from.x, to.z - from.z) : Math.PI / 4);
  return {
    x: tile.x + (to.x - tile.x) * (progress - index),
    z: tile.z + (to.z - tile.z) * (progress - index),
    angle,
    seat,
    walking: !!next,
    tile,
    next,
    index,
  };
}

export function facing(pose: ReturnType<typeof position>) {
  return pose.angle;
}
export function tossFrom(player: Player, started: number): Toss {
  const pose = position(player, started);
  const { x, z } = pose;
  const angle = facing(pose);
  return {
    started,
    from: { x, z },
    to: { x: x + 5 * Math.sin(angle), z: z + 5 * Math.cos(angle) },
  };
}
