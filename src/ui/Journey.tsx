import { useEffect, useMemo, useRef, useState } from 'react';
import { journeyBuilding, journeyMerchant, ownerPhotoOf } from '../engine/cast';
import { ALBUM_PEOPLE, albumPersonOf } from '../engine/album';
import {
  JOURNEY_DAYS, JOURNEY_SAVE, acceptOrder, buyUpgrade, canBuyUpgrade, choose, closeDay, communityScene, continueBeat,
  currentWeather, deserializeJourney, goalStatus, nextJourneyDay, openStation, orderCustomerScene, orderDistance, orderIsHotFood, orderPay, orderShopScene, orderWishMet,
  riderMaxStamina, riderOf, riderRuns, riderSkill, riderTired, selectRider, serializeJourney, stageIndex, streetScene,
  todayOrders, weatherLabel, weekday,
  type Choice, type JourneyOrder, type JourneyState,
} from '../engine/journey';
import { DISTANCE, GOAL, RIDER_SKILL, UPGRADES, WISH, qualityLabel } from '../engine/progress';
import { portraitUrl, preloadImages, sceneUrl } from '../assets';
import { PhotoPortrait } from '../render/PhotoPortrait';
import { sfx } from './audio';

const STAGES = [
  ['station', '站点'],
  ['street', '街道'],
  ['shop', '店里'],
  ['community', '小区'],
  ['home', '家门口'],
] as const;

export function Journey({ initial, onExit }: { initial: JourneyState; onExit: () => void }) {
  const [s, setS] = useState(initial);
  const [albumOpen, setAlbumOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const save = (next: JourneyState) => {
    setS(next);
    try { localStorage.setItem(JOURNEY_SAVE, serializeJourney(next)); } catch { /* 存不下就算了 */ }
  };
  const scene = s.beat?.scene ?? (s.stage === 'journal' || s.stage === 'ending' ? 'station' : 'station');
  const rider = riderOf(s);
  const currentStage = stageIndex(s.stage);
  const weather = currentWeather(s);
  const raining = weather === 'rain' && (s.stage === 'street' || scene === 'street_rain');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      // 图鉴开着、按住不放、正在输入法选字，或者焦点在按钮/输入框上（按钮自己会响应），都不抢这个按键。
      if (albumOpen || shopOpen || e.repeat || e.isComposing) return;
      if (e.target instanceof Element && e.target.closest('button, a, input, textarea, select, [role="dialog"]')) return;
      if (s.pendingResult) { e.preventDefault(); sfx('click'); save(continueBeat(s)); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [s, albumOpen, shopOpen]);

  // 站点挑单时，先把这一班要骑的街景下好；接单后，把店里、小区、门口的场景和老板、顾客立绘一起下好。
  const orderKey = s.stage === 'station' ? s.orders.map((o) => o.id).join() : s.current?.id ?? '';
  useEffect(() => {
    if (s.stage === 'station') {
      preloadImages(s.orders.map((o) => sceneUrl(streetScene(o.period, currentWeather({ ...s, period: o.period })))));
      return;
    }
    const o = s.current;
    if (!o) return;
    preloadImages([
      sceneUrl(orderShopScene(o)),
      sceneUrl(communityScene(o.buildingId)),
      sceneUrl(orderCustomerScene(o)),
      portraitUrl(ownerPhotoOf(o.merchantId)),
      portraitUrl(o.customerPhotoId),
    ]);
    // 只在换单或换班时重新预载。
  }, [s.stage === 'station', orderKey]);

  return (
    <div className="journey">
      <div className="journey-bg" style={{ backgroundImage: `url(${sceneUrl(scene)})` }} />
      <div className="journey-veil" />
      {raining && <div className="rain-layer" aria-hidden="true" />}
      <div className="scene-caption">{sceneLabel(scene)}</div>
      <header className="journey-hud">
        <div>
          <b>外卖员</b>
          <span>第 {s.day}/{JOURNEY_DAYS} 天 · {weekday(s.day)} · {periodLabel(s.period)} · {weatherLabel(weather)}</span>
        </div>
        <ol className="stage-bar" aria-label="配送进度">
          {STAGES.map(([id, label], i) => (
            <li key={id} className={s.stage === id ? 'on' : currentStage > i ? 'done' : ''} aria-current={s.stage === id ? 'step' : undefined}>{label}</li>
          ))}
        </ol>
        <div className="journey-meta">暖意 {s.warmth} · 攒下 ¥{s.money} · 今日送达 {todayOrders(s)} 单{s.streak >= 2 ? ` · 连续 ${s.streak} 个五星` : ''}</div>
        <button className="album-btn" onClick={() => { sfx('click'); setAlbumOpen(true); }}>烟火图鉴 {s.album.length}/{ALBUM_PEOPLE.length}</button>
      </header>

      {s.current && s.stage !== 'station' && s.stage !== 'journal' && s.stage !== 'ending' && (
        <aside className="order-slip" aria-label="这一单">
          <b>{journeyMerchant(s.current.merchantId).name}</b>
          <span>{s.current.tag} · {s.current.dish}</span>
          <em>{journeyBuilding(s.current.buildingId).name} {s.current.room} · {s.current.customer}</em>
          <small>{s.current.note}</small>
          <QualityMeter quality={s.current.quality} care={s.current.care} spilled={!!s.current.spilled} hot={orderIsHotFood(s.current)} special={s.current.kind === 'special'} />
          <WishStatus order={s.current} />
        </aside>
      )}

      {s.stage === 'station' && <Station s={s} onRider={(id) => save(selectRider(s, id))} onAccept={(id) => { sfx('click'); save(acceptOrder(s, id)); }} onStart={() => save(openStation(s, 'noon'))} onClose={() => save(closeDay(s))} onShop={() => { sfx('click'); setShopOpen(true); }} />}
      {s.beat && s.stage !== 'station' && (
        <BeatView
          s={s}
          onChoose={(i) => { sfx('pop'); save(choose(s, i)); }}
          onContinue={() => { sfx('click'); save(continueBeat(s)); }}
        />
      )}
      {s.stage === 'journal' && <Journal s={s} onNext={() => save(nextJourneyDay(s))} onAlbum={() => setAlbumOpen(true)} />}
      {s.stage === 'ending' && <Ending s={s} onAgain={() => { try { localStorage.removeItem(JOURNEY_SAVE); } catch { /* 删不掉就算了 */ } onExit(); }} />}
      {albumOpen && <AlbumPanel s={s} onClose={() => setAlbumOpen(false)} />}
      {shopOpen && <ShopPanel s={s} onBuy={(id) => { sfx('coin'); save(buyUpgrade(s, id)); }} onClose={() => setShopOpen(false)} />}
      <div className="journey-rider-chip">
        <PhotoPortrait id={rider.photoId} name={rider.name} size={42} />
        <span>{rider.name} 在跑这一段</span>
      </div>
    </div>
  );
}

function periodLabel(p: JourneyState['period']) {
  return ({ morning: '清晨', noon: '午间', evening: '傍晚', night: '夜里' } as const)[p];
}
function sceneLabel(id: string) {
  return ({
    station: '老街配送站',
    street_day: '午后街巷',
    street_evening: '傍晚灯火',
    street_rain: '雨夜霓虹街',
    shop_noodle: '烟火小馆',
    shop_tea: '饮品店',
    shop_bbq: '夜市烧烤取餐台',
    shop_bakery: '轻食烘焙吧台',
    shop_mart: '便利店取货区',
    shop_flower: '街角花店',
    shop_pharmacy: '24小时药房',
    shop_pet: '萌宠生活馆',
    shop_cake: '手工蛋糕工坊',
    community_old: '老式居民区',
    community_modern: '现代小区',
    customer_home: '家门口',
    customer_office: '写字楼前台',
    customer_dorm: '宿舍楼门口',
    customer_villa: '洋房入户玄关',
    customer_hotel: '精品酒店客房',
    customer_hospital: '医院住院部走廊',
    customer_bar: '街角复古清吧',
    customer_park: '滨江公园江畔',
  } as Record<string, string>)[id] ?? '临江市';
}

function Station({ s, onRider, onAccept, onStart, onClose, onShop }: {
  s: JourneyState; onRider: (id: string) => void; onAccept: (id: string) => void; onStart: () => void; onClose: () => void; onShop: () => void;
}) {
  const beat = s.beat!;
  const goal = s.goal ? GOAL[s.goal.id] : null;
  const progress = goalStatus(s);
  const picked = riderOf(s);
  const pickedTired = riderTired(s, picked.id);
  return (
    <div className="journey-panel station-panel">
      <div className="beat-head">
        <PhotoPortrait id={beat.speakerId} name={beat.speakerName} size={108} />
        <div>
          <div className="kicker">{beat.speakerRole}</div>
          <h2>{beat.title}</h2>
          <p>{beat.text}</p>
        </div>
      </div>
      <div className="station-board">
        {goal && s.goal && (
          <div className={`goal-card ${s.goal.done ? 'done' : ''}`}>
            <span className="kicker">今日小目标 · 奖励 ¥{goal.reward}</span>
            <b>{goal.title}{s.goal.done ? ' · 已完成' : ''}</b>
            <span>{goal.desc}{progress && !s.goal.done ? ` 现在 ${Math.min(progress.now, progress.need)}/${progress.need}` : ''}</span>
          </div>
        )}
        <button className="goal-card shop-entry" onClick={onShop}>
          <span className="kicker">站里添置</span>
          <b>攒下 ¥{s.money}</b>
          <span>已添置 {s.upgrades.length}/{UPGRADES.length} 样，点开看看</span>
        </button>
      </div>
      {s.period === 'morning' && s.orders.length === 0 ? (
        <button className="warm-btn" onClick={onStart}>去看看今天的单</button>
      ) : (
        <>
          <div className="rider-pick">
            {s.riders.map((r) => {
              const max = riderMaxStamina(s, r.id);
              const used = riderRuns(s, r.id);
              const tired = riderTired(s, r.id);
              const skill = RIDER_SKILL[riderSkill(s, r.id)];
              return (
                <button key={r.id} className={`${s.riderId === r.id ? 'on' : ''} ${tired ? 'tired' : ''}`} aria-pressed={s.riderId === r.id} onClick={() => onRider(r.id)} title={skill.desc}>
                  <PhotoPortrait id={r.photoId} name={r.name} size={64} />
                  <span>{r.name}</span>
                  <em className="skill-tag">{skill.name}</em>
                  <i className="stamina" aria-label={`体力 ${Math.max(0, max - used)}/${max}`}>
                    {Array.from({ length: max }, (_, i) => <b key={i} className={i < max - used ? 'full' : ''} />)}
                  </i>
                </button>
              );
            })}
          </div>
          <p className="rider-hint">
            {picked.name}：{RIDER_SKILL[riderSkill(s, picked.id)].desc}
            {pickedTired ? ' 今天已经跑累了，再接单路上掉温更快，换个人跑更好。' : ''}
          </p>
          {s.orders.length > 0 ? (
            <div className="order-cards">
              {s.orders.map((o) => (
                <button key={o.id} className={`order-card ${o.kind === 'special' ? 'special' : ''}`} onClick={() => onAccept(o.id)}>
                  <i className={`order-tag ${o.kind}`}>{o.tag}</i>
                  <b>{journeyMerchant(o.merchantId).name}</b>
                  <span>{o.dish}</span>
                  <em>{journeyBuilding(o.buildingId).name} {o.room} · {o.customer}</em>
                  <small>{o.note}</small>
                  {o.wish && <span className={`wish-tag ${o.wish}`}>{WISH[o.wish].name}：{WISH[o.wish].desc}</span>}
                  <span className="order-pay">配送费 ¥{orderPay(o)} · {DISTANCE[orderDistance(o)].name}{o.regularId ? ` · 熟客，第 ${Math.min(3, (s.regularVisits[o.regularId] ?? 0) + 1)}/3 段故事` : ''}</span>
                </button>
              ))}
            </div>
          ) : (
            <p className="empty-orders">这一班的单已经送完了。</p>
          )}
          {s.today.length > 0 && <button className="warm-btn ghost" onClick={onClose}>收工，写今日手账</button>}
        </>
      )}
    </div>
  );
}

function BeatView({ s, onChoose, onContinue }: { s: JourneyState; onChoose: (i: number) => void; onContinue: () => void }) {
  const beat = s.beat!;
  const rider = riderOf(s);
  const leftSpeaking = beat.speakerId === beat.leftId;
  const rightSpeaking = !!beat.rightId && beat.speakerId === beat.rightId;
  return (
    <div className="vn-stage">
      {beat.eventTag && <div className="event-tag">{beat.eventTag}</div>}
      <div className={`vn-cast left ${leftSpeaking ? 'speaking' : 'waiting'}`}>
        <PhotoPortrait id={beat.leftId} name={rider.name} variant="stage" />
      </div>
      {beat.rightId && (
        <div className={`vn-cast right ${rightSpeaking ? 'speaking' : 'waiting'}`}>
          <PhotoPortrait id={beat.rightId} name={beat.speakerName} variant="stage" />
        </div>
      )}
      <div className="journey-panel beat-panel vn-dialog">
        <div className="vn-speaker">
          <PhotoPortrait id={beat.speakerId} name={beat.speakerName} size={52} variant="avatar" />
          <div>
            <b>{beat.speakerName}</b>
            <span>{beat.speakerRole}</span>
          </div>
        </div>
        <div className="beat-copy">
          <h2>{beat.title}</h2>
          <p>{beat.text}</p>
          {!s.pendingResult && (
            <div className="choice-list">
              {beat.choices.map((c, i) => (
                <button key={c.label} onClick={() => onChoose(i)}>
                  <span>{c.label}</span>
                  <ChoiceHints c={c} />
                </button>
              ))}
            </div>
          )}
          {s.pendingResult && (
            <>
              <div className="result-note" role="status">{s.pendingResult}</div>
              <button className="warm-btn" autoFocus onClick={onContinue}>继续</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Journal({ s, onNext, onAlbum }: { s: JourneyState; onNext: () => void; onAlbum: () => void }) {
  const moments = useMemo(() => s.today.map((x) => x.moment), [s.today]);
  const entries = useMemo(() => grouped(s.today), [s.today]);
  return (
    <div className="journey-panel journal-panel">
      <div className="beat-head">
        <PhotoPortrait id="fangdong" name="房东何姨" size={108} />
        <div>
          <div className="kicker">夜幕收工 · 何姨路过站门口</div>
          <h2>今日配送手账</h2>
          <p>今天走过 {uniq(s.today.map((x) => x.building)).length} 处人家，进过 {uniq(s.today.map((x) => x.merchant)).length} 家店。何姨看了一眼还亮着的灯，没催房租，只说灯别忘了关。</p>
        </div>
      </div>
      <ul>
        {entries.length ? entries.map((e) => <li key={e.orderId}><b>{e.merchant} → {e.building}</b><span>{e.rider} · {e.dish}</span><em>{e.moments.join(' · ')}</em></li>) : <li>今天还没写下新的一页。</li>}
      </ul>
      {moments.length > 0 && <div className="journal-warm">暖心片刻：{moments.slice(-3).join(' · ')}</div>}
      <div className="journal-stats">
        <span>今日收入 <b>¥{s.todayStats.income}</b></span>
        <span>平均评价 <b>{s.todayStats.stars.length ? (s.todayStats.stars.reduce((a, b) => a + b, 0) / s.todayStats.stars.length).toFixed(1) : '-'} 星</b></span>
        <span>今日暖意 <b>{s.todayStats.warmth}</b></span>
        <span>达成心意 <b>{s.todayStats.wishes}/{s.todayStats.stars.length}</b></span>
        {s.goal && <span>小目标 <b>{s.goal.done ? '完成' : '没完成'}</b></span>}
      </div>
      <div className="journal-actions">
        <button className="warm-btn ghost" onClick={onAlbum}>打开烟火图鉴</button>
        <button className="warm-btn" onClick={onNext}>{s.day >= JOURNEY_DAYS ? '合上手账' : '睡一觉，明天见'}</button>
      </div>
    </div>
  );
}

function AlbumPanel({ s, onClose }: { s: JourneyState; onClose: () => void }) {
  const unlocked = new Map(s.album.map((x) => [x.id, x]));
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    // 打开时把焦点放到「合上图鉴」，Esc 可以直接合上，合上后焦点回到原来的按钮。
    const before = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); onCloseRef.current(); } };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); before?.focus(); };
  }, []);
  return (
    <div className="album-mask" role="dialog" aria-modal="true" aria-label="烟火图鉴" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="album-panel">
        <div className="album-head">
          <div>
            <div className="kicker">遇见的人</div>
            <h2>城市烟火图鉴</h2>
            <p>已经遇见 {s.album.length} / {ALBUM_PEOPLE.length} 位。老板、顾客和保安大叔都会把故事留在这里。</p>
          </div>
          <button ref={closeRef} className="warm-btn ghost" onClick={onClose}>合上图鉴</button>
        </div>
        <div className="album-grid">
          {ALBUM_PEOPLE.map((person) => {
            const hit = unlocked.get(person.id);
            const meta = albumPersonOf(person.id)!;
            return (
              <article key={person.id} className={`album-card ${hit ? 'on' : 'locked'}`}>
                {hit ? <PhotoPortrait id={meta.photoId} name={meta.name} size={72} variant="avatar" /> : <div className="album-lock">?</div>}
                <div>
                  <b>{hit ? meta.name : '尚未遇见'}</b>
                  <span>{hit ? meta.role : '继续跑单，就会遇见'}</span>
                  {hit?.fragments.length ? <em>{hit.fragments.slice(-2).join(' · ')}</em> : null}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Ending({ s, onAgain }: { s: JourneyState; onAgain: () => void }) {
  return (
    <div className="journey-panel journal-panel">
      <PhotoPortrait id={s.look === 'a' ? 'player_a' : 'player_b'} name={s.playerName} size={140} />
      <div className="kicker">七日之后</div>
      <h2>{s.ending}</h2>
      {s.endingText && <p>{s.endingText}</p>}
      <p>七天里，你送出 {s.delivered} 份热饭，平均 {s.stars.length ? (s.stars.reduce((a, b) => a + b, 0) / s.stars.length).toFixed(1) : '-'} 星，攒下 ¥{s.money}，达成 {s.wishes} 位顾客的心意，最多连着拿了 {s.bestStreak} 个五星，完成 {s.goalsDone} 个小目标，认识了 {s.met.length} 位熟客。</p>
      <button className="warm-btn" onClick={onAgain}>再从清晨出发</button>
    </div>
  );
}

function QualityMeter({ quality, care, spilled, hot, special }: { quality: number; care: number; spilled: boolean; hot: boolean; special: boolean }) {
  const q = Math.round(quality);
  const label = qualityLabel(q, hot ? 'hot' : 'item');
  const what = special ? '物品' : '餐品';
  return (
    <div className="quality-meter" aria-label={`${what}状态 ${q}，${label}`}>
      <span>{what} {label}{spilled ? ' · 洒了一点' : ''}</span>
      <i><b style={{ width: `${q}%` }} className={q >= 88 ? 'hot' : q >= 75 ? 'warm' : 'cool'} /></i>
      <span>用心 {care > 0 ? '●'.repeat(Math.min(care, 5)) : '–'}</span>
    </div>
  );
}

function WishStatus({ order }: { order: JourneyOrder }) {
  if (!order.wish) return null;
  const w = WISH[order.wish];
  const met = orderWishMet(order);
  const now = order.wish === 'fast' ? `现在 ${Math.round(order.quality)}`
    : order.wish === 'steady' ? (order.spilled ? '已经洒了' : `用心 ${order.care}/2`)
      : `暖意 ${Math.min(order.warmth, 10)}/10`;
  return <span className={`wish-status ${met ? 'met' : ''}`}>心意「{w.name}」{w.desc} · {now}{met ? ' ✓' : ''}</span>;
}

function ChoiceHints({ c }: { c: Choice }) {
  const hints: string[] = [];
  const m = c.minutes ?? 2;
  if (m <= 1) hints.push('省时');
  else if (m >= 4) hints.push('多花点时间');
  if ((c.care ?? 0) > 0) hints.push('更用心');
  if ((c.risk ?? 0) > 0) hints.push('可能颠洒');
  if ((c.warmth ?? 0) >= 3) hints.push('暖意多');
  if (!hints.length) return null;
  return <em className="choice-hints">{hints.join(' · ')}</em>;
}

function ShopPanel({ s, onBuy, onClose }: { s: JourneyState; onBuy: (id: typeof UPGRADES[number]['id']) => void; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    const before = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); onCloseRef.current(); } };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); before?.focus(); };
  }, []);
  return (
    <div className="album-mask" role="dialog" aria-modal="true" aria-label="站里添置" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="album-panel">
        <div className="album-head">
          <div>
            <div className="kicker">配送费和小费攒下来的钱</div>
            <h2>站里添置 · ¥{s.money}</h2>
            <p>好评拿得多，小费就多。添置的东西一直有用，到第七天也不会丢。</p>
          </div>
          <button ref={closeRef} className="warm-btn ghost" onClick={onClose}>合上</button>
        </div>
        <div className="upgrade-list">
          {UPGRADES.map((u) => {
            const owned = s.upgrades.includes(u.id);
            const can = canBuyUpgrade(s, u.id);
            return (
              <article key={u.id} className={`upgrade-card ${owned ? 'owned' : ''}`}>
                <div>
                  <b>{u.name}</b>
                  <span>{u.desc}</span>
                  <em>{u.flavor}</em>
                </div>
                <button className="warm-btn" disabled={owned || !can} onClick={() => onBuy(u.id)}>
                  {owned ? '已添置' : `¥${u.price}`}
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function uniq(a: string[]) { return [...new Set(a)]; }
function grouped(entries: JourneyState['today']) {
  const map = new Map<string, { orderId: string; merchant: string; building: string; dish: string; rider: string; moments: string[] }>();
  for (const e of entries) {
    const cur = map.get(e.orderId) ?? { orderId: e.orderId, merchant: e.merchant, building: e.building, dish: e.dish, rider: e.rider, moments: [] };
    cur.moments.push(e.moment);
    map.set(e.orderId, cur);
  }
  return [...map.values()];
}

export function loadJourney(): JourneyState | null {
  try {
    const raw = localStorage.getItem(JOURNEY_SAVE);
    return raw ? deserializeJourney(raw) : null;
  } catch { return null; }
}
