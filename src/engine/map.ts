import type { DistrictId, Place, TileKind, VehicleId } from './types';
import { BUILDINGS, MERCHANTS } from './data';

export const MAP_W = 30;
export const MAP_H = 17;
export const TILE = 16;

export interface CityMap {
  tiles: TileKind[][];
  district: DistrictId[][];
  places: Place[];
  placeById: Record<string, Place>;
  lotOwner: (string | null)[][];
}

export function districtAt(x: number, y: number): DistrictId {
  if (y <= 7) return x <= 9 ? 'laojie' : x <= 19 ? 'jinrong' : 'cuihu';
  return x <= 14 ? 'xincun' : 'daxue';
}

interface Slot { x: number; y: number; w: number; h: number; district: DistrictId }

function buildTiles(): TileKind[][] {
  const t: TileKind[][] = Array.from({ length: MAP_H }, () => Array.from({ length: MAP_W }, () => 'ground' as TileKind));
  const set = (x: number, y: number, k: TileKind) => { if (x >= 0 && x < MAP_W && y >= 0 && y < MAP_H) t[y][x] = k; };
  const hline = (y: number, x0: number, x1: number, k: TileKind) => { for (let x = x0; x <= x1; x++) set(x, y, k); };
  const vline = (x: number, y0: number, y1: number, k: TileKind) => { for (let y = y0; y <= y1; y++) set(x, y, k); };
  const rect = (x0: number, y0: number, x1: number, y1: number, k: TileKind) => { for (let y = y0; y <= y1; y++) hline(y, x0, x1, k); };

  // 地块
  rect(1, 0, 9, 0, 'lot'); rect(11, 0, 19, 0, 'lot'); rect(21, 0, 28, 0, 'lot');
  rect(1, 2, 9, 4, 'lot'); rect(11, 2, 19, 4, 'lot'); rect(21, 2, 28, 4, 'lot');
  rect(1, 6, 9, 7, 'lot'); rect(11, 6, 19, 7, 'lot'); rect(21, 6, 28, 7, 'lot');
  rect(1, 9, 14, 10, 'lot'); rect(16, 9, 28, 10, 'lot');
  rect(1, 12, 14, 14, 'lot'); rect(16, 12, 28, 14, 'lot');
  rect(1, 16, 14, 16, 'lot'); rect(16, 16, 28, 16, 'lot');
  // 江
  hline(8, 0, 29, 'water');
  // 主路
  for (const y of [1, 5, 11, 15]) hline(y, 0, 29, 'road');
  for (const x of [0, 10, 20, 29]) vline(x, 1, 5, 'road');
  for (const x of [0, 15, 29]) vline(x, 11, 15, 'road');
  // 桥
  for (const x of [5, 15, 24]) { vline(x, 5, 11, 'road'); set(x, 8, 'bridge'); }
  // 老街骑楼巷
  vline(5, 1, 5, 'alley'); set(5, 1, 'road'); set(5, 5, 'road');
  // 翠湖苑小区步道（电动车进不去）
  vline(24, 2, 4, 'walk');
  // 新村握手楼巷子
  vline(5, 12, 14, 'alley'); vline(10, 12, 14, 'alley'); hline(13, 1, 14, 'alley');
  // 大学城步行街
  hline(13, 16, 28, 'walk'); vline(22, 12, 14, 'walk');
  // 江边树
  for (const [x, y] of [[0, 6], [0, 7], [29, 6], [29, 7], [0, 9], [0, 10], [15, 9], [29, 9], [29, 10], [0, 16], [15, 16], [29, 16], [0, 0], [10, 0], [20, 0], [29, 0], [10, 6], [20, 7], [10, 7], [20, 6], [15, 10], [24, 9], [24, 10], [5, 9], [5, 10], [5, 6], [5, 7], [15, 6], [15, 7], [24, 6], [24, 7]] as const) {
    if (t[y][x] === 'ground' || t[y][x] === 'lot') set(x, y, 'tree');
  }
  // 桥两头的路覆盖回去
  for (const x of [5, 15, 24]) for (const y of [6, 7, 9, 10]) set(x, y, 'road');
  return t;
}

/** 地块切成门面 */
function slots(t: TileKind[][]): Slot[] {
  const out: Slot[] = [];
  const add = (x: number, y: number, w: number, h: number) => out.push({ x, y, w, h, district: districtAt(x, y) });
  // 顶排小铺面（单行）
  for (const [x0, x1] of [[1, 9], [11, 19], [21, 28]]) for (let x = x0; x <= x1; x += 2) add(x, 0, Math.min(2, x1 - x + 1), 1);
  // 老街：窄骑楼
  for (const x of [1, 2, 3, 4, 6, 7, 8, 9]) add(x, 2, 1, 3);
  // 金融街：写字楼
  add(11, 2, 2, 3); add(13, 2, 2, 3); add(15, 2, 2, 3); add(17, 2, 3, 3);
  // 翠湖苑
  add(21, 2, 3, 3); add(25, 2, 2, 3); add(27, 2, 2, 3);
  // 江北二排
  add(1, 6, 2, 2); add(3, 6, 2, 2); add(6, 6, 2, 2); add(8, 6, 2, 2);
  add(11, 6, 2, 2); add(13, 6, 2, 2); add(16, 6, 2, 2); add(18, 6, 2, 2);
  add(21, 6, 3, 2); add(25, 6, 2, 2); add(27, 6, 2, 2);
  // 江南一排
  add(1, 9, 2, 2); add(3, 9, 2, 2); add(6, 9, 3, 2); add(9, 9, 3, 2); add(12, 9, 3, 2);
  add(16, 9, 2, 2); add(18, 9, 3, 2); add(21, 9, 3, 2); add(25, 9, 2, 2); add(27, 9, 2, 2);
  // 新村握手楼（单行）
  for (const y of [12, 14]) { add(1, y, 2, 1); add(3, y, 2, 1); add(6, y, 2, 1); add(8, y, 2, 1); add(11, y, 2, 1); add(13, y, 2, 1); }
  // 大学城
  for (const y of [12, 14]) { add(16, y, 3, 1); add(19, y, 3, 1); add(23, y, 3, 1); add(26, y, 3, 1); }
  // 最南一排
  for (const [x0, x1] of [[1, 14], [16, 28]]) for (let x = x0; x <= x1; x += 3) add(x, 16, Math.min(3, x1 - x + 1), 1);
  return out.filter((s) => {
    for (let y = s.y; y < s.y + s.h; y++) for (let x = s.x; x < s.x + s.w; x++) if (t[y][x] !== 'lot') return false;
    return true;
  });
}

export function passable(k: TileKind): boolean {
  return k === 'road' || k === 'alley' || k === 'walk' || k === 'bridge';
}

function findDoor(t: TileKind[][], s: Slot): { x: number; y: number } | null {
  const mid = s.x + Math.floor((s.w - 1) / 2);
  const cands: Array<[number, number]> = [];
  for (let dx = 0; dx < s.w; dx++) {
    const x = mid + (dx % 2 === 0 ? dx / 2 : -Math.ceil(dx / 2));
    cands.push([x, s.y + s.h], [x, s.y - 1]);
  }
  for (let y = s.y; y < s.y + s.h; y++) cands.push([s.x - 1, y], [s.x + s.w, y]);
  for (const [x, y] of cands) {
    if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) continue;
    if (passable(t[y][x])) return { x, y };
  }
  return null;
}

const SWAPS: Array<{ district: DistrictId; x: number; y: number }> = [
  { district: 'laojie', x: 7, y: 1 },
  { district: 'jinrong', x: 12, y: 5 },
  { district: 'cuihu', x: 27, y: 5 },
  { district: 'xincun', x: 3, y: 11 },
  { district: 'daxue', x: 19, y: 15 },
];

export function buildMap(): CityMap {
  const tiles = buildTiles();
  const district = tiles.map((row, y) => row.map((_, x) => districtAt(x, y)));
  const all = slots(tiles).map((s) => ({ s, door: findDoor(tiles, s) })).filter((o) => o.door);
  const places: Place[] = [];
  const used = new Set<object>();
  const take = (d: DistrictId, pref: (s: Slot) => number) => {
    const c = all.filter((o) => o.s.district === d && !used.has(o)).sort((a, b) => pref(b.s) - pref(a.s) || a.s.y - b.s.y || a.s.x - b.s.x)[0];
    if (!c) throw new Error(`地块不够：${d}`);
    used.add(c);
    return c;
  };
  // 站点：老街江边
  {
    const c = all.find((o) => o.s.x === 6 && o.s.y === 6)!;
    used.add(c);
    places.push({ id: 'station', name: '老街配送站', district: 'laojie', type: 'station', ...pick(c.s), door: c.door! });
  }
  for (const d of ['laojie', 'jinrong', 'cuihu', 'xincun', 'daxue'] as DistrictId[]) {
    for (const b of BUILDINGS.filter((b) => b.district === d)) {
      const c = take(d, (s) => s.w * s.h * 10 + s.h);
      places.push({ id: b.id, name: b.name, district: d, type: 'building', ...pick(c.s), door: c.door! });
    }
    for (const m of MERCHANTS.filter((m) => m.district === d)) {
      const c = take(d, (s) => -(s.w * s.h) * 10 - (s.y === 0 ? -5 : 0));
      places.push({ id: m.id, name: m.name, district: d, type: 'merchant', ...pick(c.s), door: c.door! });
    }
  }
  for (const s of SWAPS) places.push({ id: `swap_${s.district}`, name: '换电柜', district: s.district, type: 'swap', x: s.x, y: s.y, w: 1, h: 1, door: { x: s.x, y: s.y } });
  const lotOwner: (string | null)[][] = tiles.map((row) => row.map(() => null));
  for (const p of places) if (p.type !== 'swap') for (let y = p.y; y < p.y + p.h; y++) for (let x = p.x; x < p.x + p.w; x++) lotOwner[y][x] = p.id;
  return { tiles, district, places, placeById: Object.fromEntries(places.map((p) => [p.id, p])), lotOwner };
}
const pick = (s: Slot) => ({ x: s.x, y: s.y, w: s.w, h: s.h });

/** 每格通行分钟 */
export function tileCost(k: TileKind, v: VehicleId): number {
  if (!passable(k)) return Infinity;
  const walkLike = k === 'walk';
  switch (v) {
    case 'walk': return 0.9;
    case 'bike': return walkLike ? 0.95 : k === 'alley' ? 0.62 : 0.5;
    case 'ebike':
    case 'ebikeOwn': return walkLike ? 0.95 : k === 'alley' ? 0.55 : 0.3;
    case 'ebikePro': return walkLike ? 0.9 : k === 'alley' ? 0.48 : 0.24;
  }
}

/** Dijkstra（格子只有 510 个，直接 O(n²) 选最小） */
export function findPath(map: CityMap, from: { x: number; y: number }, to: { x: number; y: number }, v: VehicleId): { path: Array<{ x: number; y: number }>; cost: number } {
  const N = MAP_W * MAP_H;
  const dist = new Float64Array(N).fill(Infinity);
  const prev = new Int32Array(N).fill(-1);
  const done = new Uint8Array(N);
  const s = from.y * MAP_W + from.x;
  const g = to.y * MAP_W + to.x;
  dist[s] = 0;
  const open: number[] = [s];
  while (open.length) {
    let bi = 0;
    for (let i = 1; i < open.length; i++) if (dist[open[i]] < dist[open[bi]]) bi = i;
    const u = open.splice(bi, 1)[0];
    if (done[u]) continue;
    done[u] = 1;
    if (u === g) break;
    const ux = u % MAP_W, uy = (u / MAP_W) | 0;
    for (const [dx, dy] of DIRS) {
      const nx = ux + dx, ny = uy + dy;
      if (nx < 0 || ny < 0 || nx >= MAP_W || ny >= MAP_H) continue;
      const c = tileCost(map.tiles[ny][nx], v);
      if (!isFinite(c)) continue;
      const n = ny * MAP_W + nx;
      const nd = dist[u] + c;
      if (nd < dist[n]) { dist[n] = nd; prev[n] = u; open.push(n); }
    }
  }
  if (!isFinite(dist[g])) return { path: [], cost: Infinity };
  const path: Array<{ x: number; y: number }> = [];
  for (let c = g; c !== s && c >= 0; c = prev[c]) path.push({ x: c % MAP_W, y: (c / MAP_W) | 0 });
  path.reverse();
  return { path, cost: dist[g] };
}
const DIRS: Array<[number, number]> = [[1, 0], [-1, 0], [0, 1], [0, -1]];

let cached: CityMap | null = null;
export function getMap(): CityMap {
  if (!cached) cached = buildMap();
  return cached;
}
