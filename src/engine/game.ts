import type {
  BuildingKind, Character, DistrictId, Effects, EventCard, EventOption, EventTrigger, GameState, Order, PendingEvent,
  PortraitSpec, Rider, RiderDef, VehicleId, Weather,
} from './types';
import {
  BUILDING, DISTRICT, DISTRICTS, ENDINGS, GEAR, MAX_RIDERS, MERCHANT, MERCHANTS, RENT, ROOM_SUFFIX, SEASON_DAYS, SHIFT, UPGRADES, WEATHER,
} from './data';
import { CUSTOMERS, NPCS, PLAYER_LOOKS, RIDERS } from './characters';
import { REGULAR, REGULARS } from './regulars';
import { EVENTS } from './content/events';
import { SYSTEM } from './content/system';
import { findPath, getMap, tileCost } from './map';

export const VERSION = 2;
export const ORDER_TTL = 18;
export const RIDER_DEF: Record<string, RiderDef> = Object.fromEntries(RIDERS.map((r) => [r.id, r]));

// ---------- 随机数 ----------
export function rand(s: GameState): number {
  let t = (s.rng = (s.rng + 0x6d2b79f5) | 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const rint = (s: GameState, a: number, b: number) => a + Math.floor(rand(s) * (b - a + 1));
const pickOne = <T>(s: GameState, a: T[]): T => a[Math.floor(rand(s) * a.length)];
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const round1 = (v: number) => Math.round(v * 10) / 10;
const half = (v: number) => Math.round(v * 2) / 2;

// ---------- 创建 ----------
function makeRider(s: GameState, id: string, defId: string, name: string, traits: Rider['traits'], helmet: string, isPlayer: boolean, lookId: string): Rider {
  const st = getMap().placeById.station.door;
  return {
    id, defId, name, isPlayer, traits, helmet, lookId,
    vehicle: 'ebike', box: 3, rain: false, helmetGear: false,
    stamina: 100, mood: 70, battery: 100, safety: 70,
    familiarity: { laojie: isPlayer || traits.includes('local') ? 0.4 : 0.1, jinrong: 0, cuihu: 0, xincun: traits.includes('local') ? 0.3 : 0, daxue: 0 },
    x: st.x, y: st.y, path: [], stepLeft: 0, stepCost: 1, tasks: [], status: 'idle', busy: 0, note: '',
    resting: false, restNext: false, delivered: 0, todayDelivered: 0, todayLate: 0, todayPay: 0, daysWorked: 0, facing: 1,
    act: null, injured: 0,
  };
  void s;
}

export function newGame(seed: number, playerName: string, look: 'a' | 'b'): GameState {
  const s: GameState = {
    version: VERSION, seed, rng: seed | 0, playerName: playerName.trim() || '阿远',
    day: 1, phase: 'morning', shift: 'lunch', clock: 0, weather: 'sunny',
    money: 500, rep: 4.6, pieceRate: 5, districts: ['laojie'], riders: [], orders: [], nextOrderId: 1, spawnAcc: 0,
    autoDispatch: false, upgrades: [], flags: [], seenEvents: [], affinity: {}, regularStage: {},
    eventCooldown: 0, eventsThisShift: 0, queue: [], log: [], stats: emptyStats(4.6), history: [], candidates: [],
    rentPaid: [], lowRepDays: 0, accidents: 0, totalDone: 0, ending: null, quitNotes: [],
  };
  const me = makeRider(s, 'me', `player_${look}`, s.playerName, ['tough'], '#F2B63D', true, `player_${look}`);
  const xm = RIDER_DEF.xiaoman;
  s.riders.push(me, makeRider(s, 'xiaoman', 'xiaoman', xm.name, xm.traits, xm.helmet, false, 'xiaoman'));
  rollCandidates(s);
  queueSystem(s, 'sys_intro', 'laozhou');
  return s;
}

function emptyStats(rep: number) {
  return { orders: 0, done: 0, late: 0, expired: 0, income: 0, tips: 0, wages: 0, costs: 0, repStart: rep };
}

// ---------- 角色/台词 ----------
export function portraitOf(s: GameState, lookId: string): PortraitSpec {
  if (lookId === 'player_a' || lookId === 'player_b') return PLAYER_LOOKS[lookId === 'player_a' ? 'a' : 'b'];
  return RIDER_DEF[lookId]?.portrait ?? PLAYER_LOOKS.a;
  void s;
}

export function speakerInfo(s: GameState, id: string): Character {
  if (id.startsWith('rider:')) {
    const r = s.riders.find((x) => x.id === id.slice(6));
    const lookId = r?.lookId ?? id.slice(6);
    return { id, name: r?.name ?? RIDER_DEF[lookId]?.name ?? '骑手', role: r?.isPlayer ? '站长兼骑手' : '骑手', portrait: portraitOf(s, lookId) };
  }
  if (id.startsWith('cand:')) {
    const d = RIDER_DEF[id.slice(5)];
    return { id, name: d.name, role: `${d.age} 岁 · 应聘骑手`, portrait: d.portrait };
  }
  if (id.startsWith('merchant:')) {
    const m = MERCHANT[id.slice(9)];
    return { ...m.owner, role: `${m.name} · ${m.owner.role}` };
  }
  if (id.startsWith('customer:')) {
    const [, kind, idx] = id.split(':');
    const pool = CUSTOMERS[kind] ?? CUSTOMERS.residence;
    return { id, name: '顾客', role: '门后的人', portrait: pool[Number(idx) % pool.length] };
  }
  if (NPCS[id]) return NPCS[id];
  if (REGULAR[id]) return REGULAR[id];
  return NPCS.laozhou;
}

// ---------- 事件 ----------
function fill(text: string, vars: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
}
export function cardText(p: PendingEvent): string { return fill(p.card.text, p.vars); }
export function optionResult(p: PendingEvent, o: EventOption): string { return fill(o.result, p.vars); }

interface Ctx { riderId?: string; orderId?: string; district?: DistrictId; kind?: BuildingKind; merchantId?: string; buildingId?: string }

function eligible(s: GameState, c: EventCard, ctx: Ctx): boolean {
  if (c.once && s.seenEvents.includes(c.id)) return false;
  const w = c.when;
  if (!w) return true;
  if (w.districts && (!ctx.district || !w.districts.includes(ctx.district))) return false;
  if (w.kinds && (!ctx.kind || !w.kinds.includes(ctx.kind))) return false;
  if (w.weather && !w.weather.includes(s.weather)) return false;
  if (w.shift && s.phase === 'shift' && w.shift !== s.shift) return false;
  if (w.minDay && s.day < w.minDay) return false;
  if (w.flags && !w.flags.every((f) => s.flags.includes(f))) return false;
  if (w.notFlags && w.notFlags.some((f) => s.flags.includes(f))) return false;
  if (w.trait) {
    const r = s.riders.find((x) => x.id === ctx.riderId);
    if (!r || !r.traits.includes(w.trait)) return false;
  }
  if (c.speaker === 'rider' && !ctx.riderId) return false;
  return true;
}

function pickEvent(s: GameState, trigger: EventTrigger, ctx: Ctx): EventCard | null {
  const recent = new Set(s.seenEvents.slice(-14));
  let pool = EVENTS.filter((c) => c.trigger === trigger && eligible(s, c, ctx));
  const fresh = pool.filter((c) => !recent.has(c.id));
  if (fresh.length) pool = fresh;
  if (!pool.length) return null;
  const total = pool.reduce((a, c) => a + (c.weight ?? 1), 0);
  let r = rand(s) * total;
  for (const c of pool) { r -= c.weight ?? 1; if (r <= 0) return c; }
  return pool[pool.length - 1];
}

function varsFor(s: GameState, ctx: Ctx): Record<string, string> {
  const r = s.riders.find((x) => x.id === ctx.riderId);
  const o = s.orders.find((x) => x.id === ctx.orderId);
  return {
    rider: r?.name ?? '小满',
    player: s.playerName,
    merchant: ctx.merchantId ? MERCHANT[ctx.merchantId].name : o ? MERCHANT[o.merchantId].name : '桂香糖水铺',
    building: ctx.buildingId ? BUILDING[ctx.buildingId].name : o ? BUILDING[o.buildingId].name : '长寿里 7 号',
    dish: o?.dish ?? '杨枝甘露',
  };
}

function speakerIdFor(s: GameState, c: EventCard, ctx: Ctx): string {
  switch (c.speaker) {
    case 'customer': return `customer:${ctx.kind ?? 'residence'}:${rint(s, 0, 2)}`;
    case 'merchant': return `merchant:${ctx.merchantId ?? s.orders.find((o) => o.id === ctx.orderId)?.merchantId ?? 'm_tangshui'}`;
    case 'rider': return `rider:${ctx.riderId ?? 'xiaoman'}`;
    default: return c.speaker;
  }
}

function push(s: GameState, card: EventCard, ctx: Ctx, kind: PendingEvent['kind'] = 'normal', speaker?: string) {
  s.queue.push({ card, kind, riderId: ctx.riderId, orderId: ctx.orderId, speakerId: speaker ?? speakerIdFor(s, card, ctx), vars: varsFor(s, ctx) });
  s.seenEvents.push(card.id);
  if (s.seenEvents.length > 400) s.seenEvents.splice(0, 100);
}

function tryEvent(s: GameState, trigger: EventTrigger, ctx: Ctx, chance: number): boolean {
  if (s.phase === 'shift' && (s.eventCooldown > 0 || s.eventsThisShift >= 2)) return false;
  if (rand(s) > chance) return false;
  const c = pickEvent(s, trigger, ctx);
  if (!c) return false;
  push(s, c, ctx);
  if (s.phase === 'shift') { s.eventCooldown = 22; s.eventsThisShift++; }
  return true;
}

function queueSystem(s: GameState, id: string, speaker: string, ctx: Ctx = {}, kind: PendingEvent['kind'] = 'normal') {
  const c = SYSTEM[id];
  if (!c) return;
  s.queue.push({ card: c, kind, riderId: ctx.riderId, orderId: ctx.orderId, speakerId: speaker, vars: varsFor(s, ctx) });
}

export function optionAvailable(s: GameState, p: PendingEvent, o: EventOption): boolean {
  const q = o.requires;
  if (!q) return true;
  if (q.money && s.money < q.money) return false;
  const r = s.riders.find((x) => x.id === p.riderId);
  if (q.trait && !(r?.traits.includes(q.trait))) return false;
  if (q.gear) {
    if (!r) return false;
    if (q.gear === 'rain' && !r.rain) return false;
    if (q.gear === 'helmet' && !r.helmetGear) return false;
    if (q.gear === 'box4' && r.box < 4) return false;
    if (q.gear === 'box5' && r.box < 5) return false;
  }
  return true;
}

export function applyEffects(s: GameState, e: Effects | undefined, riderId?: string, speakerId?: string) {
  if (!e) return;
  const r = s.riders.find((x) => x.id === riderId);
  if (e.money) { s.money = round1(s.money + e.money); if (s.phase === 'shift') { if (e.money > 0) s.stats.tips += e.money; else s.stats.costs -= e.money; } }
  if (e.rep) s.rep = clamp(round1000(s.rep + e.rep), 3.5, 5);
  if (r) {
    if (e.mood) r.mood = clamp(r.mood + e.mood, 0, 100);
    if (e.stamina) r.stamina = clamp(r.stamina + e.stamina, 0, 100);
    if (e.safety) r.safety = clamp(r.safety + e.safety, 0, 100);
    if (e.delay) { if (r.busy > 0) r.busy += e.delay; else r.stepLeft += e.delay; }
  }
  if (e.teamMood) for (const x of s.riders) x.mood = clamp(x.mood + e.teamMood, 0, 100);
  if (e.affinity && speakerId && REGULAR[speakerId]) s.affinity[speakerId] = (s.affinity[speakerId] ?? 0) + e.affinity;
  if (e.flag && !s.flags.includes(e.flag)) s.flags.push(e.flag);
  if (e.rate) setPieceRate(s, s.pieceRate + e.rate);
}
const round1000 = (v: number) => Math.round(v * 1000) / 1000;

/** 玩家选了某项。返回结果文本，事件出队。 */
export function resolveEvent(s: GameState, idx: number): { text: string; emotion?: EventOption['emotion'] } {
  const p = s.queue[0];
  if (!p) return { text: '' };
  const o = p.card.options[idx];
  if (!o || !optionAvailable(s, p, o)) return { text: '' };
  s.queue.shift();
  applyEffects(s, o.effects, p.riderId, p.speakerId);
  // 系统卡的特殊后果
  if (p.kind === 'quit' && p.riderId) {
    if (idx === 1) {
      const r = s.riders.find((x) => x.id === p.riderId);
      if (r) { s.quitNotes.push(r.name); s.riders = s.riders.filter((x) => x.id !== r.id); addLog(s, `${r.name} 离开了配送站`, 'bad'); }
    }
  }
  return { text: optionResult(p, o), emotion: o.emotion };
}

// ---------- 日志 ----------
export function addLog(s: GameState, text: string, tone: 'good' | 'bad' | 'info' = 'info') {
  s.log.push({ t: s.clock, text, tone });
  if (s.log.length > 60) s.log.splice(0, s.log.length - 60);
}

export function clockText(s: GameState): string {
  const m = SHIFT[s.shift].start + Math.floor(s.clock);
  return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

// ---------- 班次 ----------
export function onDuty(s: GameState, r: Rider): boolean {
  if (r.resting || r.injured > 0) return false;
  if (s.shift === 'lunch' && r.traits.includes('student')) return false;
  return true;
}

export function startShift(s: GameState, shift: 'lunch' | 'dinner') {
  const st = getMap().placeById.station.door;
  s.phase = 'shift';
  s.shift = shift;
  s.clock = 0;
  s.spawnAcc = 0;
  s.eventsThisShift = 0;
  s.eventCooldown = 6;
  s.orders = [];
  for (const r of s.riders) {
    r.x = st.x; r.y = st.y; r.path = []; r.tasks = []; r.busy = 0; r.act = null; r.note = '';
    r.status = onDuty(s, r) ? 'idle' : 'off';
  }
  addLog(s, `${SHIFT[shift].name}开始了`, 'info');
}

const LEN = (s: GameState) => SHIFT[s.shift].len;
export const OVERTIME = 50;

/** 本班次所有在途订单是否都结束了 */
export function shiftOver(s: GameState): boolean {
  if (s.clock < LEN(s)) return false;
  if (s.clock >= LEN(s) + OVERTIME) return true;
  return !s.orders.some((o) => o.status === 'assigned' || o.status === 'picked');
}

function districtBias(d: DistrictId, shift: 'lunch' | 'dinner'): number {
  const t: Record<DistrictId, [number, number]> = {
    laojie: [1, 1], jinrong: [1.5, 0.65], cuihu: [0.8, 1.3], xincun: [0.9, 1.15], daxue: [0.6, 1.45],
  };
  return t[d][shift === 'lunch' ? 0 : 1];
}

export function orderRate(s: GameState): number {
  const p = s.clock / LEN(s);
  const peak = (0.75 + 0.65 * Math.sin(Math.PI * clamp(p, 0, 1))) / 1.164;
  const repF = clamp(0.7 + (s.rep - 4.0) * 0.6, 0.55, 1.3);
  const growth = 1 + 0.015 * (s.day - 1);
  const sign = s.upgrades.includes('sign') ? 1.1 : 1;
  const base = s.shift === 'lunch' ? 9 : 11;
  let sum = 0;
  for (const d of s.districts) sum += districtBias(d, s.shift);
  return (base * sum / LEN(s)) * peak * WEATHER[s.weather].orders * repF * growth * sign;
}

function spawnOrder(s: GameState) {
  const map = getMap();
  const weights = s.districts.map((d) => districtBias(d, s.shift));
  let r = rand(s) * weights.reduce((a, b) => a + b, 0);
  let d = s.districts[0];
  for (let i = 0; i < weights.length; i++) { r -= weights[i]; if (r <= 0) { d = s.districts[i]; break; } }
  const m = pickOne(s, MERCHANTS.filter((x) => x.district === d));
  const destD = rand(s) < 0.72 ? d : pickOne(s, s.districts);
  const b = pickOne(s, Object.values(BUILDING).filter((x) => x.district === destD));
  const mp = map.placeById[m.id], bp = map.placeById[b.id];
  const dist = findPath(map, mp.door, bp.door, 'ebike').cost;
  const weatherBonus = s.weather === 'storm' || s.weather === 'typhoon' ? 1.5 : s.weather === 'drizzle' ? 0.8 : s.weather === 'heat' ? 0.5 : 0;
  const fee = clamp(half(7.5 + dist * 0.55 + weatherBonus + (rand(s) < 0.2 ? 1 : 0)), 7, 15);
  // 常客
  const reg = REGULARS.find((x) => x.building === b.id);
  let regularId: string | undefined;
  let dish = pickOne(s, m.dishes);
  if (reg && rand(s) < 0.4) { regularId = reg.id; }
  const floor = b.floors <= 1 ? 1 : rint(s, 1, b.floors);
  const room = b.kind === 'campus' && b.floors <= 1 ? `${rint(s, 1, 40)} 号摊` : `${floor}${pickOne(s, ROOM_SUFFIX)}`;
  const prep = m.prep;
  const bld = buildingBase(b.kind, b.floors);
  const o: Order = {
    id: `o${s.nextOrderId++}`, merchantId: m.id, buildingId: b.id, dish, fee,
    created: s.clock, expires: s.clock + ORDER_TTL, deadline: Math.round(s.clock + 10 + prep + dist * 1.35 + bld + 10),
    readyAt: 0, status: 'open', regularId, room,
  };
  if (regularId) { dish = REGULAR[regularId].order; o.dish = dish; }
  s.orders.push(o);
  s.stats.orders++;
}

function buildingBase(kind: BuildingKind, floors: number): number {
  switch (kind) {
    case 'qilou': return 1 + floors * 0.45;
    case 'office': return 2.5 + Math.min(floors, 30) * 0.06;
    case 'residence': return 2 + floors * 0.05;
    case 'village': return 2.5;
    case 'campus': return 1.8;
  }
}

function buildingTime(s: GameState, r: Rider, o: Order): { t: number; note: string } {
  const b = BUILDING[o.buildingId];
  let t = buildingBase(b.kind, b.floors);
  let note = '';
  if (b.kind === 'office' && s.shift === 'lunch') { const q = 1.5 + rand(s) * 4; t += q; note = '电梯排队'; }
  if (b.kind === 'residence' && rand(s) < 0.3) { t += 1.5; note = '门禁登记'; }
  if (b.kind === 'village') { const f = 1 - r.familiarity.xincun; t += f * (1 + rand(s) * 3); note = f > 0.5 ? '找门牌' : ''; }
  if (b.kind === 'qilou') note = `爬 ${b.floors} 楼`;
  if (b.kind === 'campus') note = '宿管处';
  const fam = r.familiarity[b.district];
  t *= 1 - fam * 0.35;
  if (r.traits.includes('veteran')) t *= 0.75;
  if (r.traits.includes('lost') && fam < 0.5) t *= 1.5;
  if (r.stamina < 20) t *= 1.25;
  return { t, note };
}

// ---------- 骑手 ----------
export function effectiveVehicle(r: Rider): VehicleId {
  if (r.vehicle !== 'walk' && r.vehicle !== 'bike' && r.battery <= 0) return 'walk';
  return r.vehicle;
}
const electric = (v: VehicleId) => v === 'ebike' || v === 'ebikeOwn' || v === 'ebikePro';

function speedMult(s: GameState, r: Rider): number {
  const w = WEATHER[s.weather];
  let m = 1;
  const pen = 1 - w.speed;
  m *= 1 - pen * (r.rain ? 0.5 : 1) * (r.vehicle === 'ebikePro' ? 0.7 : 1);
  if (r.stamina < 25) m *= 0.88;
  if (r.stamina < 8) m *= 0.8;
  if (r.traits.includes('hasty')) m *= 1.12;
  return m;
}

export function load(r: Rider): number {
  return new Set(r.tasks.map((t) => t.orderId)).size;
}

function setPath(s: GameState, r: Rider, target: { x: number; y: number }) {
  const v = effectiveVehicle(r);
  const res = findPath(getMap(), { x: r.x, y: r.y }, target, v);
  r.path = res.path;
  r.stepLeft = 0;
  r.stepCost = 0;
  r.status = r.path.length ? 'moving' : 'idle';
  if (r.path.length) {
    advanceStep(s, r);
    maybeAccident(s, r);
  }
}

function advanceStep(s: GameState, r: Rider) {
  const nxt = r.path[0];
  if (!nxt) return;
  const k = getMap().tiles[nxt.y][nxt.x];
  const c = tileCost(k, effectiveVehicle(r));
  r.stepCost = c / speedMult(s, r);
  r.stepLeft += r.stepCost;
  if (nxt.x !== r.x) r.facing = nxt.x > r.x ? 1 : -1;
}


function nearestSwap(s: GameState, r: Rider) {
  const map = getMap();
  let best = map.placeById.swap_laojie, bc = Infinity;
  for (const d of DISTRICTS) {
    const p = map.placeById[`swap_${d.id}`];
    const c = Math.abs(p.x - r.x) + Math.abs(p.y - r.y);
    if (c < bc) { bc = c; best = p; }
  }
  void s;
  return best;
}

function plan(s: GameState, r: Rider) {
  const map = getMap();
  r.act = null;
  // 换电
  if (electric(r.vehicle)) {
    const hasPicked = r.tasks.some((t) => t.kind === 'dropoff' && s.orders.find((o) => o.id === t.orderId)?.status === 'picked');
    if (r.battery < 10 || (r.battery < 22 && !hasPicked)) {
      const sw = nearestSwap(s, r);
      r.act = { kind: 'swap', target: sw.id };
      r.note = '去换电';
      if (r.x === sw.door.x && r.y === sw.door.y) arrive(s, r); else setPath(s, r, sw.door);
      return;
    }
  }
  const options: Array<{ kind: 'pickup' | 'dropoff'; orderId: string; target: string; score: number }> = [];
  for (const t of r.tasks) {
    const o = s.orders.find((x) => x.id === t.orderId);
    if (!o) continue;
    if (t.kind === 'pickup' && o.status === 'assigned') {
      const p = map.placeById[o.merchantId];
      const d = Math.abs(p.door.x - r.x) + Math.abs(p.door.y - r.y);
      const wait = Math.max(0, o.readyAt - s.clock);
      options.push({ kind: 'pickup', orderId: o.id, target: o.merchantId, score: d * 0.32 + wait * 0.6 });
    }
    if (t.kind === 'dropoff' && o.status === 'picked') {
      const p = map.placeById[o.buildingId];
      const d = Math.abs(p.door.x - r.x) + Math.abs(p.door.y - r.y);
      const left = o.deadline - s.clock;
      options.push({ kind: 'dropoff', orderId: o.id, target: o.buildingId, score: d * 0.32 - Math.max(0, 14 - left) * 0.5 - 1 });
    }
  }
  if (!options.length) {
    const st = map.placeById.station.door;
    if (r.x !== st.x || r.y !== st.y) { r.act = { kind: 'home', target: 'station' }; r.note = ''; setPath(s, r, st); }
    else { r.status = 'idle'; r.note = ''; }
    return;
  }
  options.sort((a, b) => a.score - b.score);
  const best = options[0];
  r.act = { kind: best.kind, orderId: best.orderId, target: best.target };
  r.note = best.kind === 'pickup' ? `去 ${MERCHANT[best.target].name}` : `送 ${BUILDING[best.target].name}`;
  const p = map.placeById[best.target].door;
  if (r.x === p.x && r.y === p.y) arrive(s, r); else setPath(s, r, p);
}

function arrive(s: GameState, r: Rider) {
  const a = r.act;
  r.path = [];
  if (!a) { r.status = 'idle'; return; }
  if (a.kind === 'home') { r.status = 'idle'; r.act = null; return; }
  if (a.kind === 'swap') {
    r.status = 'swap';
    r.busy = s.upgrades.includes('swapvip') ? 0.8 : 1.6;
    r.note = '换电中';
    return;
  }
  const o = s.orders.find((x) => x.id === a.orderId);
  if (!o) { plan(s, r); return; }
  if (a.kind === 'pickup') {
    const wait = Math.max(0, o.readyAt - s.clock);
    r.status = 'waiting';
    r.busy = Math.max(0.4, wait);
    r.note = wait > 6 ? '爆单了，在等' : wait > 2 ? '等出餐' : '取餐';
    if (wait > 3) tryEvent(s, 'shop', { riderId: r.id, orderId: o.id, merchantId: o.merchantId, district: MERCHANT[o.merchantId].district }, 0.22);
    return;
  }
  const bt = buildingTime(s, r, o);
  r.status = 'inside';
  r.busy = bt.t;
  r.note = bt.note || '送餐上楼';
}

function finishAction(s: GameState, r: Rider) {
  const a = r.act;
  if (!a) return;
  if (a.kind === 'swap') {
    r.battery = 100;
    if (!s.upgrades.includes('swapvip')) { s.money = round1(s.money - 3); s.stats.costs += 3; }
    r.note = '';
  } else if (a.kind === 'pickup') {
    const o = s.orders.find((x) => x.id === a.orderId);
    if (o && o.status === 'assigned') {
      o.status = 'picked';
      r.tasks = r.tasks.filter((t) => !(t.kind === 'pickup' && t.orderId === o.id));
    }
  } else if (a.kind === 'dropoff') {
    const o = s.orders.find((x) => x.id === a.orderId);
    if (o && o.status === 'picked') deliver(s, r, o);
  }
  r.act = null;
  r.status = 'idle';
}

function deliver(s: GameState, r: Rider, o: Order) {
  const b = BUILDING[o.buildingId];
  r.tasks = r.tasks.filter((t) => t.orderId !== o.id);
  o.status = 'done';
  const grace = r.box >= 4 ? 3 : 0;
  const lateBy = s.clock - o.deadline - grace;
  let fee = o.fee;
  if (lateBy > 0) {
    o.late = true;
    fee = half(fee * 0.5);
    s.rep = clamp(round1000(s.rep - (lateBy > 10 ? 0.025 : 0.012)), 3.5, 5);
    s.stats.late++;
    r.todayLate++;
    r.mood = clamp(r.mood - 1.5, 0, 100);
    addLog(s, `${r.name} 送达 ${b.name}，超时 ${Math.ceil(lateBy)} 分钟 · +¥${fee}`, 'bad');
  } else {
    s.rep = clamp(round1000(s.rep + (r.traits.includes('sweet') ? 0.0025 : 0.0015)), 3.5, 5);
    const tipP = (r.traits.includes('sweet') ? 0.22 : 0.1) + (s.weather === 'storm' ? 0.1 : 0) + (o.regularId ? 0.1 : 0);
    if (rand(s) < tipP) { o.tip = rint(s, 1, 5); }
    addLog(s, `${r.name} 准时送达 ${b.name} · +¥${fee}${o.tip ? ` 小费 ¥${o.tip}` : ''}`, 'good');
  }
  s.money = round1(s.money + fee + (o.tip ?? 0));
  s.stats.income += fee;
  s.stats.tips += o.tip ?? 0;
  s.stats.done++;
  s.totalDone++;
  r.delivered++;
  r.todayDelivered++;
  if (!r.isPlayer) r.todayPay += s.pieceRate;
  const heat = s.weather === 'heat' ? 1.4 : 1;
  const tough = r.traits.includes('tough') ? 0.65 : 1;
  r.stamina = clamp(r.stamina - (2.6 + (b.kind === 'qilou' ? b.floors * 0.7 : 0)) * heat * tough, 0, 100);
  r.familiarity[b.district] = Math.min(1, r.familiarity[b.district] + 0.035);
  const ctx: Ctx = { riderId: r.id, orderId: o.id, district: b.district, kind: b.kind, buildingId: b.id, merchantId: o.merchantId };
  // 常客小传
  if (o.regularId) {
    const reg = REGULAR[o.regularId];
    const stage = s.regularStage[reg.id] ?? 0;
    const card = reg.stages[stage];
    if (card && (!card.when?.minDay || s.day >= card.when.minDay) && s.eventsThisShift < 3) {
      s.regularStage[reg.id] = stage + 1;
      push(s, card, ctx, 'story', reg.id);
      s.eventsThisShift++;
      s.eventCooldown = 10;
      return;
    }
  }
  tryEvent(s, 'deliver', ctx, 0.17);
}

function maybeAccident(s: GameState, r: Rider) {
  if (effectiveVehicle(r) === 'walk') return;
  const wr: Record<Weather, number> = { sunny: 1, drizzle: 1.4, storm: 2.2, heat: 1.1, typhoon: 3 };
  let p = 0.00035 * (1 + (100 - r.safety) / 40) * wr[s.weather];
  if (r.helmetGear) p *= 0.5;
  if (r.traits.includes('hasty')) {
    p *= 1.5;
    if (rand(s) < 0.06) { r.safety = clamp(r.safety - 3, 0, 100); addLog(s, `${r.name} 抢了个黄灯，被你在群里点名了`, 'bad'); }
  }
  if (r.stamina < 15) p *= 1.6;
  if (rand(s) >= p) return;
  // 事故：人没大碍，但今天跑不了了
  s.accidents++;
  r.injured = 1;
  r.status = 'off';
  r.path = [];
  r.busy = 0;
  r.act = null;
  r.mood = clamp(r.mood - 12, 0, 100);
  s.money = round1(s.money - 120);
  s.stats.costs += 120;
  for (const t of r.tasks) {
    const o = s.orders.find((x) => x.id === t.orderId);
    if (o && o.status !== 'done') { o.status = 'open'; o.riderId = undefined; o.expires = s.clock + 12; }
  }
  r.tasks = [];
  addLog(s, `${r.name} 路上摔了一跤，去诊所了。手上的单重新派`, 'bad');
  queueSystem(s, 'sys_accident', `rider:${r.id}`, { riderId: r.id }, 'accident');
}

// ---------- 派单 ----------
export function canTake(s: GameState, r: Rider): boolean {
  return s.phase === 'shift' && r.status !== 'off' && onDuty(s, r) && load(r) < r.box;
}

/** 粗估：从骑手当前位置到送达要多少分钟、会不会超时 */
export function estimate(s: GameState, o: Order, r: Rider): { eta: number; late: boolean } {
  const map = getMap();
  const v = effectiveVehicle(r);
  const mp = map.placeById[o.merchantId].door, bp = map.placeById[o.buildingId].door;
  const toShop = findPath(map, { x: r.x, y: r.y }, mp, v).cost / speedMult(s, r);
  const ride = findPath(map, mp, bp, v).cost / speedMult(s, r);
  const prep = MERCHANT[o.merchantId].prep;
  const b = BUILDING[o.buildingId];
  const extra = load(r) * 5 + r.busy;
  const eta = Math.max(toShop + extra, prep) + ride + buildingBase(b.kind, b.floors) * (1 - r.familiarity[b.district] * 0.35);
  return { eta: Math.round(eta), late: s.clock + eta > o.deadline };
}

export function merchantQueue(s: GameState, mid: string): number {
  return s.orders.filter((o) => o.merchantId === mid && o.status === 'assigned').length;
}

/** 给这张单挑一个最顺路、尽量不超时的骑手 */
export function recommendRider(s: GameState, orderId: string): Rider | null {
  const o = s.orders.find((x) => x.id === orderId && x.status === 'open');
  if (!o) return null;
  let best: Rider | null = null, bs = Infinity;
  for (const r of s.riders) {
    if (!canTake(s, r)) continue;
    const e = estimate(s, o, r);
    const sc = e.eta + load(r) * 4 + (e.late ? 15 : 0);
    if (sc < bs) { bs = sc; best = r; }
  }
  return best;
}

export function assign(s: GameState, orderId: string, riderId: string): boolean {
  const o = s.orders.find((x) => x.id === orderId);
  const r = s.riders.find((x) => x.id === riderId);
  if (!o || !r || o.status !== 'open' || !canTake(s, r)) return false;
  o.status = 'assigned';
  o.riderId = r.id;
  const m = MERCHANT[o.merchantId];
  const q = merchantQueue(s, m.id);
  o.readyAt = s.clock + m.prep * (0.75 + rand(s) * 0.55) + q * 1.1;
  r.tasks.push({ kind: 'pickup', orderId: o.id }, { kind: 'dropoff', orderId: o.id });
  if (r.status === 'idle' || r.act?.kind === 'home') { r.path = []; r.stepLeft = 0; plan(s, r); }
  return true;
}

function autoDispatch(s: GameState) {
  const open = s.orders.filter((o) => o.status === 'open').sort((a, b) => a.created - b.created);
  for (const o of open) {
    let best: Rider | null = null, bs = Infinity;
    for (const r of s.riders) {
      if (!canTake(s, r)) continue;
      const e = estimate(s, o, r);
      const sc = e.eta + load(r) * 4 + (e.late ? 15 : 0);
      if (sc < bs) { bs = sc; best = r; }
    }
    const urgent = o.expires - s.clock < 5;
    const smart = s.upgrades.includes('dispatch');
    if (best && (urgent || (smart ? bs < 48 : bs < 36))) assign(s, o.id, best.id);
  }
}

// ---------- 主循环 ----------
export const STEP = 0.25;

export function tick(s: GameState, dt: number) {
  if (s.phase !== 'shift' || s.queue.length) return;
  let left = dt;
  while (left > 1e-9 && !s.queue.length && s.phase === 'shift') {
    const d = Math.min(STEP, left);
    left -= d;
    stepOnce(s, d);
  }
}

function stepOnce(s: GameState, dt: number) {
  s.clock += dt;
  if (s.eventCooldown > 0) s.eventCooldown -= dt;
  if (s.clock < LEN(s)) {
    // 每个班次开场很快来第一单，午晚都一样，别让人干等
    if (!s.orders.length && s.clock >= 1.2) spawnOrder(s);
    else if (rand(s) < orderRate(s) * dt) spawnOrder(s);
  }
  for (const o of s.orders) {
    if (o.status === 'open' && s.clock > o.expires) {
      o.status = 'expired';
      s.stats.expired++;
      s.rep = clamp(round1000(s.rep - 0.005), 3.5, 5);
      addLog(s, `一单 ${MERCHANT[o.merchantId].name} 没人接，被平台转走了`, 'bad');
    }
  }
  if (s.autoDispatch) autoDispatch(s);
  for (const r of s.riders) updateRider(s, r, dt);
  // 清理旧单
  if (s.orders.length > 80) s.orders = s.orders.filter((o) => o.status === 'open' || o.status === 'assigned' || o.status === 'picked' || s.clock - o.created < 30);
  if (shiftOver(s)) endShift(s);
}

function updateRider(s: GameState, r: Rider, dt: number) {
  if (r.status === 'off') return;
  if (r.busy > 0) {
    r.busy -= dt;
    if (r.busy <= 0) { r.busy = 0; finishAction(s, r); plan(s, r); }
    return;
  }
  if (r.path.length) {
    r.stepLeft -= dt;
    while (r.stepLeft <= 0 && r.path.length) {
      const n = r.path.shift()!;
      r.x = n.x; r.y = n.y;
      if (electric(effectiveVehicle(r))) {
        const drain = r.vehicle === 'ebike' ? 0.42 : r.vehicle === 'ebikeOwn' ? 0.33 : 0.27;
        r.battery = Math.max(0, r.battery - drain);
        if (r.battery <= 0) { r.note = '没电了，推着走'; }
      }
      r.stamina = clamp(r.stamina - (effectiveVehicle(r) === 'walk' ? 0.08 : 0.02), 0, 100);
      if (r.path.length) advanceStep(s, r);
    }
    if (!r.path.length) arrive(s, r);
    else if (rand(s) < 0.0009) tryEvent(s, 'road', { riderId: r.id, district: getMap().district[r.y][r.x] }, 1);
    return;
  }
  if (r.status === 'idle' && r.tasks.length) plan(s, r);
}

function endShift(s: GameState) {
  for (const o of s.orders) if (o.status === 'open') { o.status = 'expired'; }
  // 加班还没送完的：算超时送达
  for (const o of s.orders) if (o.status === 'assigned' || o.status === 'picked') {
    o.status = 'done'; o.late = true; s.stats.late++; s.stats.done++;
    const fee = half(o.fee * 0.5);
    s.money = round1(s.money + fee); s.stats.income += fee;
    s.rep = clamp(round1000(s.rep - 0.02), 3.5, 5);
  }
  for (const r of s.riders) { r.tasks = []; r.path = []; r.act = null; r.busy = 0; if (r.status !== 'off') r.status = 'idle'; }
  if (s.shift === 'lunch') {
    s.phase = 'break';
    addLog(s, '午高峰结束，歇口气', 'info');
  } else {
    endDay(s);
  }
}

/** 午休 → 晚高峰 */
export function startDinner(s: GameState) {
  for (const r of s.riders) r.stamina = clamp(r.stamina + 12, 0, 100);
  startShift(s, 'dinner');
}

// ---------- 收工 ----------
export function dailyCosts(s: GameState): { rent: number; kitchen: number } {
  const active = s.riders.filter((r) => r.todayDelivered > 0 || (!r.resting && r.injured === 0));
  const rent = active.filter((r) => r.vehicle === 'ebike').length * 12;
  const kitchen = s.upgrades.includes('kitchen') ? active.length * 4 : 0;
  return { rent, kitchen };
}

function endDay(s: GameState) {
  s.phase = 'night';
  s.orders = [];
  const wages = s.riders.reduce((a, r) => a + r.todayPay, 0);
  const { rent, kitchen } = dailyCosts(s);
  s.money = round1(s.money - wages - rent - kitchen);
  s.stats.wages = wages;
  s.stats.costs += rent + kitchen;
  const w = WEATHER[s.weather];
  for (const r of s.riders) {
    if (r.todayDelivered > 0) r.daysWorked++;
    let dm = (s.pieceRate - 5) * 4.5 + w.mood * (r.traits.includes('gentle') ? 0.5 : 1);
    if (r.todayDelivered > 22) dm -= (r.todayDelivered - 22) * 1.1;
    if (r.stamina < 15) dm -= 5;
    if (s.upgrades.includes('lounge')) dm += 4;
    if (s.upgrades.includes('kitchen')) dm += 5;
    if (r.resting) dm += 10;
    dm += (60 - r.mood) * 0.08;
    if (r.traits.includes('gentle')) dm += 1.5;
    if (r.isPlayer) dm = Math.max(dm, 0);
    r.mood = clamp(r.mood + dm, 0, 100);
    r.safety = clamp(r.safety + 1.5, 0, 100);
  }
  s.history.push({ day: s.day, income: round1(s.stats.income + s.stats.tips - s.stats.wages - s.stats.costs), done: s.stats.done, late: s.stats.late, rep: s.rep });
  if (s.rep < 4.0) s.lowRepDays++; else s.lowRepDays = 0;
  if (s.lowRepDays >= 3) { s.ending = 'offline'; queueSystem(s, 'sys_offline', 'kefu'); return; }
  // 周末交房租
  if (s.day % 7 === 0) {
    const wk = s.day / 7;
    const due = RENT[wk];
    s.money = round1(s.money - due);
    s.rentPaid.push(wk);
    if (s.money < 0) { s.ending = 'broke'; queueSystem(s, 'sys_broke', 'fangdong'); return; }
    queueSystem(s, wk === 3 ? 'sys_rent_last' : 'sys_rent', 'fangdong');
  }
  // 有人想走
  const sad = s.riders.filter((r) => !r.isPlayer && r.mood < 18).sort((a, b) => a.mood - b.mood)[0];
  if (sad) queueSystem(s, 'sys_quit', `rider:${sad.id}`, { riderId: sad.id }, 'quit');
  else {
    const team = s.riders.filter((r) => !r.isPlayer);
    const rr = team.length ? pickOne(s, team) : s.riders[0];
    tryEvent(s, 'night', { riderId: rr.id }, 0.6);
  }
  rollCandidates(s);
  if (s.day >= SEASON_DAYS) s.ending = computeEnding(s);
}

export function computeEnding(s: GameState): string {
  const team = s.riders.filter((r) => !r.isPlayer).length;
  if (s.money >= 2200 && s.rep >= 4.7 && s.districts.length === 5) return 'king';
  if (s.money >= 1800) return 'shop';
  if (s.accidents === 0 && s.totalDone >= 600) return 'safe';
  if (s.quitNotes.length === 0 && team >= 6 && s.money >= 300) return 'family';
  if (s.money >= 500) return 'steady';
  return 'home';
}
export const ENDING = Object.fromEntries(ENDINGS.map((e) => [e.id, e]));

function rollCandidates(s: GameState) {
  const have = new Set(s.riders.map((r) => r.defId));
  const pool = RIDERS.filter((r) => !have.has(r.id) && r.minDay <= s.day + 1 && !s.quitNotes.includes(r.name));
  const out: string[] = [];
  while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(rand(s) * pool.length), 1)[0].id);
  s.candidates = out;
}

export function rollWeather(s: GameState, day: number): Weather {
  if (day === 1) return 'sunny';
  if (day === 13) return 'typhoon';
  const r = rand(s);
  const wk = Math.ceil(day / 7);
  if (wk === 1) return r < 0.62 ? 'sunny' : r < 0.85 ? 'drizzle' : 'heat';
  if (wk === 2) return r < 0.4 ? 'sunny' : r < 0.65 ? 'drizzle' : r < 0.85 ? 'storm' : 'heat';
  return r < 0.45 ? 'sunny' : r < 0.65 ? 'drizzle' : r < 0.78 ? 'storm' : 'heat';
}

/** 第二天早上 */
export function nextDay(s: GameState) {
  if (s.ending) { s.phase = 'ending'; return; }
  s.day++;
  s.weather = rollWeather(s, s.day);
  const lounge = s.upgrades.includes('lounge');
  for (const r of s.riders) {
    const rested = r.resting;
    if (r.injured > 0) r.injured--;
    r.resting = r.restNext;
    r.restNext = false;
    r.stamina = clamp(r.stamina + (rested ? 100 : 55 + (lounge ? 20 : 0)), 0, 100);
    r.battery = 100;
    r.todayDelivered = 0; r.todayLate = 0; r.todayPay = 0;
  }
  s.stats = emptyStats(s.rep);
  s.log = [];
  s.clock = 0;
  s.shift = 'lunch';
  s.phase = 'morning';
  if (s.day === 13) queueSystem(s, 'sys_typhoon', 'kefu');
  else tryEvent(s, 'morning', { riderId: pickOne(s, s.riders.filter((r) => !r.isPlayer).concat(s.riders[0])).id }, s.day <= 2 ? 0.9 : 0.65);
}

// ---------- 经营 ----------
export function hire(s: GameState, defId: string): string | null {
  const d = RIDER_DEF[defId];
  if (!d || !s.candidates.includes(defId)) return '这个人已经不在了';
  if (s.riders.length >= MAX_RIDERS) return `站里最多 ${MAX_RIDERS} 个人`;
  if (s.money < d.signFee) return '钱不够付入职费';
  s.money = round1(s.money - d.signFee);
  const r = makeRider(s, d.id, d.id, d.name, d.traits, d.helmet, false, d.id);
  r.mood = 72;
  s.riders.push(r);
  s.candidates = s.candidates.filter((x) => x !== defId);
  return null;
}

export function fire(s: GameState, riderId: string): string | null {
  const r = s.riders.find((x) => x.id === riderId);
  if (!r || r.isPlayer) return '不能辞退自己';
  s.riders = s.riders.filter((x) => x.id !== riderId);
  for (const x of s.riders) x.mood = clamp(x.mood - 4, 0, 100);
  return null;
}

export function buyGear(s: GameState, riderId: string, gearId: string): string | null {
  const r = s.riders.find((x) => x.id === riderId);
  const g = GEAR.find((x) => x.id === gearId);
  if (!r || !g) return '没有这件装备';
  if (gearOwned(r, gearId)) return '已经有了';
  if (s.money < g.price) return '钱不够';
  s.money = round1(s.money - g.price);
  if (g.slot === 'vehicle' && g.vehicle) { r.vehicle = g.vehicle; r.battery = 100; }
  if (g.slot === 'box' && g.box) r.box = Math.max(r.box, g.box);
  if (g.slot === 'rain') r.rain = true;
  if (g.slot === 'helmet') { r.helmetGear = true; r.safety = clamp(r.safety + 20, 0, 100); }
  return null;
}

export function gearOwned(r: Rider, gearId: string): boolean {
  switch (gearId) {
    case 'bike': return r.vehicle === 'bike';
    case 'ebike': return r.vehicle === 'ebike';
    case 'ebikeOwn': return r.vehicle === 'ebikeOwn' || r.vehicle === 'ebikePro';
    case 'ebikePro': return r.vehicle === 'ebikePro';
    case 'box4': return r.box >= 4;
    case 'box5': return r.box >= 5;
    case 'rain': return r.rain;
    case 'helmet': return r.helmetGear;
  }
  return false;
}

export function buyUpgrade(s: GameState, id: string): string | null {
  const u = UPGRADES.find((x) => x.id === id);
  if (!u) return '没有这个';
  if (s.upgrades.includes(id)) return '已经装好了';
  if (s.day < u.minDay) return `第 ${u.minDay} 天才能买`;
  if (s.money < u.price) return '钱不够';
  s.money = round1(s.money - u.price);
  s.upgrades.push(id);
  if (id === 'sign') s.rep = clamp(s.rep + 0.05, 3.5, 5);
  if (id === 'dispatch') s.autoDispatch = true;
  return null;
}

export function openDistrict(s: GameState, id: DistrictId): string | null {
  const d = DISTRICT[id];
  if (s.districts.includes(id)) return '已经开通了';
  if (s.day < d.openDay) return `第 ${d.openDay} 天才能开通`;
  if (s.money < d.openCost) return '钱不够';
  s.money = round1(s.money - d.openCost);
  s.districts.push(id);
  return null;
}

export function setPieceRate(s: GameState, v: number) {
  s.pieceRate = clamp(half(v), 4, 7.5);
}

export function toggleRest(s: GameState, riderId: string) {
  const r = s.riders.find((x) => x.id === riderId);
  if (r) r.restNext = !r.restNext;
}

// ---------- 存档 ----------
export const SAVE_KEY = 'waimaiyuan.save.v1';
export function serialize(s: GameState): string { return JSON.stringify(s); }
export function deserialize(json: string): GameState | null {
  try {
    const s = JSON.parse(json) as GameState;
    if (!s || !Array.isArray(s.riders)) return null;
    if (s.version !== 1 && s.version !== VERSION) return null;
    s.queue ??= [];
    s.flags ??= [];
    s.seenEvents ??= [];
    s.log ??= [];
    s.history ??= [];
    s.candidates ??= [];
    s.rentPaid ??= [];
    s.quitNotes ??= [];
    s.affinity ??= {};
    s.regularStage ??= {};
    s.upgrades ??= [];
    s.districts ??= ['laojie'];
    if (s.version === 1) s.version = VERSION;
    return s;
  } catch { return null; }
}
