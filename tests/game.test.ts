import { describe, expect, it } from 'vitest';
import { buildMap, findPath } from '../src/engine/map';
import { EVENTS } from '../src/engine/content/events';
import { STORIES } from '../src/engine/content/stories';
import { SYSTEM } from '../src/engine/content/system';
import { NPCS } from '../src/engine/characters';
import { REGULARS, REGULAR } from '../src/engine/regulars';
import { BUILDING, MERCHANTS, BUILDINGS } from '../src/engine/data';
import { assign, deserialize, newGame, nextDay, recommendRider, resolveEvent, serialize, startDinner, startShift, tick } from '../src/engine/game';
import { season } from '../scripts/sim';

describe('地图', () => {
  const m = buildMap();
  it('每个商家、楼栋、换电柜都能从站点骑到', () => {
    const st = m.placeById.station.door;
    for (const p of m.places) expect(findPath(m, st, p.door, 'ebike').cost, p.id).toBeLessThan(Infinity);
  });
  it('20 家商家、25 栋楼都上了地图', () => {
    expect(MERCHANTS.every((x) => m.placeById[x.id])).toBe(true);
    expect(BUILDINGS.every((x) => m.placeById[x.id])).toBe(true);
    expect(BUILDINGS).toHaveLength(25);
  });
});

describe('内容', () => {
  const all = [...EVENTS, ...Object.values(STORIES).flat(), ...Object.values(SYSTEM)];
  const speakers = new Set(['customer', 'merchant', 'rider', ...Object.keys(NPCS), ...REGULARS.map((r) => r.id)]);
  it('id 唯一、选项 1-3 个、说话人存在', () => {
    const ids = new Set<string>();
    for (const c of all) {
      expect(ids.has(c.id), c.id).toBe(false); ids.add(c.id);
      expect(c.options.length, c.id).toBeGreaterThanOrEqual(1);
      expect(c.options.length, c.id).toBeLessThanOrEqual(3);
      expect(speakers.has(c.speaker), c.id).toBe(true);
    }
  });
  it('只用允许的占位符', () => {
    for (const c of all) for (const t of [c.text, ...c.options.map((o) => o.result)]) {
      for (const m of t.matchAll(/\{(\w+)\}/g)) expect(['rider', 'merchant', 'building', 'player', 'dish'], c.id).toContain(m[1]);
    }
  });
  it('数值在范围内，违章选项不给钱', () => {
    for (const c of all) for (const o of c.options) {
      const e = o.effects ?? {};
      expect(Math.abs(e.money ?? 0), c.id).toBeLessThanOrEqual(80);
      expect(Math.abs(e.rep ?? 0), c.id).toBeLessThanOrEqual(0.05);
      if ((e.safety ?? 0) < -5) expect(e.money ?? 0, c.id).toBeLessThanOrEqual(0);
    }
  });
  it('每位常客 3 段小传，楼栋存在', () => {
    for (const r of REGULARS) { expect(r.stages, r.id).toHaveLength(3); expect(BUILDING[r.building], r.id).toBeTruthy(); }
    expect(REGULAR.r_kid.stages[2].when?.minDay).toBeGreaterThan(REGULAR.r_kid.stages[0].when!.minDay!);
  });
  it('事件够多', () => { expect(EVENTS.length).toBeGreaterThanOrEqual(50); });
});

describe('一单的流程', () => {
  it('派单 → 取餐 → 送达 → 入账', () => {
    const s = newGame(42, '测', 'a');
    while (s.queue.length) resolveEvent(s, 0);
    startShift(s, 'lunch');
    let guard = 0;
    while (!s.orders.some((o) => o.status === 'open') && guard++ < 4000) tick(s, 0.25);
    const o = s.orders.find((x) => x.status === 'open')!;
    const money = s.money;
    expect(assign(s, o.id, 'me')).toBe(true);
    for (let i = 0; i < 4000 && o.status !== 'done'; i++) { while (s.queue.length) resolveEvent(s, 0); tick(s, 0.25); }
    expect(o.status).toBe('done');
    expect(s.money).toBeGreaterThan(money - 1);
  });
  it('箱子满了不能再派', () => {
    const s = newGame(5, '测', 'a');
    s.queue = [];
    startShift(s, 'lunch');
    for (let i = 0; i < 4; i++) s.orders.push({ id: `x${i}`, merchantId: 'm_tangshui', buildingId: 'lj_enning', dish: 'a', fee: 8, created: 0, expires: 99, deadline: 99, readyAt: 0, status: 'open', room: '101' });
    expect([0, 1, 2, 3].map((i) => assign(s, `x${i}`, 'me'))).toEqual([true, true, true, false]);
  });
  it('晚高峰开场也会很快来第一单', () => {
    const s = newGame(11, '测', 'a');
    s.queue = [];
    startShift(s, 'lunch');
    s.phase = 'break';
    startDinner(s);
    let guard = 0;
    while (!s.orders.some((o) => o.status === 'open') && guard++ < 80) tick(s, 0.25);
    expect(s.orders.some((o) => o.status === 'open')).toBe(true);
  });
  it('能给出推荐骑手', () => {
    const s = newGame(8, '测', 'a');
    s.queue = [];
    startShift(s, 'lunch');
    s.orders.push({ id: 'r1', merchantId: 'm_tangshui', buildingId: 'lj_enning', dish: 'a', fee: 8, created: 0, expires: 99, deadline: 99, readyAt: 0, status: 'open', room: '101' });
    expect(recommendRider(s, 'r1')?.id).toBeTruthy();
  });
});

describe('存档与赛季', () => {
  it('存档来回不丢东西', () => {
    const s = newGame(9, '阿远', 'b');
    s.money = 1234;
    nextDay(s);
    const t = deserialize(serialize(s))!;
    expect(t.money).toBe(1234);
    expect(t.day).toBe(2);
    expect(deserialize('{bad')).toBeNull();
    const old = JSON.parse(serialize(s));
    old.version = 1;
    expect(deserialize(JSON.stringify(old))?.version).toBe(2);
  });
  it('机器人能跑完整个赛季，得到结局', () => {
    for (const seed of [1, 2, 3]) {
      const { s } = season(seed * 101, 'careful');
      expect(s.ending, `seed ${seed}`).toBeTruthy();
      expect(s.money).not.toBeNaN();
      for (const r of s.riders) { expect(r.stamina).toBeGreaterThanOrEqual(0); expect(r.battery).toBeGreaterThanOrEqual(0); }
    }
  });
});
