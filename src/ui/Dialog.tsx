import { useEffect, useState } from 'react';
import type { Effects, Emotion, GameState, PendingEvent } from '../engine/types';
import { cardText, optionAvailable, resolveEvent, speakerInfo } from '../engine/game';
import { BUILDING, MERCHANT } from '../engine/data';
import { Portrait } from '../render/Portrait';
import { sfx } from './audio';

const CAT = { comedy: '喜剧', trouble: '麻烦', choice: '选择', warm: '温情' } as const;
const GEAR_NAME: Record<string, string> = { rain: '雨衣雨鞋', helmet: '3C 头盔', box4: '保温箱', box5: '大容量箱' };
const TRAIT_NAME: Record<string, string> = { veteran: '老江湖', sweet: '嘴甜', hasty: '急性子', honest: '老实', tough: '体力好', lost: '路痴', student: '学生', local: '本地通', gentle: '好脾气' };

export function useTypewriter(text: string, speed = 18): [string, boolean, () => void] {
  const [n, setN] = useState(0);
  useEffect(() => { setN(0); }, [text]);
  useEffect(() => {
    if (n >= text.length) return;
    const id = setTimeout(() => setN((v) => Math.min(text.length, v + 3)), speed);
    return () => clearTimeout(id);
  }, [n, text, speed]);
  return [text.slice(0, n), n >= text.length, () => setN(text.length)];
}

export function fxChips(e?: Effects): Array<{ t: string; neg: boolean }> {
  if (!e) return [];
  const out: Array<{ t: string; neg: boolean }> = [];
  const sign = (v: number) => (v > 0 ? `+${v}` : `${v}`);
  if (e.money) out.push({ t: `¥${sign(e.money)}`, neg: e.money < 0 });
  if (e.rep) out.push({ t: `口碑 ${e.rep > 0 ? '+' : ''}${e.rep.toFixed(3).replace(/0+$/, '')}`, neg: e.rep < 0 });
  if (e.mood) out.push({ t: `心情 ${sign(e.mood)}`, neg: e.mood < 0 });
  if (e.teamMood) out.push({ t: `全队心情 ${sign(e.teamMood)}`, neg: e.teamMood < 0 });
  if (e.stamina) out.push({ t: `体力 ${sign(e.stamina)}`, neg: e.stamina < 0 });
  if (e.safety) out.push({ t: `安全 ${sign(e.safety)}`, neg: e.safety < 0 });
  if (e.delay && e.delay > 0) out.push({ t: `耽误 ${e.delay} 分钟`, neg: true });
  if (e.delay && e.delay < 0) out.push({ t: `快了 ${-e.delay} 分钟`, neg: false });
  if (e.affinity) out.push({ t: `好感 +${e.affinity}`, neg: false });
  if (e.rate) out.push({ t: `每单提成 +¥${e.rate}`, neg: true });
  return out;
}

export function Dialog({ s, p, onHold, onDone }: { s: GameState; p: PendingEvent; onHold: (p: PendingEvent) => void; onDone: () => void }) {
  const [res, setRes] = useState<null | { text: string; emotion?: Emotion; fx: ReturnType<typeof fxChips> }>(null);
  const text = p ? cardText(p) : '';
  const [shown, done, skip] = useTypewriter(text);
  useEffect(() => { if (p) sfx('pop'); }, [p]);
  if (!p) return null;
  const card = p?.card;
  const who = p ? speakerInfo(s, p.speakerId) : null;
  const order = p?.orderId ? s.orders.find((o) => o.id === p.orderId) : undefined;
  const where = order ? `${MERCHANT[order.merchantId].name} → ${BUILDING[order.buildingId].name}` : '';
  const choose = (i: number) => {
    const o = card!.options[i];
    sfx('click');
    onHold(p!);
    const r = resolveEvent(s, i);
    setRes({ text: r.text, emotion: r.emotion, fx: fxChips(o.effects) });
  };
  if (!card || !who) return null;
  return (
    <div className="veil" onClick={() => { if (!done) skip(); }}>
      <div className="dialog hand" role="dialog" aria-modal="true" aria-label={card.title} onClick={(e) => { e.stopPropagation(); if (!done) skip(); }}>
        <div>
          <div className="polaroid">
            <span className="tape" />
            <Portrait spec={who.portrait} emotion={res?.emotion ?? card.emotion ?? 'neutral'} size={180} seed={who.name.length + 2} title={who.name} />
            <div className="who">{who.name}</div>
          </div>
          <div className="role">{who.role}</div>
        </div>
        <div>
          <span className={`stamp ${card.category}`}>{CAT[card.category]}</span>
          {where && <div className="where">📍 {where}</div>}
          <h2>{card.title}</h2>
          <div className="text">{shown}{!done && <span className="caret">▍</span>}</div>
          {!done && <div className="skip-hint">点一下跳过打字</div>}
          {!res && done && (
            <div className="opts">
              {card.options.map((o, i) => {
                const ok = optionAvailable(s, p, o);
                const q = o.requires;
                const need = q ? [q.money ? `需要 ¥${q.money}` : '', q.gear ? `需要${GEAR_NAME[q.gear] ?? q.gear}` : '', q.trait ? `需要「${TRAIT_NAME[q.trait]}」` : ''].filter(Boolean).join(' ') : '';
                return (
                  <button key={i} className="hand-btn" disabled={!ok} onClick={() => choose(i)}>
                    {String.fromCharCode(65 + i)}. {o.label}{need && <span className="req">{ok ? `✓ ${need.replace('需要', '')}` : need}</span>}
                  </button>
                );
              })}
            </div>
          )}
          {res && (
            <>
              <div className="result">{res.text}</div>
              {res.fx.length > 0 && <div className="fx">{res.fx.map((f, i) => <span key={i} className={f.neg ? 'n' : ''}>{f.t}</span>)}</div>}
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 14 }}>
                <button className="px-btn" autoFocus onClick={() => { setRes(null); onDone(); }}>继续 ▶</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
