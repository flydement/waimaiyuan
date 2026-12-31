import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { GameState, PendingEvent, Rider } from '../engine/types';
import { BUILDING, DISTRICT, DISTRICTS, MERCHANT, RENT, SEASON_DAYS, SHIFT, WEATHER, WEEKDAYS } from '../engine/data';
import { SAVE_KEY, assign, resolveEvent, canTake, clockText, merchantQueue, nextDay, serialize, startDinner, startShift, tick } from '../engine/game';
import { getMap, TILE } from '../engine/map';
import { CityRenderer, VIEW_H, VIEW_W, districtLabelPos, timeOfDay } from '../render/pixel';
import { Dialog } from './Dialog';
import { OrderList, RiderList } from './Panels';
import { Break, Ending, Morning } from './Screens';
import { Night } from './Night';
import { isMuted, setMuted, sfx } from './audio';

const MS_PER_MIN = 600; // 1x：现实 0.6 秒 = 游戏 1 分钟

export function Game({ initial, onExit }: { initial: GameState; onExit: () => void }) {
  const sRef = useRef(initial);
  const s = sRef.current;
  const [, setVer] = useState(0);
  const bump = useCallback(() => setVer((v) => v + 1), []);
  const [speed, setSpeed] = useState(1);
  const [paused, setPaused] = useState(false);
  const [selOrder, setSelOrder] = useState<string | null>(null);
  const [selRider, setSelRider] = useState<string | null>(null);
  const [hover, setHover] = useState<{ id: string; x: number; y: number } | null>(null);
  const [toastMsg, setToast] = useState<string | null>(null);
  const [muted, setMute] = useState(isMuted());
  const [held, setHeld] = useState<PendingEvent | null>(null);
  const cur = held ?? s.queue[0] ?? null;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const rendRef = useRef<CityRenderer | null>(null);
  const [scale, setScale] = useState(2);
  const ui = useRef({ selOrder, selRider, hover: hover?.id ?? null, speed, paused, held: false });
  ui.current = { selOrder, selRider, hover: hover?.id ?? null, speed, paused, held: !!held };

  const toast = useCallback((t: string) => { setToast(t); window.setTimeout(() => setToast((x) => (x === t ? null : x)), 1800); }, []);
  const save = useCallback(() => { try { localStorage.setItem(SAVE_KEY, serialize(sRef.current)); } catch { /* 存不下就算了 */ } }, []);

  // 缩放：整数倍优先
  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const fit = () => {
      const r = el.getBoundingClientRect();
      const k = Math.min((r.width - 24) / VIEW_W, (r.height - 64) / VIEW_H);
      setScale(k >= 2 ? Math.floor(k) : k >= 1 ? Math.max(1, Math.floor(k * 2) / 2) : k);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  if (import.meta.env.DEV) (window as unknown as { __wmy: unknown }).__wmy = { sRef, bump, tick, startDinner, nextDay, resolveEvent };
  // 主循环
  useEffect(() => {
    const cv = canvasRef.current!;
    rendRef.current = new CityRenderer(cv);
    let last = performance.now();
    let lastUi = 0;
    let raf = 0;
    let prev = { done: 0, late: 0, orders: 0, q: 0, phase: sRef.current.phase };
    const loop = (now: number) => {
      const st = sRef.current;
      const dt = Math.min(100, now - last);
      last = now;
      if (st.phase === 'shift' && !ui.current.paused && !ui.current.held && !st.queue.length) tick(st, (dt / MS_PER_MIN) * ui.current.speed);
      rendRef.current!.draw(st, ui.current, now);
      // 音效 + 低频刷新界面
      if (st.stats.orders > prev.orders) sfx('order');
      if (st.stats.late > prev.late) sfx('late');
      else if (st.stats.done > prev.done) sfx('coin');
      const phaseChanged = st.phase !== prev.phase;
      if (phaseChanged && st.phase === 'night') { save(); }
      if (now - lastUi > 120 || phaseChanged || st.queue.length !== prev.q) { lastUi = now; setVer((v) => v + 1); }
      prev = { done: st.stats.done, late: st.stats.late, orders: st.stats.orders, q: st.queue.length, phase: st.phase };
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [save]);

  // 选中的单失效了就取消
  useEffect(() => {
    if (selOrder && !s.orders.some((o) => o.id === selOrder && o.status === 'open')) setSelOrder(null);
  });

  const tryAssign = useCallback((r: Rider) => {
    const st = sRef.current;
    if (!selOrder) { setSelRider((x) => (x === r.id ? null : r.id)); return; }
    if (!canTake(st, r)) { toast(r.status === 'off' ? `${r.name} 今天不在岗` : `${r.name} 的箱子满了`); return; }
    if (assign(st, selOrder, r.id)) { sfx('click'); setSelOrder(null); setSelRider(r.id); bump(); }
  }, [selOrder, toast, bump]);

  // 键盘
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (e.code === 'Space') { e.preventDefault(); setPaused((p) => !p); }
      if (e.key === '1' || e.key === '2' || e.key === '3') setSpeed(Number(e.key));
      if (e.key === 'Escape') { setSelOrder(null); setSelRider(null); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const toTile = (e: React.MouseEvent) => {
    const r = canvasRef.current!.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * VIEW_W, py = ((e.clientY - r.top) / r.height) * VIEW_H;
    return { px, py, tx: Math.floor(px / TILE), ty: Math.floor(py / TILE), sx: e.clientX - r.left, sy: e.clientY - r.top };
  };
  const placeAt = (tx: number, ty: number) => {
    const m = getMap();
    const own = m.lotOwner[ty]?.[tx];
    if (own) return own;
    const door = m.places.find((p) => p.door.x === tx && p.door.y === ty && p.type !== 'swap');
    return door?.id ?? m.places.find((p) => p.type === 'swap' && p.x === tx && p.y === ty)?.id ?? null;
  };
  const onMapClick = (e: React.MouseEvent) => {
    const { px, py, tx, ty } = toTile(e);
    // 先找骑手
    let best: Rider | null = null, bd = 12;
    for (const r of s.riders) {
      if (r.status === 'off') continue;
      const d = Math.hypot(r.x * TILE + 8 - px, r.y * TILE + 8 - py);
      if (d < bd) { bd = d; best = r; }
    }
    if (best) { tryAssign(best); return; }
    const id = placeAt(tx, ty);
    if (id && MERCHANT[id]) {
      const o = s.orders.filter((x) => x.status === 'open' && x.merchantId === id).sort((a, b) => a.expires - b.expires)[0];
      if (o) { setSelOrder(o.id); sfx('click'); return; }
    }
    setSelOrder(null); setSelRider(null);
  };
  const onMapMove = (e: React.MouseEvent) => {
    const { tx, ty, sx, sy } = toTile(e);
    const id = placeAt(tx, ty);
    setHover(id ? { id, x: sx, y: sy } : null);
  };

  const begin = () => { sfx('day'); startShift(s, 'lunch'); setPaused(false); bump(); };
  const dinner = () => { sfx('day'); startDinner(s); bump(); };
  const sleep = () => { nextDay(s); save(); bump(); };
  const again = () => { localStorage.removeItem(SAVE_KEY); onExit(); };

  const tod = timeOfDay(s);
  const w = WEATHER[s.weather];
  const len = SHIFT[s.shift].len;
  const wk = Math.ceil(s.day / 7);
  const openN = s.orders.filter((o) => o.status === 'open').length;
  const pendingPay = s.riders.reduce((a, r) => a + r.todayPay, 0);
  const tutorial = s.day === 1 && s.phase === 'shift' && s.stats.done + s.orders.filter((o) => o.status !== 'open').length < 3;

  return (
    <div className="game">
      <div className="hud">
        <span className="chip">第 <b>{s.day}</b>/{SEASON_DAYS} 天 · {WEEKDAYS[(s.day - 1) % 7]}</span>
        <span className="chip">{s.phase === 'shift' ? `${SHIFT[s.shift].name} ${clockText(s)}` : s.phase === 'break' ? '午休' : s.phase === 'night' ? '收工' : '早上'}</span>
        {s.phase === 'shift' && <span className="bar" title="班次进度"><i style={{ width: `${Math.min(100, (s.clock / len) * 100)}%` }} /></span>}
        <span className="chip">{w.icon} {w.name} · {tod.label}</span>
        <span className="chip">¥ <b>{Math.round(s.money)}</b>{pendingPay > 0 && <span style={{ fontSize: 12, opacity: 0.7 }}>（待发提成 ¥{pendingPay}）</span>}</span>
        <span className="chip">★ <b>{s.rep.toFixed(2)}</b></span>
        <span className="rent">第 {wk} 周房租 ¥{RENT[wk]} · 第 {wk * 7} 天晚上交</span>
        <span className="grow" />
        <span className="speed">
          <button className={`px-btn ${paused ? 'on' : 'ghost'}`} onClick={() => setPaused((p) => !p)} aria-pressed={paused} title="空格">{paused ? '▶ 继续' : '❚❚ 暂停'}</button>
          {[1, 2, 3].map((k) => <button key={k} className={`px-btn ${speed === k ? '' : 'ghost'}`} onClick={() => setSpeed(k)} aria-pressed={speed === k}>{k}x</button>)}
          <button className="px-btn ghost" onClick={() => { setMuted(!muted); setMute(!muted); }} aria-label={muted ? '打开声音' : '关闭声音'}>{muted ? '🔇' : '🔊'}</button>
        </span>
      </div>
      <div className="main">
        <div className="stage">
          <div className="mapwrap" ref={wrapRef}>
            <div className="mapbox" style={{ width: VIEW_W * scale, height: VIEW_H * scale }}>
              <canvas ref={canvasRef} style={{ width: VIEW_W * scale, height: VIEW_H * scale }} onClick={onMapClick} onMouseMove={onMapMove} onMouseLeave={() => setHover(null)} aria-label="临江市地图" />
              {DISTRICTS.map((d) => {
                const p = districtLabelPos(d.id);
                const open = s.districts.includes(d.id);
                return <span key={d.id} className={`maplabel ${open ? '' : 'locked'}`} style={{ left: p.x * TILE * scale, top: p.y < 1 ? -16 : VIEW_H * scale + 16 }}>{d.name}{open ? '' : ' · 未开通'}</span>;
              })}
              {hover && <HoverTip s={s} id={hover.id} x={hover.x} y={hover.y} />}
              {tutorial && <div className="toast hand" style={{ top: 'auto', bottom: 10 }}>① 点右边一张订单（或地图上的气泡）　② 再点一个骑手，就派出去了</div>}
              {paused && s.phase === 'shift' && <div className="toast px-box" style={{ top: 10 }}>❚❚ 暂停中（空格继续）</div>}
            </div>
          </div>
          <div className="ticker" aria-live="polite">
            {s.log.slice(-6).reverse().map((l, i) => <div key={`${l.t}-${i}`} className={l.tone}><span className="t">{clockAt(s, l.t)}</span>{l.text}</div>)}
          </div>
        </div>
        <div className="side">
          <h3>订单 {openN > 0 && <span className="tag">{openN}</span>}
            {s.upgrades.includes('dispatch') && <button className={`px-btn ${s.autoDispatch ? 'on' : 'ghost'}`} onClick={() => { s.autoDispatch = !s.autoDispatch; bump(); }}>自动派单 {s.autoDispatch ? '开' : '关'}</button>}
            <span className="hint">{selOrder ? '再点一个骑手派单' : '先点订单'}</span>
          </h3>
          <div className="list"><OrderList s={s} sel={selOrder} onSel={setSelOrder} /></div>
          <h3>骑手 <span className="hint">{s.riders.filter((r) => r.status !== 'off').length} 人在岗</span></h3>
          <div className="list"><RiderList s={s} selOrder={selOrder} selRider={selRider} onRider={tryAssign} /></div>
        </div>
      </div>

      {s.phase === 'night' && !cur && <Night s={s} bump={bump} onSleep={sleep} toast={toast} />}
      {s.phase === 'morning' && !cur && <Morning s={s} onStart={begin} />}
      {s.phase === 'break' && !cur && <Break s={s} onStart={dinner} />}
      {s.phase === 'ending' && !cur && <Ending s={s} onAgain={again} />}
      {cur && <Dialog key={cur.card.id + s.seenEvents.length} s={s} p={cur} onHold={setHeld} onDone={() => { setHeld(null); bump(); }} />}
      {toastMsg && <div className="toast hand">{toastMsg}</div>}
    </div>
  );
}

function clockAt(s: GameState, t: number) {
  const m = SHIFT[s.shift].start + Math.floor(t);
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

function HoverTip({ s, id, x, y }: { s: GameState; id: string; x: number; y: number }) {
  const p = getMap().placeById[id];
  if (!p) return null;
  let line = '';
  if (p.type === 'merchant') {
    const q = merchantQueue(s, id);
    const n = s.orders.filter((o) => o.status === 'open' && o.merchantId === id).length;
    line = `出餐约 ${MERCHANT[id].prep} 分 · ${q >= 3 ? '爆单' : q ? '在做 ' + q + ' 单' : '空闲'}${n ? ` · ${n} 单待派` : ''}`;
  } else if (p.type === 'building') {
    const b = BUILDING[id];
    line = `${b.floors} 层 · ${({ qilou: '没电梯，要爬楼', office: '前台 + 电梯', residence: '门禁 + 电梯', village: '巷子窄，门牌乱', campus: '只能步行' } as const)[b.kind]}`;
  } else if (p.type === 'swap') line = '换电柜：30 秒换满';
  else line = '你的配送站';
  return <div className="tooltip hand" style={{ left: x, top: y }}><b>{p.name}</b> <span style={{ fontSize: 12, color: '#7a6a58' }}>{DISTRICT[p.district].short}</span><div style={{ fontFamily: 'var(--ui)', fontSize: 12 }}>{line}</div></div>;
}
