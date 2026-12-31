import { useState } from 'react';
import type { GameState, Rider, TraitId } from '../engine/types';
import { BUILDING, DISTRICTS, GEAR, MAX_RIDERS, RENT, SEASON_DAYS, UPGRADES } from '../engine/data';
import { REGULARS } from '../engine/regulars';
import { RIDER_DEF, buyGear, buyUpgrade, dailyCosts, fire, gearOwned, hire, openDistrict, portraitOf, setPieceRate, toggleRest } from '../engine/game';
import { Portrait } from '../render/Portrait';
import { sfx } from './audio';

export const TRAIT: Record<TraitId, [string, string]> = {
  veteran: ['老江湖', '进楼快 25%'], sweet: ['嘴甜', '小费、好评多'], hasty: ['急性子', '快 12%，爱抢黄灯'],
  honest: ['老实', '核单仔细'], tough: ['体力好', '体力掉得慢'], lost: ['路痴', '不熟的片区找楼慢'],
  student: ['学生', '只跑晚班'], local: ['本地通', '老街、新村熟'], gentle: ['好脾气', '心情稳'],
};
const VEH: Record<Rider['vehicle'], string> = { walk: '走路', bike: '单车', ebike: '租的电动车', ebikeOwn: '自己的电动车', ebikePro: '顶配电动车' };

type Tab = 'ledger' | 'team' | 'hire' | 'station';

export function Night({ s, bump, onSleep, toast }: { s: GameState; bump: () => void; onSleep: () => void; toast: (t: string) => void }) {
  const [tab, setTab] = useState<Tab>('ledger');
  const [fireId, setFireId] = useState<string | null>(null);
  const act = (err: string | null, ok: string) => { if (err) { toast(err); } else { sfx('coin'); toast(ok); } bump(); };
  const wk = Math.ceil(s.day / 7);
  const left = wk * 7 - s.day;
  return (
    <div className="night">
      <div className="top">
        <h2>第 {s.day} 天 · 收工</h2>
        <span className="money">¥{Math.round(s.money)}</span>
        <span>★ {s.rep.toFixed(2)}</span>
        <span className="night-meta">{s.ending ? '这一季结束了' : left === 0 ? `明天开始第 ${wk + 1} 周` : `${left} 天后交房租 ¥${RENT[wk]}`}</span>
        <div className="tabs">
          {([['ledger', '今日账本'], ['team', `队伍 ${s.riders.length}/${MAX_RIDERS}`], ['hire', `招人 ${s.candidates.length}`], ['station', '站点与片区']] as Array<[Tab, string]>).map(([k, n]) => (
            <button key={k} className={`px-btn ${tab === k ? '' : 'ghost'}`} onClick={() => setTab(k)} aria-pressed={tab === k}>{n}</button>
          ))}
        </div>
        <span style={{ flex: 1 }} />
        <button className="px-btn big" onClick={onSleep}>{s.ending ? '看看结局 ▶' : s.day >= SEASON_DAYS ? '最后一晚 ▶' : '睡觉，明天见 ▶'}</button>
      </div>
      <div className="body">
        <div className="pane hand">
          {tab === 'ledger' && <Ledger s={s} />}
          {tab === 'team' && <Team s={s} act={act} bump={bump} fireId={fireId} setFireId={setFireId} />}
          {tab === 'hire' && <Hire s={s} act={act} />}
          {tab === 'station' && <Station s={s} act={act} bump={bump} />}
        </div>
      </div>
    </div>
  );
}

function Ledger({ s }: { s: GameState }) {
  const st = s.stats;
  const { rent, kitchen } = dailyCosts(s);
  const net = st.income + st.tips - st.wages - st.costs;
  const hist = s.history.slice(-14);
  const max = Math.max(50, ...hist.map((h) => Math.abs(h.income)));
  const advice = st.expired > 2 ? '今晚建议：人手可能不够，去招人或给累的人放假。' : st.late > 3 ? '今晚建议：超时偏多，优先买保温箱，或把提成调高一点留住人。' : s.money > 400 && s.riders.length < 4 ? '今晚建议：账上还宽裕，可以招一个人，高峰会轻松很多。' : '今晚建议：先看账，再决定要不要招人、买装备。';
  return (
    <div>
      <p className="night-advice">{advice}</p>
    <div className="ledger-grid">
      <div>
        <h3 style={{ marginTop: 0, fontSize: 24 }}>今天的账</h3>
        <table className="ledger"><tbody>
          <tr><td>接到订单</td><td>{st.orders} 单</td></tr>
          <tr><td>送达（超时 {st.late}）</td><td>{st.done} 单</td></tr>
          <tr><td>没人接、被转走</td><td>{st.expired} 单</td></tr>
          <tr><td>配送费</td><td style={{ color: '#2f7a40' }}>+¥{Math.round(st.income)}</td></tr>
          <tr><td>小费、意外收入</td><td style={{ color: '#2f7a40' }}>+¥{Math.round(st.tips)}</td></tr>
          <tr><td>骑手提成（¥{s.pieceRate}/单）</td><td style={{ color: '#b8432f' }}>−¥{Math.round(st.wages)}</td></tr>
          <tr><td>车租 {rent ? `¥${rent}` : ''}{kitchen ? ` · 热饭 ¥${kitchen}` : ''} · 换电 · 其他</td><td style={{ color: '#b8432f' }}>−¥{Math.round(st.costs)}</td></tr>
          <tr><td><b>今天净赚</b></td><td style={{ fontSize: 22, color: net >= 0 ? '#2f7a40' : '#b8432f' }}>{net >= 0 ? '+' : '−'}¥{Math.abs(Math.round(net))}</td></tr>
        </tbody></table>
        <p className="sm" style={{ fontFamily: 'var(--ui)', fontSize: 13, color: '#7a6a58' }}>你自己送的单不用付提成，全进站里的账。</p>
      </div>
      <div>
        <h3 style={{ marginTop: 0, fontSize: 24 }}>这些天</h3>
        <div className="chart" aria-label="每日净赚">
          {hist.map((h) => <div key={h.day} className={h.income < 0 ? 'neg' : ''} style={{ height: `${(Math.abs(h.income) / max) * 100}%` }} title={`第 ${h.day} 天 ¥${Math.round(h.income)}`}><span>{h.day}</span></div>)}
        </div>
        <h3 style={{ fontSize: 20, marginTop: 34 }}>常客</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {REGULARS.filter((r) => s.districts.some((d) => d === bDistrict(r.building))).map((r) => {
            const st2 = s.regularStage[r.id] ?? 0;
            return <div key={r.id} title={`${r.role} · 已见 ${st2}/3 段`} style={{ width: 64, textAlign: 'center', fontFamily: 'var(--ui)', fontSize: 12, opacity: st2 ? 1 : 0.5 }}>
              <div style={{ width: 64, height: 74, overflow: 'hidden', borderRadius: 8, boxShadow: '0 0 0 2px #2b2420', background: '#f3e6c9' }}><Portrait spec={r.portrait} emotion={st2 >= 3 ? 'happy' : 'neutral'} size={64} lite /></div>
              {st2 ? r.name : '？？？'}<div>{'●'.repeat(st2)}{'○'.repeat(3 - st2)}</div>
            </div>;
          })}
        </div>
      </div>
    </div>
    </div>
  );
}
const bDistrict = (id: string) => BUILDING[id].district;

function Meter({ k, v, c }: { k: string; v: number; c: string }) {
  return <div className="meter"><span>{k}</span><span className="b"><i style={{ width: `${v}%`, background: c }} /></span><span>{Math.round(v)}</span></div>;
}

function Team({ s, act, bump, fireId, setFireId }: { s: GameState; act: (e: string | null, ok: string) => void; bump: () => void; fireId: string | null; setFireId: (id: string | null) => void }) {
  return (
    <>
      <div className="slider">
        每单提成 <input type="range" min={4} max={7.5} step={0.5} value={s.pieceRate} onChange={(e) => { setPieceRate(s, Number(e.target.value)); bump(); }} aria-label="每单提成" />
        <b>¥{s.pieceRate}</b>
        <span className="sm" style={{ fontFamily: 'var(--ui)', fontSize: 13, color: '#7a6a58' }}>高于 ¥5 每晚心情涨，低于 ¥5 每晚心情掉。</span>
      </div>
      <div className="grid-cards">
        {s.riders.map((r) => (
          <div className="card" key={r.id}>
            <div className="head">
              <div className="face"><Portrait spec={portraitOf(s, r.lookId)} emotion={r.mood < 30 ? 'sad' : r.mood > 70 ? 'happy' : 'neutral'} size={96} seed={r.name.length} /></div>
              <div>
                <h4>{r.name} {r.isPlayer && <span className="sm">（你）</span>}</h4>
                <div className="sm">{VEH[r.vehicle]} · 箱子 {r.box} 格 · 今天 {r.todayDelivered} 单 · 共 {r.delivered} 单</div>
                <div className="traits">{r.traits.map((t) => <span key={t} title={TRAIT[t][1]}>{TRAIT[t][0]}</span>)}{r.rain && <span>雨衣</span>}{r.helmetGear && <span>头盔</span>}</div>
                <Meter k="心情" v={r.mood} c={r.mood < 25 ? '#e05a47' : '#4f9e5e'} />
                <Meter k="体力" v={r.stamina} c="#f2b63d" />
                <Meter k="安全" v={r.safety} c="#4fa3d9" />
              </div>
            </div>
            {r.mood < 25 && !r.isPlayer && <div className="sm" style={{ color: '#b8432f', marginTop: 6 }}>心情很差，再这样下去可能要走。</div>}
            <div className="row">
              <button className={`px-btn ${r.restNext ? 'on' : 'ghost'}`} onClick={() => { toggleRest(s, r.id); bump(); }} aria-pressed={r.restNext}>{r.restNext ? '明天休息 ✓' : '明天休息'}</button>
              {GEAR.filter((g) => g.id !== 'ebike' && !gearOwned(r, g.id) && !(g.id === 'bike' && r.vehicle !== 'ebike') && !(g.id === 'box5' && r.box < 4) && !(g.id === 'ebikePro' && r.vehicle === 'ebike')).map((g) => (
                <button key={g.id} className="px-btn ghost" title={g.desc} disabled={s.money < g.price} onClick={() => act(buyGear(s, r.id, g.id), `${r.name} 换上了${g.name}`)}>{g.id === 'bike' ? '换单车（免车租）' : g.name} ¥{g.price}</button>
              ))}
              {!r.isPlayer && (fireId === r.id
                ? <span className="confirm-row"><button className="px-btn" onClick={() => { act(fire(s, r.id), `${r.name} 离开了`); setFireId(null); }}>确认劝退</button><button className="px-btn ghost" onClick={() => setFireId(null)}>再想想</button></span>
                : <button className="px-btn ghost" onClick={() => setFireId(r.id)}>劝退</button>)}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function Hire({ s, act }: { s: GameState; act: (e: string | null, ok: string) => void }) {
  if (!s.candidates.length) return <div className="empty">今天没人来应聘。明天再看看。</div>;
  return (
    <>
      <p style={{ fontSize: 17, marginTop: 0 }}>门口贴的招聘启事有人看了。每个新人用站里租的电动车（¥12/天），提成 ¥{s.pieceRate}/单。</p>
      <div className="grid-cards">
        {s.candidates.map((id) => {
          const d = RIDER_DEF[id];
          return (
            <div className="card" key={id}>
              <div className="head">
                <div className="face"><Portrait spec={d.portrait} emotion="happy" size={96} seed={d.name.length} /></div>
                <div>
                  <h4>{d.name} <span className="sm">{d.age} 岁</span></h4>
                  <div className="traits">{d.traits.map((t) => <span key={t} title={TRAIT[t][1]}>{TRAIT[t][0]} · {TRAIT[t][1]}</span>)}</div>
                  <div className="quote">「{d.quote}」</div>
                </div>
              </div>
              <div className="bio">{d.bio}</div>
              <div className="row">
                <button className="px-btn" disabled={s.money < d.signFee || s.riders.length >= MAX_RIDERS} onClick={() => act(hire(s, id), `${d.name} 加入了配送站！`)}>
                  录用{d.signFee ? ` · 入职费 ¥${d.signFee}` : ''}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

function Station({ s, act, bump }: { s: GameState; act: (e: string | null, ok: string) => void; bump: () => void }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 26 }}>
      <div>
        <h3 style={{ marginTop: 0, fontSize: 24 }}>片区</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {DISTRICTS.map((d) => {
            const open = s.districts.includes(d.id);
            return (
              <div className="card district" key={d.id}>
                <span className="sw" style={{ background: d.color }} />
                <div><h4>{d.name}</h4><div className="sm">{d.desc}{d.trouble}</div></div>
                {open ? <span className="tag reg">已开通</span> : (
                  <button className="px-btn" disabled={s.day < d.openDay || s.money < d.openCost} onClick={() => act(openDistrict(s, d.id), `开通了${d.name}，明天开始接单`)}>
                    {s.day < d.openDay ? `第 ${d.openDay} 天` : `开通 ¥${d.openCost}`}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <div>
        <h3 style={{ marginTop: 0, fontSize: 24 }}>站点升级</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {UPGRADES.map((u) => {
            const own = s.upgrades.includes(u.id);
            return (
              <div className="card" key={u.id} style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 10, alignItems: 'center' }}>
                <div><h4>{u.name}</h4><div className="sm">{u.desc}</div></div>
                {own ? (u.id === 'dispatch'
                  ? <button className={`px-btn ${s.autoDispatch ? 'on' : 'ghost'}`} onClick={() => { s.autoDispatch = !s.autoDispatch; bump(); }}>{s.autoDispatch ? '自动派单：开' : '自动派单：关'}</button>
                  : <span className="tag reg">已装好</span>)
                  : <button className="px-btn" disabled={s.day < u.minDay || s.money < u.price} onClick={() => act(buyUpgrade(s, u.id), `装好了${u.name}`)}>{s.day < u.minDay ? `第 ${u.minDay} 天` : `¥${u.price}`}</button>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
