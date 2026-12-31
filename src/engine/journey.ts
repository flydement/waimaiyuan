import { BUILDING, MERCHANT, MERCHANTS, WEEKDAYS } from './data';
import { REGULAR, REGULARS } from './regulars';
import type { SceneId } from '../assets';

export const JOURNEY_VERSION = 1;
export const JOURNEY_SAVE = 'waimaiyuan.journey.v1';
export const JOURNEY_DAYS = 7;

export type Period = 'morning' | 'noon' | 'evening' | 'night';
export type Stage = 'station' | 'street' | 'shop' | 'community' | 'home' | 'journal' | 'ending';

export interface JourneyRider {
  id: string;
  name: string;
  photoId: string;
  role: string;
}

export interface JourneyOrder {
  id: string;
  merchantId: string;
  buildingId: string;
  dish: string;
  note: string;
  customer: string;
  room: string;
  regularId?: string;
  period: Period;
}

export interface Choice {
  label: string;
  result: string;
  warmth?: number;
  note?: string;
}

export interface Beat {
  stage: Stage;
  scene: SceneId;
  speakerId: string;
  speakerName: string;
  speakerRole: string;
  title: string;
  text: string;
  choices: Choice[];
}

export interface JournalEntry {
  day: number;
  orderId: string;
  merchant: string;
  building: string;
  dish: string;
  rider: string;
  moment: string;
  warmth: number;
}

export interface JourneyState {
  version: number;
  seed: number;
  rng: number;
  playerName: string;
  look: 'a' | 'b';
  day: number;
  period: Period;
  stage: Stage;
  riders: JourneyRider[];
  riderId: string;
  orders: JourneyOrder[];
  current: JourneyOrder | null;
  beat: Beat | null;
  pendingResult: string | null;
  warmth: number;
  delivered: number;
  today: JournalEntry[];
  journal: JournalEntry[];
  met: string[];
  streets: string[];
  shops: string[];
  homes: string[];
  ending: string | null;
}

const TEA = new Set(['m_tangshui', 'm_kafei', 'm_naicha', 'm_guoqie', 'm_cake', 'm_xuezhang', 'm_qingshi']);
const NOTES = [
  '汤洒了不好交代，袋子请再扎紧一点。',
  '孩子刚睡，到了请轻按门铃。',
  '放门口就好，家里有人，但手不方便。',
  '少冰，谢谢，今天嗓子不舒服。',
  '多给一双筷子，家里来了客人。',
  '到了打电话，门禁有点严。',
  '不要香菜，其他随意。',
  '趁热就好，不着急，慢慢来。',
];

export function rand(s: JourneyState): number {
  let t = (s.rng = (s.rng + 0x6d2b79f5) | 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const pick = <T>(s: JourneyState, a: T[]): T => a[Math.floor(rand(s) * a.length)];

function clone<T>(v: T): T { return JSON.parse(JSON.stringify(v)) as T; }

export function newJourney(seed: number, playerName: string, look: 'a' | 'b'): JourneyState {
  const name = playerName.trim() || '阿远';
  const s: JourneyState = {
    version: JOURNEY_VERSION, seed, rng: seed | 0, playerName: name, look,
    day: 1, period: 'morning', stage: 'station',
    riders: [
      { id: 'me', name, photoId: look === 'a' ? 'player_a' : 'player_b', role: '站长兼骑手' },
      { id: 'xiaoman', name: '小满', photoId: 'xiaoman', role: '老街骑手' },
      { id: 'daliu', name: '大刘', photoId: 'daliu', role: '老骑手' },
    ],
    riderId: 'me', orders: [], current: null, beat: null, pendingResult: null,
    warmth: 0, delivered: 0, today: [], journal: [], met: ['laozhou'], streets: [], shops: [], homes: [], ending: null,
  };
  s.beat = stationBeat(s);
  return s;
}

export function weekday(day: number): string {
  return WEEKDAYS[(day - 1) % 7];
}

export function riderOf(s: JourneyState): JourneyRider {
  return s.riders.find((r) => r.id === s.riderId) ?? s.riders[0];
}

export function shopScene(merchantId: string): SceneId {
  return TEA.has(merchantId) ? 'shop_tea' : 'shop_noodle';
}

export function communityScene(buildingId: string): SceneId {
  const d = BUILDING[buildingId]?.district;
  return d === 'laojie' || d === 'xincun' ? 'community_old' : 'community_modern';
}

export function streetScene(period: Period): SceneId {
  return period === 'evening' || period === 'night' ? 'street_evening' : 'street_day';
}

function stationBeat(s: JourneyState): Beat {
  const morning = s.period === 'morning';
  const evening = s.period === 'evening';
  const emptyEvening = evening && s.orders.length === 0 && s.today.length > 0;
  return {
    stage: 'station',
    scene: 'station',
    speakerId: morning ? 'laozhou' : riderOf(s).photoId,
    speakerName: morning ? '老周' : riderOf(s).name,
    speakerRole: morning ? '老站长' : riderOf(s).role,
    title: morning ? '清晨的站点' : emptyEvening ? '灯还亮着' : evening ? '傍晚回到站里' : '午后的站点',
    text: morning
      ? `${s.playerName}，钥匙还是那一串。今天不赶房租，也不用盯着倒计时。挑一张顺眼的单，把热饭稳稳送到门口就好。`
      : emptyEvening
        ? '墙上的卡片空了。车筐里还留着最后一单的温度。想收工，就写下今天的手账。'
        : evening
          ? '街灯亮起来了。墙上还有几张晚间的单。想再送一单就挑一张；想收工，就写下今天的手账。'
          : '车筐里还留着刚才那单的温度。想再送一单，就从墙上的卡片里挑；想收工，就写下今天的手账。',
    choices: [],
  };
}

export function rollOrders(s: JourneyState, period: Period): JourneyOrder[] {
  const pool = MERCHANTS.filter((m) => m.district === 'laojie' || s.day >= 2);
  const out: JourneyOrder[] = [];
  for (let i = 0; i < 3; i++) {
    const m = pick(s, pool);
    const buildings = Object.values(BUILDING).filter((b) => b.district === m.district || rand(s) < 0.35);
    const b = pick(s, buildings.length ? buildings : Object.values(BUILDING));
    const reg = REGULARS.find((r) => r.building === b.id);
    const regularId = reg && rand(s) < 0.45 ? reg.id : undefined;
    out.push({
      id: `d${s.day}-${period}-${i}-${Math.floor(rand(s) * 999)}`,
      merchantId: m.id,
      buildingId: b.id,
      dish: regularId ? REGULAR[regularId].order : pick(s, m.dishes),
      note: pick(s, NOTES),
      customer: regularId ? REGULAR[regularId].name : pick(s, ['陈小姐', '阿强', '林姐', '周伯', '小雨', '何生']),
      room: `${1 + Math.floor(rand(s) * Math.max(1, b.floors))}0${1 + Math.floor(rand(s) * 6)}`,
      regularId,
      period,
    });
  }
  return out;
}

export function openStation(s: JourneyState, period: Period = s.period === 'morning' ? 'noon' : s.period): JourneyState {
  const n = clone(s);
  n.period = period === 'morning' ? 'noon' : period;
  n.stage = 'station';
  n.current = null;
  n.pendingResult = null;
  n.orders = rollOrders(n, n.period);
  n.beat = stationBeat(n);
  return n;
}

export function selectRider(s: JourneyState, riderId: string): JourneyState {
  const n = clone(s);
  if (n.riders.some((r) => r.id === riderId)) n.riderId = riderId;
  if (n.stage === 'station') n.beat = stationBeat(n);
  return n;
}

export function acceptOrder(s: JourneyState, orderId: string): JourneyState {
  const n = clone(s);
  const order = n.orders.find((o) => o.id === orderId);
  if (!order || n.stage !== 'station') return s;
  n.current = order;
  n.orders = n.orders.filter((o) => o.id !== orderId);
  n.period = order.period;
  n.stage = 'street';
  n.pendingResult = null;
  n.beat = streetBeat(n);
  if (!n.streets.includes(streetScene(n.period))) n.streets.push(streetScene(n.period));
  return n;
}

function streetBeat(s: JourneyState): Beat {
  const r = riderOf(s);
  const evening = s.period === 'evening';
  return {
    stage: 'street',
    scene: streetScene(s.period),
    speakerId: r.photoId,
    speakerName: r.name,
    speakerRole: r.role,
    title: evening ? '傍晚的骑楼街' : '午后的林荫道',
    text: evening
      ? `霓虹刚亮起来，路面还留着白天的热。${MERCHANT[s.current!.merchantId].name} 的方向飘来油烟和糖水香。这一段路，你想怎么走？`
      : `树影一块一块落在车把上。老街不宽，却处处是声音：锅铲、单车铃、有人在楼上喊吃饭。去 ${MERCHANT[s.current!.merchantId].name} 的路上，你遇见一件小事。`,
    choices: evening
      ? [
        { label: '沿霓虹慢慢骑，看看夜市摊', result: '蒸汽从锅边升起。你把车速放慢，风里有烤串和雨后的味道。', warmth: 1, note: '傍晚多看了一眼夜市' },
        { label: '走熟悉的骑楼底，避开积水', result: '骑楼下的灯一盏盏亮着。你把餐箱扶稳，影子被拉得很长。', warmth: 1, note: '走了熟悉的骑楼底' },
        { label: '红灯时和旁边的骑手点个头', result: '对方也抬了抬下巴。这座城的晚上，大家都在把热饭送往某扇门。', warmth: 2, note: '和同行打了个招呼' },
      ]
      : [
        { label: '抄老街近道，听听巷子里的声音', result: '近道窄，却凉快。有人在门口择菜，收音机里放着旧歌。', warmth: 1, note: '抄了老街近道' },
        { label: '走林荫大路，把车骑稳一点', result: '树荫把阳光切碎。你听见自己的呼吸，也听见箱子轻轻晃。', warmth: 1, note: '走了林荫大路' },
        { label: '扶起路边倒下的单车', result: '车主从店里跑出来道谢。你拍拍手上的灰，继续往前。', warmth: 2, note: '扶起了一辆倒下的单车' },
      ],
  };
}

function shopBeat(s: JourneyState): Beat {
  const m = MERCHANT[s.current!.merchantId];
  const tea = shopScene(m.id) === 'shop_tea';
  return {
    stage: 'shop',
    scene: shopScene(m.id),
    speakerId: m.owner.id,
    speakerName: m.owner.name,
    speakerRole: `${m.name} · ${m.owner.role}`,
    title: tea ? '店里的甜香' : '灶上的烟火',
    text: tea
      ? `${m.owner.name} 把 ${s.current!.dish} 推到台面上。杯子外壁凝着细细的水珠。顾客备注写着：${s.current!.note}`
      : `${m.owner.name} 揭开盖子，热气扑到脸上。${s.current!.dish} 刚好出锅。你想起备注：${s.current!.note}`,
    choices: tea
      ? [
        { label: '再确认一次少冰和封口', result: '店员笑着把吸管别好。「这样路上不容易洒。」', warmth: 1, note: '核对了饮品封口' },
        { label: '帮着把袋子提手重新挽紧', result: '袋子稳了。你道了谢，把这一小份甜小心放进餐箱。', warmth: 1, note: '把饮品袋子挽紧了' },
        { label: '问问今天哪一款最受欢迎', result: `${m.owner.name} 说，熟客还是点那一杯。你把这句话记下了。`, warmth: 2, note: '和店员聊了两句熟客口味' },
      ]
      : [
        { label: '请老板把汤再捆一层袋子', result: '老板应了一声，多套一只袋。「汤要趁热，也要稳。」', warmth: 2, note: '给热汤多捆了一层' },
        { label: '核对小票和菜名', result: '小票上的字被热气熏得微微发皱。菜名对上了，你才放心。', warmth: 1, note: '核对了出餐小票' },
        { label: '夸一句今天的火候', result: `${m.owner.name} 摆摆手，眼里却有笑。「趁热送，别让人家等。」`, warmth: 1, note: '夸了今天的火候' },
      ],
  };
}

function communityBeat(s: JourneyState): Beat {
  const b = BUILDING[s.current!.buildingId];
  const old = communityScene(b.id) === 'community_old';
  const r = riderOf(s);
  return {
    stage: 'community',
    scene: communityScene(b.id),
    speakerId: r.photoId,
    speakerName: r.name,
    speakerRole: r.role,
    title: old ? '老小区的树影' : '现代小区的中庭',
    text: old
      ? `${b.name} 的巷口晾着衣服。门牌有的新、有的旧。你放慢脚步，怕箱子磕到花盆。备注还在眼前：${s.current!.note}`
      : `${b.name} 的门禁亮着。中庭很安静，只有喷泉和远处电梯的声音。你要找到 ${s.current!.room}。`,
    choices: old
      ? [
        { label: '跟路过的街坊问一声楼栋', result: '对方抬手指了指：「再往里，左手那栋。」你道了谢。', warmth: 1, note: '向街坊问了路' },
        { label: '绕开晾衣架，从树影里穿过去', result: '衣服上的水滴偶尔落下来。你护着餐箱，一步一步走稳。', warmth: 1, note: '穿过了晾衣架和树影' },
        { label: '走楼梯，听听楼道里的生活声', result: '有人在炒菜，有人在喊孩子回家。这栋楼是活的。', warmth: 2, note: '走楼梯听了一路生活声' },
      ]
      : [
        { label: '在门岗登记，跟保安打个招呼', result: '保安看了眼单号，抬杆放行。「电梯在右手。」', warmth: 1, note: '在门岗登了记' },
        { label: '等电梯，顺便整理一下餐袋', result: '电梯镜面里，你看见自己把袋子又扶正了一次。', warmth: 1, note: '等电梯时整理了餐袋' },
        { label: '走消防通道，给电梯让给老人', result: '楼道灯一盏盏亮。你出了汗，餐还是热的。', warmth: 2, note: '把电梯让给了老人' },
      ],
  };
}

function homeBeat(s: JourneyState): Beat {
  const o = s.current!;
  const regular = o.regularId ? REGULAR[o.regularId] : null;
  return {
    stage: 'home',
    scene: 'customer_home',
    speakerId: regular?.id ?? 'customer',
    speakerName: regular?.name ?? o.customer,
    speakerRole: regular?.role ?? '门后的人',
    title: '门开了一条缝',
    text: regular
      ? `你到了 ${BUILDING[o.buildingId].name} ${o.room}。门里透出暖光。${regular.name} 看见你，像看见一位慢慢熟起来的人。`
      : `你到了 ${BUILDING[o.buildingId].name} ${o.room}。屋里有灯光，也有饭点前的安静。你把 ${o.dish} 提稳，准备敲门。`,
    choices: [
      { label: '轻按门铃，把餐稳稳递过去', result: '门开了。对方接过还热着的袋子，说了声谢谢。这一声很轻，却刚好够暖。', warmth: 2, note: '把热饭交到了对方手里' },
      { label: '按备注把餐放好，再轻声说一句', result: `你按「${o.note}」做了。门里应了一声，像把这份小心收下了。`, warmth: 2, note: '按备注完成了交接' },
      { label: '多问一句：还需要帮忙放到桌上吗', result: '对方愣了一下，笑了。「不用啦，你也早点歇。」有时一句多余的关心，刚刚好。', warmth: 3, note: '多问了一句要不要帮忙' },
    ],
  };
}

function nextAfterChoice(s: JourneyState): JourneyState {
  if (s.stage === 'street') { s.stage = 'shop'; s.beat = shopBeat(s); if (!s.shops.includes(MERCHANT[s.current!.merchantId].name)) s.shops.push(MERCHANT[s.current!.merchantId].name); return s; }
  if (s.stage === 'shop') { s.stage = 'community'; s.beat = communityBeat(s); return s; }
  if (s.stage === 'community') { s.stage = 'home'; s.beat = homeBeat(s); return s; }
  if (s.stage === 'home') return finishDelivery(s);
  return s;
}

function finishDelivery(s: JourneyState): JourneyState {
  const o = s.current!;
  s.delivered++;
  if (o.regularId && !s.met.includes(o.regularId)) s.met.push(o.regularId);
  if (!s.homes.includes(BUILDING[o.buildingId].name)) s.homes.push(BUILDING[o.buildingId].name);
  s.current = null;
  s.stage = 'station';
  if (s.orders.length === 0 && s.period === 'noon') {
    s.period = 'evening';
    s.orders = rollOrders(s, 'evening');
  }
  s.beat = stationBeat(s);
  return s;
}

function unlockRiders(s: JourneyState) {
  const extra = [
    { day: 2, rider: { id: 'azhen', name: '阿珍', photoId: 'azhen', role: '嘴甜的骑手' } },
    { day: 3, rider: { id: 'laosun', name: '老孙', photoId: 'laosun', role: '细心的骑手' } },
  ];
  for (const item of extra) {
    if (s.day >= item.day && !s.riders.some((r) => r.id === item.rider.id)) s.riders.push(item.rider);
  }
}

export function choose(s: JourneyState, idx: number): JourneyState {
  if (!s.beat || s.pendingResult) return s;
  const c = s.beat.choices[idx];
  if (!c) return s;
  const n = clone(s);
  n.pendingResult = c.result;
  n.warmth += c.warmth ?? 0;
  if (n.current && c.note) {
    n.today.push({
      day: n.day, orderId: n.current.id,
      merchant: MERCHANT[n.current.merchantId].name,
      building: BUILDING[n.current.buildingId].name,
      dish: n.current.dish, rider: riderOf(n).name,
      moment: c.note, warmth: c.warmth ?? 0,
    });
  }
  return n;
}

export function continueBeat(s: JourneyState): JourneyState {
  if (!s.pendingResult) return s;
  const n = clone(s);
  n.pendingResult = null;
  return nextAfterChoice(n);
}

export function closeDay(s: JourneyState): JourneyState {
  const n = clone(s);
  n.stage = 'journal';
  n.period = 'night';
  n.beat = null;
  n.pendingResult = null;
  n.journal.push(...n.today);
  return n;
}

export function nextJourneyDay(s: JourneyState): JourneyState {
  const n = clone(s);
  if (n.day >= JOURNEY_DAYS) {
    n.stage = 'ending';
    n.ending = n.warmth >= 40 ? '这座城记得你' : n.met.length >= 4 ? '慢慢熟起来的街' : '把热饭送到门口';
    return n;
  }
  n.day++;
  n.period = 'morning';
  n.today = [];
  n.orders = [];
  n.current = null;
  n.stage = 'station';
  unlockRiders(n);
  n.beat = stationBeat(n);
  return n;
}

export function serializeJourney(s: JourneyState): string { return JSON.stringify(s); }
export function deserializeJourney(json: string): JourneyState | null {
  try {
    const s = JSON.parse(json) as JourneyState;
    if (!s || s.version !== JOURNEY_VERSION || !Array.isArray(s.riders)) return null;
    s.today ??= [];
    s.journal ??= [];
    s.met ??= [];
    s.streets ??= [];
    s.shops ??= [];
    s.homes ??= [];
    return s;
  } catch { return null; }
}

export function todayOrders(s: JourneyState): number {
  const ids = new Set(s.today.map((x) => x.orderId));
  if (s.current) ids.delete(s.current.id);
  return ids.size;
}

export function stageIndex(stage: Stage): number {
  return ({ station: 0, street: 1, shop: 2, community: 3, home: 4, journal: 5, ending: 5 } as const)[stage];
}
