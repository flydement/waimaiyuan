// 像素城市渲染：480×272 逻辑分辨率，最近邻放大。底图只画一次，时段用叠色。
import { getMap, MAP_H, MAP_W, TILE, type CityMap } from '../engine/map';
import { BUILDING, DISTRICT, MERCHANT } from '../engine/data';
import type { DistrictId, GameState, Place, Rider, TileKind } from '../engine/types';

export const VIEW_W = MAP_W * TILE; // 480
export const VIEW_H = MAP_H * TILE; // 272

type Ctx = CanvasRenderingContext2D;

// 正午底色（规划文档 4.2 + 补色）
const C = {
  grass: '#6E9E58', grass2: '#5E8C4C', grass3: '#7FAE62', dirt: '#B9A37A',
  road: '#4A4A57', road2: '#55556A', roadEdge: '#6B6B7E', line: '#E9DFA8',
  alley: '#8F7F6C', alley2: '#7E6F5E', walk: '#D8CDB4', walk2: '#C9BC9F',
  water: '#3E7FA8', water2: '#4F93BC', water3: '#7CC0DE', bridge: '#9A8A74', rail: '#5E4E3E',
  tree: '#3F7A45', tree2: '#58994F', treeHi: '#7DBA63', trunk: '#6B4A33',
  ink: '#2A2230', white: '#F7F1E3', shadow: 'rgba(20,16,30,0.28)',
  win: '#9FC4D8', winDark: '#3D4E63', lit: '#FFD66E',
};

function hash(x: number, y: number, k = 0): number {
  let h = (x * 374761393 + y * 668265263 + k * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

interface Light { x: number; y: number; w: number; h: number; c?: string }

export class CityRenderer {
  private ctx: Ctx;
  private base: HTMLCanvasElement;
  private lights: Light[] = [];
  private map: CityMap;
  private rain: Array<{ x: number; y: number; v: number }> = [];

  constructor(canvas: HTMLCanvasElement) {
    canvas.width = VIEW_W;
    canvas.height = VIEW_H;
    this.ctx = canvas.getContext('2d')!;
    this.ctx.imageSmoothingEnabled = false;
    this.map = getMap();
    this.base = document.createElement('canvas');
    this.base.width = VIEW_W;
    this.base.height = VIEW_H;
    this.drawBase(this.base.getContext('2d')!);
    for (let i = 0; i < 140; i++) this.rain.push({ x: Math.random() * VIEW_W, y: Math.random() * VIEW_H, v: 3 + Math.random() * 3 });
  }

  // ---------------- 底图 ----------------
  private drawBase(g: Ctx) {
    const m = this.map;
    for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) this.tile(g, x, y, m.tiles[y][x]);
    // 地块：先填充，再画建筑
    for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) if (m.tiles[y][x] === 'lot' && !m.lotOwner[y][x]) this.filler(g, x, y);
    for (const p of m.places) this.place(g, p);
  }

  private px(g: Ctx, x: number, y: number, w: number, h: number, c: string) { g.fillStyle = c; g.fillRect(x, y, w, h); }

  private tile(g: Ctx, tx: number, ty: number, k: TileKind) {
    const x = tx * TILE, y = ty * TILE;
    const t = this.map.tiles;
    const is = (dx: number, dy: number, ...ks: TileKind[]) => { const r = t[ty + dy]?.[tx + dx]; return r !== undefined && ks.includes(r); };
    const roadish: TileKind[] = ['road', 'bridge', 'alley', 'walk'];
    switch (k) {
      case 'ground':
      case 'lot':
      case 'tree': {
        this.px(g, x, y, TILE, TILE, C.grass);
        for (let i = 0; i < 16; i++) {
          const a = hash(tx, ty, i);
          const px = x + Math.floor(hash(tx, ty, i + 40) * 16), py = y + Math.floor(hash(tx, ty, i + 80) * 16);
          this.px(g, px, py, 1, 1, a < 0.5 ? C.grass2 : C.grass3);
        }
        if (k === 'tree') this.tree(g, x, y);
        break;
      }
      case 'road':
      case 'bridge': {
        const bridge = k === 'bridge';
        this.px(g, x, y, TILE, TILE, bridge ? C.bridge : C.road);
        if (!bridge) for (let i = 0; i < 6; i++) this.px(g, x + Math.floor(hash(tx, ty, i) * 15), y + Math.floor(hash(tx, ty, i + 9) * 15), 1, 1, C.road2);
        const h = is(-1, 0, ...roadish) || is(1, 0, ...roadish);
        const v = is(0, -1, ...roadish) || is(0, 1, ...roadish);
        // 路肩
        if (!is(0, -1, ...roadish)) this.px(g, x, y, TILE, 1, C.roadEdge);
        if (!is(0, 1, ...roadish)) this.px(g, x, y + 15, TILE, 1, C.roadEdge);
        if (!is(-1, 0, ...roadish)) this.px(g, x, y, 1, TILE, C.roadEdge);
        if (!is(1, 0, ...roadish)) this.px(g, x + 15, y, 1, TILE, C.roadEdge);
        if (bridge) {
          this.px(g, x, y, 2, TILE, C.rail); this.px(g, x + 14, y, 2, TILE, C.rail);
          for (let i = 0; i < 16; i += 4) this.px(g, x + 2, y + i, 12, 1, '#8A7A64');
        } else if (h && !v) { for (let i = 1; i < 16; i += 6) this.px(g, x + i, y + 7, 3, 1, C.line); }
        else if (v && !h) { for (let i = 1; i < 16; i += 6) this.px(g, x + 7, y + i, 1, 3, C.line); }
        else if (h && v) { // 路口斑马线
          if (!is(0, -1, 'road') || !is(0, 1, 'road')) break;
          for (let i = 2; i < 14; i += 3) { this.px(g, x + i, y + 1, 2, 2, '#CFC9B8'); this.px(g, x + i, y + 13, 2, 2, '#CFC9B8'); }
        }
        break;
      }
      case 'alley': {
        this.px(g, x, y, TILE, TILE, C.alley);
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
          const off = r % 2 ? 2 : 0;
          this.px(g, x + c * 4 + off, y + r * 4, 3, 3, hash(tx * 4 + c, ty * 4 + r) < 0.5 ? C.alley2 : '#9A8A76');
        }
        break;
      }
      case 'walk': {
        this.px(g, x, y, TILE, TILE, C.walk);
        for (let i = 0; i < 16; i += 8) { this.px(g, x, y + i, TILE, 1, C.walk2); this.px(g, x + i, y, 1, TILE, C.walk2); }
        if (hash(tx, ty, 3) < 0.4) { this.px(g, x + 3, y + 3, 2, 2, '#E4A3A3'); this.px(g, x + 11, y + 10, 2, 2, '#F2D06B'); }
        break;
      }
      case 'water': {
        this.px(g, x, y, TILE, TILE, C.water);
        for (let i = 0; i < 4; i++) this.px(g, x + Math.floor(hash(tx, ty, i) * 12), y + 3 + i * 3, 4, 1, C.water2);
        break;
      }
    }
  }

  private tree(g: Ctx, x: number, y: number) {
    this.px(g, x + 3, y + 13, 10, 2, C.shadow);
    this.px(g, x + 7, y + 10, 2, 4, C.trunk);
    this.px(g, x + 3, y + 3, 10, 8, C.tree);
    this.px(g, x + 4, y + 2, 8, 1, C.tree);
    this.px(g, x + 2, y + 5, 12, 5, C.tree);
    this.px(g, x + 4, y + 3, 5, 3, C.tree2);
    this.px(g, x + 5, y + 3, 2, 1, C.treeHi);
  }

  private filler(g: Ctx, tx: number, ty: number) {
    const d = this.map.district[ty][tx];
    const x = tx * TILE, y = ty * TILE;
    const r = hash(tx, ty, 7);
    if (r < 0.25) { this.tree(g, x, y); return; }
    const palette: Record<DistrictId, string[]> = {
      laojie: ['#D9A27A', '#C98E6A', '#E5BE92'],
      jinrong: ['#9FB3C8', '#8AA0B8', '#B7C6D6'],
      cuihu: ['#E8D9B8', '#D7C7A4', '#F0E4C8'],
      xincun: ['#C9A982', '#B8977A', '#D4B796'],
      daxue: ['#C98A7A', '#D8A090', '#B9786A'],
    };
    const body = palette[d][Math.floor(r * 3) % 3];
    this.px(g, x + 1, y + 4, 14, 12, body);
    this.px(g, x + 1, y + 2, 14, 2, shade(body, -0.25));
    this.px(g, x + 1, y + 15, 14, 1, shade(body, -0.35));
    for (let i = 0; i < 3; i++) this.window(g, x + 3 + i * 4, y + 7, 2, 3);
    if (d === 'xincun') { this.px(g, x + 10, y, 4, 3, '#8FA3B0'); this.px(g, x + 2, y + 12, 12, 1, '#E06A6A'); }
  }

  private window(g: Ctx, x: number, y: number, w: number, h: number, lit = 0.55) {
    this.px(g, x, y, w, h, C.win);
    this.px(g, x, y + h - 1, w, 1, C.winDark);
    if (hash(x, y, 11) < lit) this.lights.push({ x, y, w, h });
  }

  private place(g: Ctx, p: Place) {
    const x = p.x * TILE, y = p.y * TILE, w = p.w * TILE, h = p.h * TILE;
    if (p.type === 'swap') return this.swap(g, x, y);
    if (p.type === 'station') return this.station(g, x, y, w, h);
    if (p.type === 'merchant') return this.shop(g, p, x, y, w, h);
    const b = BUILDING[p.id];
    switch (b.kind) {
      case 'qilou': return this.qilou(g, x, y, w, h, p.id);
      case 'office': return this.office(g, x, y, w, h, b.floors);
      case 'residence': return this.residence(g, x, y, w, h);
      case 'village': return this.village(g, x, y, w, h);
      case 'campus': return this.campus(g, x, y, w, h, p.id);
    }
  }

  private shadowUnder(g: Ctx, x: number, y: number, w: number, h: number) { this.px(g, x + 2, y + h - 1, w - 2, 1, C.shadow); }

  private qilou(g: Ctx, x: number, y: number, w: number, h: number, id: string) {
    const cols = ['#E2A77E', '#D98F84', '#9EC3A8', '#E8C98A', '#C7A0C4'];
    const body = cols[Math.floor(hash(x, y, 2) * cols.length)];
    const dark = shade(body, -0.3);
    this.px(g, x + 1, y + 3, w - 2, h - 3, body);
    // 山墙装饰
    this.px(g, x + 1, y + 1, w - 2, 2, dark);
    this.px(g, x + 4, y, w - 8, 1, dark);
    this.px(g, x + 1, y + 4, w - 2, 1, shade(body, 0.2));
    // 二三层百叶窗
    for (let f = 0; f < 3; f++) {
      const wy = y + 7 + f * 9;
      this.px(g, x + 4, wy, w - 8, 6, '#6E8F7A');
      this.px(g, x + 4, wy, w - 8, 1, '#4E6F5A');
      this.px(g, x + w / 2 - 0.5, wy, 1, 6, '#4E6F5A');
      if (hash(x, wy, 5) < 0.6) this.lights.push({ x: x + 5, y: wy + 2, w: w - 10, h: 3 });
      this.px(g, x + 3, wy + 6, w - 6, 1, dark);
    }
    // 骑楼骑廊
    const ay = y + h - 11;
    this.px(g, x + 1, ay, w - 2, 10, shade(body, -0.15));
    this.px(g, x + 3, ay + 2, w - 6, 8, '#3B2E2A');
    this.px(g, x + 1, ay, 2, 10, body); this.px(g, x + w - 3, ay, 2, 10, body);
    this.px(g, x + 4, ay + 4, w - 8, 3, '#F0B860');
    this.lights.push({ x: x + 4, y: ay + 4, w: w - 8, h: 3, c: '#FFC46E' });
    this.shadowUnder(g, x, y, w, h);
    void id;
  }

  private office(g: Ctx, x: number, y: number, w: number, h: number, floors: number) {
    const body = floors > 25 ? '#6F8DAE' : floors > 20 ? '#7E9BB5' : '#8EA6BC';
    this.px(g, x + 2, y + 1, w - 4, h - 1, body);
    this.px(g, x + 2, y + 1, 2, h - 1, shade(body, 0.18));
    this.px(g, x + w - 4, y + 1, 2, h - 1, shade(body, -0.22));
    // 玻璃幕墙格子
    for (let yy = y + 4; yy < y + h - 8; yy += 3) for (let xx = x + 5; xx < x + w - 5; xx += 3) {
      const c = hash(xx, yy) < 0.15 ? '#C9E2F0' : '#A9C9DE';
      this.px(g, xx, yy, 2, 2, c);
      if (hash(xx, yy, 9) < 0.35) this.lights.push({ x: xx, y: yy, w: 2, h: 2, c: '#FFE8A0' });
    }
    // 天线 + 楼顶
    this.px(g, x + 2, y, w - 4, 1, shade(body, -0.35));
    if (floors > 20) { this.px(g, x + w / 2, y - 0, 1, 1, '#E05A47'); this.lights.push({ x: x + w / 2, y, w: 1, h: 1, c: '#FF5A4A' }); }
    // 大堂
    this.px(g, x + 4, y + h - 7, w - 8, 6, '#2F3E55');
    this.px(g, x + w / 2 - 3, y + h - 6, 6, 5, '#CFE6F2');
    this.lights.push({ x: x + w / 2 - 3, y: y + h - 6, w: 6, h: 5, c: '#FFF1C2' });
    this.shadowUnder(g, x, y, w, h);
  }

  private residence(g: Ctx, x: number, y: number, w: number, h: number) {
    const body = '#EDE1C6';
    this.px(g, x + 1, y + 2, w - 2, h - 2, body);
    this.px(g, x + 1, y + 2, w - 2, 2, '#7FA36B'); // 屋顶花园
    this.px(g, x + 3, y + 1, 3, 1, '#58994F');
    this.px(g, x + w - 3, y + 2, 2, h - 2, shade(body, -0.15));
    for (let yy = y + 6; yy < y + h - 6; yy += 5) {
      for (let xx = x + 3; xx < x + w - 4; xx += 5) {
        this.window(g, xx, yy, 3, 3);
        this.px(g, xx - 1, yy + 3, 5, 1, '#B8A88A'); // 阳台
        if (hash(xx, yy, 4) < 0.25) this.px(g, xx + 3, yy + 1, 1, 2, '#E0E0E0'); // 空调外机
      }
    }
    // 单元门
    this.px(g, x + w / 2 - 3, y + h - 5, 6, 5, '#8C6A4F');
    this.px(g, x + w / 2 - 2, y + h - 4, 4, 4, '#3C3030');
    this.lights.push({ x: x + w / 2 - 2, y: y + h - 4, w: 4, h: 1, c: '#FFE19A' });
    this.shadowUnder(g, x, y, w, h);
  }

  private village(g: Ctx, x: number, y: number, w: number, h: number) {
    const n = Math.max(2, Math.floor(w / 8));
    const bw = Math.floor(w / n);
    for (let i = 0; i < n; i++) {
      const bx = x + i * bw;
      const body = ['#D6B48C', '#C4A07E', '#E0C49E', '#B99577'][Math.floor(hash(bx, y) * 4)];
      const top = y + (hash(bx, y, 3) < 0.5 ? 0 : 2);
      this.px(g, bx, top + 1, bw, h - 1 - (top - y), body);
      this.px(g, bx, top + 1, bw, 1, shade(body, -0.3));
      this.px(g, bx + 1, top, 3, 2, '#8FA3B0'); // 水塔
      for (let yy = top + 4; yy < y + h - 3; yy += 4) {
        this.window(g, bx + 2, yy, 2, 2, 0.6);
        if (bw > 6) this.window(g, bx + bw - 4, yy, 2, 2, 0.6);
      }
      if (hash(bx, y, 8) < 0.7) for (let k = 0; k < bw; k += 2) this.px(g, bx + k, top + 3, 1, 1, ['#E06A6A', '#6AA0E0', '#F2D06B', '#F7F1E3'][k % 4]);
    }
    this.px(g, x, y + h - 2, w, 2, '#6E5A48');
    this.shadowUnder(g, x, y, w, h);
  }

  private campus(g: Ctx, x: number, y: number, w: number, h: number, id: string) {
    if (id === 'dx_market') { // 夜市：彩色棚子
      for (let i = 0; i < w; i += 8) {
        const c = ['#E05A47', '#F2B63D', '#5DB3A6', '#9C87D6'][(i / 8) % 4];
        this.px(g, x + i, y + 2, 7, 3, c);
        for (let k = 0; k < 7; k += 2) this.px(g, x + i + k, y + 5, 1, 1, c);
        this.px(g, x + i + 1, y + 6, 5, h - 7, '#5A4636');
        this.lights.push({ x: x + i + 1, y: y + 6, w: 5, h: 2, c: '#FFD27A' });
      }
      return;
    }
    const body = '#B8574A';
    this.px(g, x + 1, y + 1, w - 2, h - 1, body);
    this.px(g, x + 1, y + 1, w - 2, 2, '#E9E1CF');
    for (let yy = y + 4; yy < y + h - 4; yy += 4) for (let xx = x + 3; xx < x + w - 3; xx += 4) {
      this.window(g, xx, yy, 2, 2, 0.7);
    }
    this.px(g, x + w / 2 - 2, y + h - 4, 4, 4, '#E9E1CF');
    this.shadowUnder(g, x, y, w, h);
  }

  private shop(g: Ctx, p: Place, x: number, y: number, w: number, h: number) {
    const m = MERCHANT[p.id];
    const top = y + h - 16;
    if (h > 16) {
      // 上面几层住家
      const body = shade(m.color, 0.45);
      this.px(g, x + 1, y + 1, w - 2, h - 16, body);
      for (let yy = y + 3; yy < top - 2; yy += 5) for (let xx = x + 3; xx < x + w - 3; xx += 5) this.window(g, xx, yy, 3, 3);
    }
    this.px(g, x + 1, top, w - 2, 16, '#E9DCC4');
    // 招牌
    this.px(g, x + 1, top + 1, w - 2, 4, m.color);
    this.px(g, x + 3, top + 2, w - 6, 2, shade(m.color, 0.5));
    this.lights.push({ x: x + 3, y: top + 2, w: w - 6, h: 2, c: shade(m.color, 0.7) });
    // 条纹雨棚
    for (let i = 1; i < w - 1; i++) this.px(g, x + i, top + 5, 1, 3, Math.floor(i / 3) % 2 ? m.color : C.white);
    for (let i = 2; i < w - 1; i += 3) this.px(g, x + i, top + 8, 1, 1, m.color);
    // 橱窗 + 门
    this.px(g, x + 3, top + 9, w - 6, 6, '#5B4A3E');
    this.px(g, x + 4, top + 10, w - 12 > 2 ? w - 12 : 2, 4, '#FFE2A0');
    this.lights.push({ x: x + 4, y: top + 10, w: w - 12 > 2 ? w - 12 : 2, h: 4, c: '#FFD780' });
    this.px(g, x + w - 7, top + 10, 3, 5, '#3A2E28');
    this.shadowUnder(g, x, y, w, h);
  }

  private station(g: Ctx, x: number, y: number, w: number, h: number) {
    this.px(g, x + 1, y + 2, w - 2, h - 2, '#F4E7C9');
    this.px(g, x + 1, y + 2, w - 2, 7, '#F2B63D');
    this.px(g, x + 1, y + 2, w - 2, 1, '#C98F22');
    // 招牌：闪电头盔
    this.px(g, x + 4, y + 4, 6, 3, '#2A2230');
    this.px(g, x + 5, y + 3, 4, 1, '#2A2230');
    this.px(g, x + 12, y + 4, 2, 3, '#2A2230'); this.px(g, x + 14, y + 3, 2, 2, '#2A2230');
    for (let i = 18; i < w - 4; i += 3) this.px(g, x + i, y + 5, 2, 1, '#2A2230');
    this.lights.push({ x: x + 2, y: y + 3, w: w - 4, h: 1, c: '#FFE38A' });
    // 卷帘门
    this.px(g, x + 4, y + 12, w - 16, h - 13, '#B9AE98');
    for (let yy = y + 13; yy < y + h - 1; yy += 2) this.px(g, x + 4, yy, w - 16, 1, '#A39880');
    this.px(g, x + w - 11, y + 13, 8, 6, '#9FC4D8');
    this.lights.push({ x: x + w - 11, y: y + 13, w: 8, h: 6, c: '#FFE6A8' });
    // 门口电动车
    for (let i = 0; i < 3; i++) this.scooter(g, x + 3 + i * 8, y + h - 6, ['#F2B63D', '#4FA3D9', '#E05A47'][i]);
    this.shadowUnder(g, x, y, w, h);
  }

  private scooter(g: Ctx, x: number, y: number, c: string) {
    this.px(g, x, y + 3, 2, 2, C.ink); this.px(g, x + 5, y + 3, 2, 2, C.ink);
    this.px(g, x + 1, y + 2, 5, 1, c); this.px(g, x + 5, y, 1, 2, c);
  }

  private swap(g: Ctx, x: number, y: number) {
    // 换电柜贴着路边
    this.px(g, x + 11, y + 1, 5, 9, '#3E9E6E');
    this.px(g, x + 12, y + 2, 3, 2, '#BFF0D0');
    this.px(g, x + 12, y + 5, 3, 1, '#2A6E4A'); this.px(g, x + 12, y + 7, 3, 1, '#2A6E4A');
    this.lights.push({ x: x + 12, y: y + 2, w: 3, h: 2, c: '#8CFFB8' });
  }

  // ---------------- 每帧 ----------------
  draw(s: GameState, ui: { selOrder?: string | null; selRider?: string | null; hover?: string | null }, t: number) {
    const g = this.ctx;
    g.drawImage(this.base, 0, 0);
    this.drawWater(g, t);
    // 时段叠色
    const tod = timeOfDay(s);
    if (tod.tint) {
      g.globalCompositeOperation = 'multiply';
      g.fillStyle = tod.tint;
      g.fillRect(0, 0, VIEW_W, VIEW_H);
      g.globalCompositeOperation = 'source-over';
    }
    if (tod.lights > 0) {
      g.globalAlpha = tod.lights;
      for (const l of this.lights) { g.fillStyle = l.c ?? C.lit; g.fillRect(l.x, l.y, l.w, l.h); }
      g.globalAlpha = 1;
    }
    this.drawLocked(g, s);
    this.drawMarkers(g, s, ui, t);
    const riders = s.riders.filter((r) => r.status !== 'off').slice().sort((a, b) => a.y - b.y);
    for (const r of riders) this.drawRider(g, s, r, ui.selRider === r.id, t);
    if (s.weather === 'drizzle' || s.weather === 'storm' || s.weather === 'typhoon') this.drawRain(g, s.weather === 'drizzle' ? 0.45 : 1, s.weather === 'typhoon');
    if (s.weather === 'heat' && tod.tint === null) {
      g.globalAlpha = 0.08; g.fillStyle = '#FFB060'; g.fillRect(0, 0, VIEW_W, VIEW_H); g.globalAlpha = 1;
    }
  }

  private drawWater(g: Ctx, t: number) {
    const y = 8 * TILE;
    for (let x = 0; x < VIEW_W; x += 4) {
      if (this.map.tiles[8][Math.floor(x / TILE)] !== 'water') continue;
      const ph = Math.sin(t / 700 + x * 0.3);
      if (ph > 0.75) this.px(g, x, y + 4 + Math.round(ph * 3), 2, 1, C.water3);
      const ph2 = Math.sin(t / 900 + x * 0.17 + 2);
      if (ph2 > 0.85) this.px(g, x + 1, y + 10, 3, 1, C.water3);
    }
  }

  private drawLocked(g: Ctx, s: GameState) {
    const m = this.map;
    const cells: Array<[number, number]> = [];
    for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
      if (!s.districts.includes(m.district[y][x]) && m.tiles[y][x] !== 'water') cells.push([x, y]);
    }
    if (!cells.length) return;
    g.globalCompositeOperation = 'saturation';
    g.globalAlpha = 0.85;
    g.fillStyle = '#808080';
    for (const [x, y] of cells) g.fillRect(x * TILE, y * TILE, TILE, TILE);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    g.fillStyle = 'rgba(28,22,40,0.45)';
    for (const [x, y] of cells) g.fillRect(x * TILE, y * TILE, TILE, TILE);
    g.fillStyle = 'rgba(28,22,40,0.3)';
    for (const [x, y] of cells) for (let i = 0; i < TILE; i += 4) g.fillRect(x * TILE + ((i + y * 4) % TILE), y * TILE + i, 3, 1);
  }

  private drawMarkers(g: Ctx, s: GameState, ui: { selOrder?: string | null; hover?: string | null }, t: number) {
    const m = this.map;
    const counts: Record<string, number> = {};
    for (const o of s.orders) if (o.status === 'open') counts[o.merchantId] = (counts[o.merchantId] ?? 0) + 1;
    // 选中订单：路线
    const so = ui.selOrder ? s.orders.find((o) => o.id === ui.selOrder) : null;
    if (so) {
      const a = m.placeById[so.merchantId], b = m.placeById[so.buildingId];
      this.pin(g, a, '#F2B63D', t, 'shop');
      this.pin(g, b, '#E05A47', t, 'home');
      this.dash(g, a.door.x, a.door.y, b.door.x, b.door.y, t);
    }
    // 送餐目的地（已取餐）
    for (const o of s.orders) if (o.status === 'picked' && o.id !== so?.id) {
      const b = m.placeById[o.buildingId];
      this.px(g, b.door.x * TILE + 6, b.door.y * TILE + 5, 4, 4, '#E05A47');
      this.px(g, b.door.x * TILE + 7, b.door.y * TILE + 9, 2, 2, '#E05A47');
    }
    for (const [mid, n] of Object.entries(counts)) {
      const p = m.placeById[mid];
      const bob = Math.round(Math.sin(t / 180 + p.x) * 1.5);
      const cx = p.door.x * TILE + 8, cy = p.door.y * TILE - 6 + bob;
      const urgent = s.orders.some((o) => o.status === 'open' && o.merchantId === mid && o.expires - s.clock < 3);
      this.bubble(g, cx, cy, urgent && Math.floor(t / 200) % 2 ? '#E05A47' : '#FFF4D6', n);
    }
    if (ui.hover) {
      const p = m.placeById[ui.hover];
      if (p) { g.strokeStyle = '#FFF4D6'; g.lineWidth = 1; g.strokeRect(p.x * TILE + 0.5, p.y * TILE + 0.5, p.w * TILE - 1, p.h * TILE - 1); }
    }
  }

  private bubble(g: Ctx, cx: number, cy: number, bg: string, n: number) {
    this.px(g, cx - 5, cy - 5, 11, 9, C.ink);
    this.px(g, cx - 4, cy - 6, 9, 11, C.ink);
    this.px(g, cx - 4, cy - 5, 9, 9, bg);
    this.px(g, cx - 1, cy + 4, 3, 2, C.ink);
    this.px(g, cx, cy + 4, 1, 1, bg);
    digit(g, cx - 1, cy - 3, Math.min(9, n), bg === '#E05A47' ? C.white : C.ink);
  }

  private pin(g: Ctx, p: Place, c: string, t: number, kind: 'shop' | 'home') {
    const bob = Math.round(Math.sin(t / 150) * 2);
    const x = p.door.x * TILE + 8, y = p.door.y * TILE - 2 + bob;
    this.px(g, x - 4, y - 9, 9, 8, C.ink);
    this.px(g, x - 3, y - 8, 7, 6, c);
    this.px(g, x - 1, y - 1, 3, 2, C.ink);
    if (kind === 'shop') { this.px(g, x - 2, y - 7, 5, 1, C.white); this.px(g, x - 1, y - 5, 3, 2, C.white); }
    else { this.px(g, x - 1, y - 7, 3, 1, C.white); this.px(g, x - 2, y - 6, 5, 3, C.white); this.px(g, x, y - 4, 1, 1, c); }
  }

  private dash(g: Ctx, x0: number, y0: number, x1: number, y1: number, t: number) {
    const path = findPathCached(x0, y0, x1, y1);
    const off = Math.floor(t / 80) % 4;
    path.forEach((n, i) => { if ((i + off) % 2 === 0) this.px(g, n.x * TILE + 6, n.y * TILE + 6, 4, 4, '#FFF4D6'); });
  }

  private drawRider(g: Ctx, s: GameState, r: Rider, sel: boolean, t: number) {
    let fx = r.x, fy = r.y;
    if (r.path.length && r.stepCost > 0) {
      const k = 1 - Math.max(0, Math.min(1, r.stepLeft / r.stepCost));
      fx = r.x + (r.path[0].x - r.x) * k;
      fy = r.y + (r.path[0].y - r.y) * k;
    }
    // 同一格多人稍微错开
    const idx = s.riders.indexOf(r);
    const ox = r.path.length ? 0 : ((idx % 3) - 1) * 4;
    const x = Math.round(fx * TILE + 3 + ox), y = Math.round(fy * TILE + 2);
    const moving = r.path.length > 0;
    const bob = moving && Math.floor(t / 120 + idx) % 2 ? 1 : 0;
    if (sel) {
      const pulse = Math.floor(t / 250) % 2;
      g.strokeStyle = pulse ? '#FFF4D6' : '#F2B63D';
      g.strokeRect(x - 2.5, y - 2.5 + bob, 15, 17);
    }
    if (r.status === 'inside') { // 在楼里：门口只留车
      this.scooterAt(g, x, y + 8, r.helmet, r.facing);
      this.statusIcon(g, x + 3, y - 6, 'stairs', t);
      return;
    }
    this.px(g, x, y + 13, 10, 1, C.shadow);
    const walking = r.vehicle === 'walk' || (r.vehicle !== 'bike' && r.battery <= 0) || (moving && this.map.tiles[r.y][r.x] === 'walk');
    if (walking) { const st = Math.floor(t / 140 + idx) % 2; this.px(g, x + 3 + st, y + 9, 1, 3, C.ink); this.px(g, x + 6 - st, y + 9, 1, 3, C.ink); }
    else this.scooterAt(g, x, y + 7 - bob, r.helmet, r.facing, r.vehicle === 'bike');
    // 人
    const f = r.facing;
    const bx = f > 0 ? x + 2 : x + 3;
    this.px(g, bx, y + 4 - bob, 5, 5, r.isPlayer ? '#F2B63D' : shade(r.helmet, -0.1)); // 外套
    this.px(g, bx + (f > 0 ? -2 : 4), y + 3 - bob, 3, 4, '#F2C94C'); // 箱子
    this.px(g, bx + (f > 0 ? -2 : 4), y + 3 - bob, 3, 1, '#C99A2A');
    this.px(g, bx + 1, y + 2 - bob, 4, 3, '#F0C9A0'); // 脸
    this.px(g, bx, y - bob, 5, 3, r.helmet); // 头盔
    this.px(g, bx + (f > 0 ? 3 : 0), y + 1 - bob, 2, 1, '#2A2230'); // 护目镜
    if (r.status === 'waiting') this.statusIcon(g, x + 3, y - 8, 'clock', t);
    else if (r.status === 'swap') this.statusIcon(g, x + 3, y - 8, 'bolt', t);
    else if (r.battery <= 0 && r.vehicle !== 'walk' && r.vehicle !== 'bike') this.statusIcon(g, x + 3, y - 8, 'empty', t);
    else if (r.stamina < 15) this.statusIcon(g, x + 3, y - 8, 'sweat', t);
  }

  private scooterAt(g: Ctx, x: number, y: number, c: string, f: 1 | -1, bike = false) {
    if (bike) { // 单车：细车架
      this.px(g, x, y + 3, 3, 3, C.ink); this.px(g, x + 7, y + 3, 3, 3, C.ink);
      this.px(g, x + 1, y + 4, 1, 1, '#9A9AA8'); this.px(g, x + 8, y + 4, 1, 1, '#9A9AA8');
      this.px(g, x + 2, y + 2, 6, 1, c); this.px(g, x + (f > 0 ? 7 : 2), y, 1, 3, '#3A3A48');
      return;
    }
    this.px(g, x, y + 4, 3, 3, C.ink); this.px(g, x + 7, y + 4, 3, 3, C.ink);
    this.px(g, x + 1, y + 5, 1, 1, '#9A9AA8'); this.px(g, x + 8, y + 5, 1, 1, '#9A9AA8');
    this.px(g, x + 2, y + 3, 6, 2, c);
    this.px(g, x + 2, y + 3, 6, 1, shade(c, 0.3));
    if (f > 0) { this.px(g, x + 8, y, 1, 4, '#3A3A48'); this.px(g, x + 7, y, 3, 1, '#3A3A48'); }
    else { this.px(g, x + 1, y, 1, 4, '#3A3A48'); this.px(g, x, y, 3, 1, '#3A3A48'); }
  }

  private statusIcon(g: Ctx, x: number, y: number, kind: 'clock' | 'bolt' | 'stairs' | 'empty' | 'sweat', t: number) {
    const bob = Math.floor(t / 300) % 2;
    y -= bob;
    this.px(g, x - 1, y - 1, 7, 7, C.ink);
    this.px(g, x, y, 5, 5, '#FFF4D6');
    const c = C.ink;
    if (kind === 'clock') { this.px(g, x + 2, y + 1, 1, 2, c); this.px(g, x + 2, y + 2, 2, 1, c); }
    if (kind === 'bolt') { this.px(g, x + 2, y, 2, 2, '#3E9E6E'); this.px(g, x + 1, y + 2, 3, 1, '#3E9E6E'); this.px(g, x + 1, y + 3, 2, 2, '#3E9E6E'); }
    if (kind === 'stairs') { this.px(g, x, y + 4, 5, 1, c); this.px(g, x + 1, y + 3, 4, 1, c); this.px(g, x + 2, y + 2, 3, 1, c); this.px(g, x + 3, y + 1, 2, 1, c); }
    if (kind === 'empty') { this.px(g, x, y + 1, 4, 3, c); this.px(g, x + 4, y + 2, 1, 1, c); this.px(g, x + 1, y + 2, 1, 1, '#E05A47'); }
    if (kind === 'sweat') { this.px(g, x + 2, y, 1, 1, '#4FA3D9'); this.px(g, x + 1, y + 1, 3, 3, '#4FA3D9'); }
  }

  private drawRain(g: Ctx, density: number, wind: boolean) {
    g.fillStyle = 'rgba(200,225,240,0.55)';
    const n = Math.floor(this.rain.length * density);
    for (let i = 0; i < n; i++) {
      const d = this.rain[i];
      d.y += d.v; d.x += wind ? 2.2 : 0.6;
      if (d.y > VIEW_H) { d.y = -6; d.x = Math.random() * VIEW_W; }
      if (d.x > VIEW_W) d.x -= VIEW_W;
      g.fillRect(Math.round(d.x), Math.round(d.y), 1, 4);
    }
  }

  /** 屏幕像素 → 格子 */
  hit(px: number, py: number): { x: number; y: number } { return { x: Math.floor(px / TILE), y: Math.floor(py / TILE) }; }
}

// ---------- 工具 ----------
import { findPath } from '../engine/map';
const pathCache = new Map<string, Array<{ x: number; y: number }>>();
function findPathCached(x0: number, y0: number, x1: number, y1: number) {
  const k = `${x0},${y0},${x1},${y1}`;
  let p = pathCache.get(k);
  if (!p) { p = findPath(getMap(), { x: x0, y: y0 }, { x: x1, y: y1 }, 'ebike').path; pathCache.set(k, p); }
  return p;
}

export function timeOfDay(s: GameState): { tint: string | null; lights: number; label: string } {
  const rainy = s.weather === 'drizzle' || s.weather === 'storm' || s.weather === 'typhoon';
  if (s.shift === 'lunch' || s.phase === 'morning') return rainy ? { tint: '#A9B8C6', lights: 0.25, label: '雨天' } : { tint: null, lights: 0, label: '正午' };
  const c = s.clock;
  if (c < 80) return { tint: rainy ? '#9AA6B8' : '#F6D2B4', lights: rainy ? 0.35 : 0.1, label: '傍晚' };
  if (c < 150) return { tint: rainy ? '#7C88A6' : '#E0A08C', lights: 0.6, label: '黄昏' };
  return { tint: rainy ? '#4E5C7E' : '#5C6894', lights: 1, label: '夜晚' };
}

export function shade(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  if (k >= 0) { r += (255 - r) * k; g += (255 - g) * k; b += (255 - b) * k; }
  else { r *= 1 + k; g *= 1 + k; b *= 1 + k; }
  return `#${[r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`;
}

const DIGITS = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001001010010', '111101111101111', '111101111001111'];
function digit(g: Ctx, x: number, y: number, n: number, c: string) {
  const d = DIGITS[n];
  g.fillStyle = c;
  for (let i = 0; i < 15; i++) if (d[i] === '1') g.fillRect(x + (i % 3), y + Math.floor(i / 3), 1, 1);
}

export function districtLabelPos(d: DistrictId): { x: number; y: number } {
  const m: Record<DistrictId, { x: number; y: number }> = {
    laojie: { x: 5, y: 0.2 }, jinrong: { x: 15, y: 0.2 }, cuihu: { x: 24.5, y: 0.2 }, xincun: { x: 7.5, y: 16.1 }, daxue: { x: 22, y: 16.1 },
  };
  return m[d];
}
export { DISTRICT };
