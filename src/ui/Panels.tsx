import type { GameState, Order, Rider } from '../engine/types';
import { BUILDING, MERCHANT } from '../engine/data';
import { REGULAR } from '../engine/regulars';
import { canTake, estimate, load, merchantQueue, onDuty, portraitOf } from '../engine/game';
import { Portrait } from '../render/Portrait';

export function OrderList({ s, sel, onSel }: { s: GameState; sel: string | null; onSel: (id: string | null) => void }) {
  const open = s.orders.filter((o) => o.status === 'open').sort((a, b) => a.expires - b.expires);
  const flying = s.orders.filter((o) => o.status === 'assigned' || o.status === 'picked').sort((a, b) => a.deadline - b.deadline);
  if (!open.length && !flying.length) {
    return <div className="empty">{s.clock >= (s.shift === 'lunch' ? 180 : 240) ? '收尾中，等大家送完……' : '暂时没有新订单，喝口水。'}</div>;
  }
  return (
    <>
      {open.map((o) => <Ticket key={o.id} s={s} o={o} sel={sel === o.id} onClick={() => onSel(sel === o.id ? null : o.id)} />)}
      {flying.length > 0 && <div className="list-label">正在送</div>}
      {flying.map((o) => <Ticket key={o.id} s={s} o={o} sel={false} flying onClick={() => undefined} />)}
    </>
  );
}

function Ticket({ s, o, sel, flying, onClick }: { s: GameState; o: Order; sel: boolean; flying?: boolean; onClick: () => void }) {
  const m = MERCHANT[o.merchantId];
  const b = BUILDING[o.buildingId];
  const window = Math.max(1, o.expires - o.created);
  const left = o.expires - s.clock;
  const pct = Math.max(0, Math.min(1, left / window));
  const q = merchantQueue(s, m.id);
  const busy = q >= 3 ? '爆单' : q >= 1 ? '忙' : '';
  const rider = o.riderId ? s.riders.find((r) => r.id === o.riderId) : undefined;
  const lateSoon = o.deadline - s.clock < 8;
  return (
    <button className={`ticket ${sel ? 'sel' : ''} ${flying ? 'flying' : ''} ${lateSoon && flying ? 'late' : ''}`} style={{ ['--c' as string]: m.color }} onClick={onClick} aria-pressed={sel} disabled={flying}>
      <span className="from">{m.name} {busy && !flying && <span className="tag">{busy}</span>} {o.regularId && <span className="tag reg">常客·{REGULAR[o.regularId].name}</span>}</span>
      <span className="fee">¥{o.fee}</span>
      <span className="to">→ {b.name} {o.room} · {o.dish}</span>
      <span className="meta">
        {flying ? (
          <>
            <span>{rider?.name ?? '骑手'} · {o.status === 'picked' ? '配送中' : '去取餐'}</span>
            <span className={`timer ${lateSoon ? 'hot' : ''}`}><i style={{ width: `${Math.max(8, Math.min(100, ((o.deadline - s.clock) / Math.max(1, o.deadline - o.created)) * 100))}%` }} /></span>
            <span>{Math.max(0, Math.round(o.deadline - s.clock))} 分送达</span>
          </>
        ) : (
          <>
            <span>限时 {Math.round(o.deadline - s.clock)} 分</span>
            <span className={`timer ${pct < 0.3 ? 'hot' : pct < 0.6 ? 'warn' : ''}`} title="无人接单就会被平台转走"><i style={{ width: `${pct * 100}%` }} /></span>
            <span>{Math.max(0, Math.ceil(left))} 分内派出</span>
          </>
        )}
      </span>
    </button>
  );
}

const STATUS: Record<Rider['status'], string> = { idle: '在站里待命', moving: '', waiting: '等出餐', inside: '在楼里', swap: '换电中', off: '今天休息' };

export function RiderList({ s, selOrder, selRider, recId, onRider }: { s: GameState; selOrder: string | null; selRider: string | null; recId: string | null; onRider: (r: Rider) => void }) {
  const o = selOrder ? s.orders.find((x) => x.id === selOrder && x.status === 'open') : undefined;
  return (
    <>
      {s.riders.map((r) => {
        const ok = s.phase === 'shift' && canTake(s, r);
        const e = o && ok ? estimate(s, o, r) : null;
        const st = r.status === 'off'
          ? (r.injured > 0 ? '受伤休养' : r.resting ? '今天休息' : !onDuty(s, r) ? '只跑晚班' : '下班了')
          : r.note || STATUS[r.status];
        const l = load(r);
        return (
          <button key={r.id} className={`rider ${selRider === r.id ? 'sel' : ''} ${o && ok ? 'can' : ''} ${r.status === 'off' ? 'off' : ''} ${recId === r.id ? 'rec' : ''}`} onClick={() => onRider(r)}
            aria-label={`${r.name}，${st}${e ? `，预计 ${e.eta} 分钟${e.late ? '，会超时' : ''}` : ''}`}>
            <span className="face"><Portrait spec={portraitOf(s, r.lookId)} emotion={r.mood < 30 ? 'sad' : r.mood > 75 ? 'happy' : 'neutral'} size={52} seed={r.name.length} lite /></span>
            <span>
              <span className="nm"><span className="hel" style={{ background: r.helmet }} />{r.name}{r.isPlayer && <span className="tag reg">你</span>}{recId === r.id && <span className="tag rec">推荐</span>}</span>
              <span className="st" style={{ display: 'block' }}>{st || '路上'}</span>
              <span className="bars">
                <span className="slots" title={`箱子 ${l}/${r.box}`}>{Array.from({ length: r.box }, (_, i) => <span key={i} className={i < l ? 'f' : ''} />)}</span>
                {r.vehicle !== 'walk' && r.vehicle !== 'bike' && <><span>电</span><span className="mini"><i style={{ width: `${r.battery}%`, background: r.battery < 25 ? '#e05a47' : '#4f9e5e' }} /></span></>}
                <span>力</span><span className="mini"><i style={{ width: `${r.stamina}%`, background: r.stamina < 25 ? '#e05a47' : '#f2b63d' }} /></span>
              </span>
            </span>
            {o ? (e ? <span className={`est ${e.late ? 'late' : ''}`}>{e.late ? '会超时' : '来得及'} · {e.eta}分</span> : <span className="est full">{r.status === 'off' ? '不在岗' : '满了'}</span>) : <span />}
          </button>
        );
      })}
    </>
  );
}
