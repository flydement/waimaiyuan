// 赛季模拟：node 侧用 vite-node 跑。 npx vite-node scripts/sim.ts -- [runs] [policy]
import {
  assign, buyGear, buyUpgrade, canTake, estimate, hire, newGame, nextDay, openDistrict, optionAvailable, rand, resolveEvent, startDinner, startShift, tick,
  RIDER_DEF,
} from '../src/engine/game';
import { DISTRICTS, RENT } from '../src/engine/data';
import type { GameState } from '../src/engine/types';

type Policy = 'grow' | 'careful' | 'idle';

function dispatch(s: GameState) {
  for (const o of s.orders.filter((x) => x.status === 'open')) {
    let best = null as null | { id: string; sc: number };
    for (const r of s.riders) {
      if (!canTake(s, r)) continue;
      const e = estimate(s, o, r);
      const sc = e.eta + (e.late ? 12 : 0);
      if (!best || sc < best.sc) best = { id: r.id, sc };
    }
    if (best) assign(s, o.id, best.id);
  }
}

function resolveAll(s: GameState) {
  while (s.queue.length) {
    const p = s.queue[0];
    const ok = p.card.options.map((o, i) => [o, i] as const).filter(([o]) => optionAvailable(s, p, o));
    const pick = p.kind === 'quit' ? (s.money > 200 ? 0 : 1) : ok[Math.floor(rand(s) * ok.length)][1];
    resolveEvent(s, optionAvailable(s, p, p.card.options[pick]) ? pick : ok[0][1]);
  }
}

function runShift(s: GameState, policy: Policy) {
  let guard = 0;
  while (s.phase === 'shift' && guard++ < 4000) {
    resolveAll(s);
    if (policy !== 'idle' || guard % 4 === 0) dispatch(s);
    tick(s, 0.5);
  }
  resolveAll(s);
}

function manage(s: GameState, policy: Policy) {
  if (policy === 'idle') return;
  const nextRent = RENT[Math.ceil(s.day / 7)] ?? 0;
  const daysToRent = 7 - ((s.day - 1) % 7) - 1;
  const reserve = daysToRent <= 2 ? nextRent : policy === 'careful' ? 250 : 120;
  const spare = () => s.money - reserve;
  // 招人：按昨天的单量
  const lost = s.stats.expired + s.stats.late;
  const want = Math.min(8, Math.ceil(s.stats.orders / 21) + (lost / Math.max(1, s.stats.orders) > 0.08 ? 1 : 0));
  // 开片区：人手够了再扩
  for (const d of DISTRICTS) {
    if (!s.districts.includes(d.id) && s.day >= d.openDay && spare() > d.openCost + 150 && s.riders.length >= want && lost / Math.max(1, s.stats.orders) < 0.06) {
      openDistrict(s, d.id);
      break;
    }
  }
  while (s.riders.length < Math.max(want, s.districts.length * 1.5) && s.candidates.length) {
    const c = s.candidates.map((id) => RIDER_DEF[id]).sort((a, b) => a.signFee - b.signFee)[0];
    if (spare() < c.signFee + 60) break;
    if (hire(s, c.id)) break;
  }
  void lost;
  if (s.day >= 2 && spare() > 450) buyUpgrade(s, 'dispatch');
  for (const r of s.riders) {
    if (!r.helmetGear && spare() > 120) buyGear(s, r.id, 'helmet');
    if (!r.rain && spare() > 120) buyGear(s, r.id, 'rain');
    if (r.box < 4 && spare() > 300) buyGear(s, r.id, 'box4');
  }
  if (spare() > 500) buyUpgrade(s, 'lounge');
  if (spare() > 400) buyUpgrade(s, 'swapvip');
  if (policy === 'grow' && spare() > 900) buyUpgrade(s, 'sign');
  for (const r of s.riders) if (r.vehicle === 'ebike' && spare() > 1400) buyGear(s, r.id, 'ebikeOwn');
}

export function season(seed: number, policy: Policy) {
  const s = newGame(seed, '测试', 'a');
  const days: string[] = [];
  while (s.phase !== 'ending' && s.day <= 21) {
    resolveAll(s);
    startShift(s, 'lunch');
    runShift(s, policy);
    if (s.phase === 'break') { startDinner(s); runShift(s, policy); }
    resolveAll(s);
    const h = s.history[s.history.length - 1];
    const fee = s.stats.done ? (s.stats.income / s.stats.done).toFixed(1) : '-';
    days.push(`d${s.day} ${s.weather} 净${h ? Math.round(h.income) : '?'} 均价${fee} 工资${s.stats.wages} ¥${Math.round(s.money)} ★${s.rep.toFixed(2)} 单${s.stats.done}/${s.stats.orders} 超${s.stats.late} 失${s.stats.expired} 人${s.riders.length} 区${s.districts.length}`);
    manage(s, policy);
    nextDay(s);
  }
  return { s, days };
}

if (!process.env.VITEST) main();
function main() {
const args = process.argv.slice(2).filter((a) => a !== '--');
const runs = Number(args[0] ?? 6);
const policy = (args[1] ?? 'grow') as Policy;
const endings: Record<string, number> = {};
for (let i = 0; i < runs; i++) {
  const { s, days } = season(1000 + i * 7919, policy);
  endings[s.ending ?? '?'] = (endings[s.ending ?? '?'] ?? 0) + 1;
  if (i === 0 || args.includes('v')) console.log(days.join('\n'));
  console.log(`seed ${i}: ending=${s.ending} day=${s.day} money=${Math.round(s.money)} rep=${s.rep.toFixed(2)} done=${s.totalDone} acc=${s.accidents} quit=${s.quitNotes.length}`);
}
console.log(endings);
}
