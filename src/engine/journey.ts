import { BUILDING, DISTRICT, MERCHANTS, WEEKDAYS } from './data';
import { REGULAR } from './regulars';
import type { SceneId } from '../assets';
import {
  FOOD_CUSTOMER_SCENES, FOOD_SHOP_SCENES, buildingsForCustomer, customerPhotoOf, customerRoleLabel,
  customerSceneOf, isResidentialScene, journeyBuilding, journeyMerchant, merchantsForShop, ownerPhotoOf, ownerRoleLabel, shopSceneOf,
  type CustomerPhotoId, type CustomerSceneId, type OwnerPhotoId, type ShopSceneId,
} from './cast';
import { availableStories, ERRAND_STORY, HOTEL, type OrderKind, type OrderTag } from './errands';
import { JOURNEY_EVENT, JOURNEY_EVENTS, type JourneyEvent, type JourneyEventStage, type JourneyWeather } from './content/journeyEvents';
import { unlockAlbum, type AlbumUnlock } from './album';
import { MERCHANT_TALK } from './content/merchantTalks';
import { REGULAR_ARC, REGULARS_WITHOUT_ARC } from './content/regularArcs';
import {
  DISTANCE, GOAL, GOALS, UPGRADE, WISH, WISH_TIP, WISH_WARMTH, goalProgress, nextStreak, streakTip, wishMet, maxStamina, pickEnding, qualityLossPerMinute, riderSkillOf, starText, starsFor,
  type DailyGoal, type Distance, type WishId, type GoalProgress, type Rating, type RiderSkill, type UpgradeId,
} from './progress';

export const JOURNEY_VERSION = 5;
export const JOURNEY_SAVE = 'waimaiyuan.journey.v4';
export const JOURNEY_DAYS = 7;
export const GUARD_NAME = '老张';
export const GUARD_ROLE = '小区保安大叔';
export const GUARD_PHOTO = 'customer_guard';

export type Period = 'morning' | 'noon' | 'evening' | 'night';
export type Stage = 'station' | 'street' | 'shop' | 'community' | 'home' | 'journal' | 'ending';
export type WeatherKind = JourneyWeather;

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
  customerPhotoId: CustomerPhotoId | OwnerPhotoId;
  room: string;
  regularId?: string;
  period: Period;
  kind: OrderKind;
  tag: OrderTag;
  storyId?: string;
  /** 餐品状态 0~100，路上每一分钟都在掉。 */
  quality: number;
  /** 这一单攒下的用心程度。 */
  care: number;
  spilled?: boolean;
  /** 顾客这一单的小期待。旧存档里的订单没有。 */
  wish?: WishId;
  /** 这一单攒下的暖意。 */
  warmth: number;
}

export interface Choice {
  label: string;
  result: string;
  warmth?: number;
  note?: string;
  minutes?: number;
  care?: number;
  risk?: number;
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
  leftId: string;
  rightId: string | null;
  eventTag?: string;
  eventId?: string;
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
  beatQueue: Beat[];
  pendingResult: string | null;
  warmth: number;
  delivered: number;
  today: JournalEntry[];
  journal: JournalEntry[];
  met: string[];
  streets: string[];
  shops: string[];
  homes: string[];
  usedEvents: string[];
  /** 这一周遇到过的事件，优先安排没见过的。 */
  seenEvents: string[];
  ending: string | null;
  weatherNoon: WeatherKind;
  weatherEvening: WeatherKind;
  album: AlbumUnlock[];
  storyFlags: string[];
  /** 攒下的配送费和小费，可以在站里添置东西。 */
  money: number;
  /** 每一单拿到的星数。 */
  stars: number[];
  upgrades: UpgradeId[];
  goal: DailyGoal | null;
  goalsDone: number;
  /** 今天每位骑手跑了几单，超过体力就累了。 */
  runs: Record<string, number>;
  regularVisits: Record<string, number>;
  merchantVisits: Record<string, number>;
  todayStats: TodayStats;
  lastRating: Rating | null;
  /** 连着拿了几个五星。 */
  streak: number;
  bestStreak: number;
  /** 一共达成了几位顾客的心意。 */
  wishes: number;
  endingText: string | null;
}

export interface TodayStats {
  income: number;
  stars: number[];
  specials: number;
  regulars: number;
  spills: number;
  rainDeliveries: number;
  districts: string[];
  warmth: number;
  wishes: number;
  /** 今天已经送过的熟客，同一天不再重复来单。 */
  regularIds: string[];
}

function emptyToday(): TodayStats {
  return { income: 0, stars: [], specials: 0, regulars: 0, spills: 0, rainDeliveries: 0, districts: [], warmth: 0, wishes: 0, regularIds: [] };
}

const HOME_NAMES = {
  mom: ['周女士', '苏姐', '何小姐', '林太太'],
  elder: ['何奶奶', '梁阿婆', '陈奶奶', '周婆婆'],
  office: ['林先生', '陈经理', '周工', '江先生'],
  student: ['林同学', '陈同学', '小周同学', '阿宁同学'],
  villa: ['顾女士', '沈小姐', '林太太', '江女士'],
} as const;

const NOTES_ANY = [
  '孩子刚睡，到了请轻按门铃。',
  '放门口就好，家里有人，但手不方便。',
  '到了打电话，门禁有点严。',
];
/** 备注跟店里卖的东西对得上：奶茶店不会收到「不要香菜」，粥铺不会收到「少冰」。 */
const NOTES_BY_SHOP: Partial<Record<ShopSceneId, string[]>> = {
  shop_noodle: ['汤洒了不好交代，袋子请再扎紧一点。', '多给一双筷子，家里来了客人。', '不要香菜，其他随意。', '趁热就好，不着急，慢慢来。'],
  shop_bbq: ['少放辣，孩子也要吃。', '多给几张纸巾，吃串手会油。', '趁热就好，不着急，慢慢来。'],
  shop_tea: ['少冰，谢谢，今天嗓子不舒服。', '吸管多给一根，两个人喝。', '杯子别倒着放，怕漏。'],
  shop_bakery: ['酱汁分开放，我自己拌。', '餐具不用了，环保一点。', '咖啡别晃，怕洒在盒子上。'],
  shop_mart: ['冰的那袋别压着。', '东西有点多，麻烦提上楼。', '找零不用了，谢谢。'],
};

export function rand(s: JourneyState): number {
  let t = (s.rng = (s.rng + 0x6d2b79f5) | 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const pick = <T>(s: JourneyState, a: T[]): T => a[Math.floor(rand(s) * a.length)];

function clone<T>(v: T): T { return JSON.parse(JSON.stringify(v)) as T; }

function shuffle<T>(s: JourneyState, items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand(s) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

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
    riderId: 'me', orders: [], current: null, beat: null, beatQueue: [], pendingResult: null,
    warmth: 0, delivered: 0, today: [], journal: [], met: ['laozhou'], streets: [], shops: [], homes: [],
    usedEvents: [], seenEvents: [], ending: null,
    weatherNoon: 'clear', weatherEvening: 'rain',
    album: [], storyFlags: [],
    money: 0, stars: [], upgrades: [], goal: null, goalsDone: 0, runs: {},
    regularVisits: {}, merchantVisits: {}, todayStats: emptyToday(), lastRating: null, endingText: null,
    streak: 0, bestStreak: 0, wishes: 0,
  };
  s.weatherNoon = rollWeather(s, 'noon');
  s.weatherEvening = 'rain';
  s.goal = rollGoal(s);
  s.beat = stationBeat(s);
  return s;
}

function rollGoal(s: JourneyState): DailyGoal {
  const rainy = s.weatherNoon === 'rain' || s.weatherEvening === 'rain';
  const pool = GOALS.filter((g) => (!g.needsRain || rainy) && g.id !== s.goal?.id);
  return { id: pick(s, pool).id, done: false };
}

export function riderSkill(s: JourneyState, riderId = s.riderId): RiderSkill {
  return riderSkillOf(riderId);
}

export function riderRuns(s: JourneyState, riderId: string): number {
  return s.runs[riderId] ?? 0;
}

export function riderMaxStamina(s: JourneyState, riderId: string): number {
  return maxStamina(riderId, s.upgrades);
}

/** 骑手今天跑过的单已经超过体力，再跑就累了：掉温更快，也不会多加细心。 */
export function riderTired(s: JourneyState, riderId = s.riderId): boolean {
  return riderRuns(s, riderId) >= riderMaxStamina(s, riderId);
}

export function goalStatus(s: JourneyState): { now: number; need: number } | null {
  if (!s.goal) return null;
  return goalProgress(s.goal.id, progressOf(s));
}

function progressOf(s: JourneyState): GoalProgress {
  const t = s.todayStats;
  return {
    stars5: t.stars.filter((x) => x >= 5).length,
    specials: t.specials,
    regulars: t.regulars,
    delivered: t.stars.length,
    spills: t.spills,
    rainDeliveries: t.rainDeliveries,
    districts: t.districts.length,
    warmth: t.warmth,
    wishes: t.wishes,
  };
}

function checkGoal(s: JourneyState): string | null {
  if (!s.goal || s.goal.done) return null;
  const p = goalProgress(s.goal.id, progressOf(s));
  if (p.now < p.need) return null;
  const def = GOAL[s.goal.id];
  s.goal.done = true;
  s.goalsDone++;
  s.money += def.reward;
  s.warmth += 3;
  return `今日小目标「${def.title}」完成，老周奖励 ¥${def.reward}。`;
}

export function canBuyUpgrade(s: JourneyState, id: UpgradeId): boolean {
  const u = UPGRADE[id];
  return !!u && s.stage === 'station' && !s.upgrades.includes(id) && s.money >= u.price;
}

export function buyUpgrade(s: JourneyState, id: UpgradeId): JourneyState {
  if (!canBuyUpgrade(s, id)) return s;
  const n = clone(s);
  n.money -= UPGRADE[id].price;
  n.upgrades.push(id);
  if (id === 'sign' && n.stage === 'station' && n.orders.length && (n.period === 'noon' || n.period === 'evening')) {
    n.orders.push(...rollFoodOrders(n, n.period, 1, n.orders.length));
  }
  return n;
}

export function weekday(day: number): string {
  return WEEKDAYS[(day - 1) % 7];
}

export function riderOf(s: JourneyState): JourneyRider {
  return s.riders.find((r) => r.id === s.riderId) ?? s.riders[0];
}

export function shopScene(merchantId: string): SceneId {
  return shopSceneOf(merchantId);
}

export function customerScene(buildingId: string): SceneId {
  return customerSceneOf(buildingId);
}

export function communityScene(buildingId: string): SceneId {
  const scene = customerSceneOf(buildingId);
  if (scene === 'customer_hotel' || scene === 'customer_hospital' || scene === 'customer_bar' || scene === 'customer_park') return scene;
  const d = journeyBuilding(buildingId).district;
  return d === 'laojie' || d === 'xincun' ? 'community_old' : 'community_modern';
}

export function currentWeather(s: JourneyState): WeatherKind {
  if (s.period === 'evening' || s.period === 'night') return s.weatherEvening;
  return s.weatherNoon;
}

export function weatherLabel(kind: WeatherKind): string {
  return ({ clear: '晴朗', breeze: '微风', rain: '细雨' } as const)[kind];
}

export function streetScene(period: Period, weather: WeatherKind = 'clear'): SceneId {
  if (weather === 'rain') return 'street_rain';
  return period === 'evening' || period === 'night' ? 'street_evening' : 'street_day';
}

function rollWeather(s: JourneyState, period: Period): WeatherKind {
  if (s.day === 1 && period === 'noon') return rand(s) < 0.5 ? 'clear' : 'breeze';
  if (s.day === 1 && period === 'evening') return 'rain';
  if (s.day === 2 && period === 'noon' && rand(s) < 0.45) return 'rain';
  const n = rand(s);
  if (n < 0.28) return 'rain';
  if (n < 0.58) return 'breeze';
  return 'clear';
}

function bareNote(note: string): string {
  return note.replace(/[。！？.!?]+$/g, '');
}

function fill(s: JourneyState, text: string): string {
  const o = s.current;
  const m = o ? journeyMerchant(o.merchantId) : null;
  const b = o ? journeyBuilding(o.buildingId) : null;
  return text
    .replaceAll('{rider}', riderOf(s).name)
    .replaceAll('{merchant}', m?.name ?? '店里')
    .replaceAll('{building}', b?.name ?? '楼下')
    .replaceAll('{customer}', o?.customer ?? '客户')
    .replaceAll('{dish}', o?.dish ?? '这份餐')
    .replaceAll('{owner}', m?.owner.name ?? '老板')
    .replaceAll('{note}', o ? bareNote(o.note) : '')
    .replaceAll('{player}', s.playerName);
}

function riderBeatBase(s: JourneyState): Pick<Beat, 'leftId' | 'rightId'> {
  return { leftId: riderOf(s).photoId, rightId: null };
}

function stationBeat(s: JourneyState): Beat {
  const morning = s.period === 'morning';
  const evening = s.period === 'evening';
  const emptyEvening = evening && s.orders.length === 0 && s.today.length > 0;
  const speakerId = morning ? 'laozhou' : riderOf(s).photoId;
  return {
    stage: 'station',
    scene: 'station',
    speakerId,
    speakerName: morning ? '老周' : riderOf(s).name,
    speakerRole: morning ? '老站长' : riderOf(s).role,
    title: morning ? '清晨的站点' : emptyEvening ? '灯还亮着' : evening ? '傍晚回到站里' : '午后的站点',
    text: morning
      ? `${s.playerName}，钥匙还是那一串。今天不赶房租，也不用盯着倒计时。午间${weatherLabel(s.weatherNoon)}，傍晚${weatherLabel(s.weatherEvening)}。挑一张顺眼的单，把这一份稳稳送到门口就好。`
      : emptyEvening
        ? '墙上的卡片空了。车筐里还留着最后一单的温度。想收工，就写下今天的手账。'
        : evening
          ? '街灯亮起来了。墙上还有几张晚间的单。想再送一单就挑一张；想收工，就写下今天的手账。'
          : '车筐里还留着刚才那单的温度。想再送一单，就从墙上的卡片里挑；想收工，就写下今天的手账。',
    choices: [],
    leftId: speakerId,
    rightId: null,
  };
}

/** 公园长椅没有门牌号，其他地方按楼层编一个。 */
function roomFor(s: JourneyState, b: { id: string; floors: number }): string {
  const room = `${1 + Math.floor(rand(s) * Math.max(1, b.floors))}0${1 + Math.floor(rand(s) * 6)}`;
  return customerSceneOf(b.id) === 'customer_park' ? '' : room;
}

function pickCustomerName(s: JourneyState, buildingId: string, photo: CustomerPhotoId): string {
  const scene = customerSceneOf(buildingId);
  if (scene === 'customer_office') return pick(s, [...HOME_NAMES.office]);
  if (scene === 'customer_dorm') return pick(s, [...HOME_NAMES.student]);
  if (scene === 'customer_villa') return pick(s, [...HOME_NAMES.villa]);
  if (scene === 'customer_hotel') return pick(s, ['周先生', '陈先生', '林先生']);
  if (scene === 'customer_hospital') return pick(s, ['苏护士', '林护士', '何护士']);
  if (scene === 'customer_bar') return pick(s, ['阿杰', '阿澄', '老白']);
  if (scene === 'customer_park') return pick(s, ['周先生', '陈先生', '林先生']);
  return photo === 'customer_elder' ? pick(s, [...HOME_NAMES.elder]) : pick(s, [...HOME_NAMES.mom]);
}

function foodOrder(s: JourneyState, period: Period, shop: ShopSceneId, home: CustomerSceneId, idx: number, taken: string[], invited?: string): JourneyOrder {
  const shops = merchantsForShop(shop);
  let m = pick(s, shops.length ? shops : merchantsForShop('shop_noodle'));
  const homes = buildingsForCustomer(home);
  const b = invited ? journeyBuilding(REGULAR[invited].building) : pick(s, homes.length ? homes : Object.values(BUILDING));
  const reg = Object.values(REGULAR).find((r) => r.building === b.id && !REGULARS_WITHOUT_ARC.includes(r.id) && REGULAR_ARC[r.id]);
  const regularId = invited ?? (reg && !taken.includes(reg.id) && !regularFinished(s, reg.id) && rand(s) < 0.5 ? reg.id : undefined);
  if (regularId) taken.push(regularId);
  // 熟客点的是固定那一样，要从真卖这样东西的店里取，不能让轻食店做芋泥卷。
  if (regularId) {
    const seller = MERCHANTS.find((x) => x.dishes.includes(REGULAR[regularId].order));
    if (seller) m = seller;
  }
  const elderHint = !regularId && customerSceneOf(b.id) === 'customer_home' && rand(s) < 0.35;
  const arc = regularId ? REGULAR_ARC[regularId] : null;
  const photo = arc ? arc.photo : customerPhotoOf(b.id, undefined, elderHint);
  return withWish(s, {
    id: `d${s.day}-${period}-${idx}-${Math.floor(rand(s) * 999)}`,
    merchantId: m.id,
    buildingId: b.id,
    dish: regularId ? REGULAR[regularId].order : pick(s, m.dishes),
    note: rand(s) < 0.18 ? '麻烦在包装袋上画一只小猫！' : pick(s, [...NOTES_ANY, ...(NOTES_BY_SHOP[shopSceneOf(m.id)] ?? [])]),
    customer: regularId ? (arc?.displayName ?? REGULAR[regularId].name) : pickCustomerName(s, b.id, photo as CustomerPhotoId),
    customerPhotoId: photo,
    room: `${1 + Math.floor(rand(s) * Math.max(1, b.floors))}0${1 + Math.floor(rand(s) * 6)}`,
    regularId,
    period,
    kind: 'food',
    tag: m.id === 'm_bento' ? '热饭外送' : FOOD_TAG[shopSceneOf(m.id)] ?? '热饭外送',
    quality: 100,
    care: 0,
    warmth: 0,
  });
}

/** 三段故事都讲完的熟客不再重复最后一段，把位置让给还没讲完的人。 */
function regularFinished(s: JourneyState, id: string): boolean {
  return (s.regularVisits[id] ?? 0) >= REGULAR_ARC[id].chapters.length;
}

/** 见过面的熟客会回头找这个站，故事讲得越多的越先来；今天的小目标是熟客时一定有一单。 */
function invitedRegular(s: JourneyState, taken: string[]): string | undefined {
  const open = Object.keys(REGULAR_ARC).filter((id) => !taken.includes(id) && !regularFinished(s, id));
  const needed = s.goal?.id === 'regular' && !s.goal.done && !taken.length;
  const known = open.filter((id) => s.regularVisits[id]);
  if (known.length && (needed || rand(s) < 0.55)) {
    const most = Math.max(...known.map((id) => s.regularVisits[id]));
    return pick(s, known.filter((id) => s.regularVisits[id] === most));
  }
  return needed && open.length ? pick(s, open) : undefined;
}

/** 急件的心意跟着故事走，新加的故事没写时按「想要稳妥」。 */
const STORY_WISH: Record<string, WishId> = {
  flower: 'steady', privacy: 'steady', privacy_again: 'steady', proposal: 'steady', proposal_flower: 'steady', office_cake: 'steady', hospital: 'steady',
  medicine: 'fast', charger: 'fast', pet: 'fast', umbrella: 'fast', bar: 'fast', bar_mart: 'fast', hospital_pharmacy: 'fast', spare_key: 'fast',
  cake: 'warm', exam_night: 'warm',
};

/** 心意要跟备注对得上：写着「不着急」的不会催，写着「放门口就好」的不想聊天。 */
function withWish(s: JourneyState, o: JourneyOrder): JourneyOrder {
  let pool: WishId[] = ['fast', 'steady', 'warm'];
  if (o.regularId) pool = ['warm'];
  else if (o.storyId) pool = [STORY_WISH[o.storyId] ?? 'steady'];
  else if (/不着急/.test(o.note)) pool = ['steady', 'warm'];
  else if (/放门口|孩子刚睡|嗓子/.test(o.note)) pool = ['fast', 'steady'];
  return { ...o, wish: pick(s, pool) };
}

export function orderDistance(o: JourneyOrder): Distance {
  const n = new Set(['laojie', journeyMerchant(o.merchantId).district, journeyBuilding(o.buildingId).district]).size;
  return n === 1 ? 'near' : n === 2 ? 'mid' : 'far';
}

export function orderPay(o: JourneyOrder): number {
  return (o.kind === 'special' ? 12 : 6) + DISTANCE[orderDistance(o)].pay;
}

/** 这一单的心意现在算不算达成。 */
export function orderWishMet(o: JourneyOrder): boolean {
  return !!o.wish && wishMet(o.wish, { quality: o.quality, care: o.care, spilled: !!o.spilled, warmth: o.warmth });
}

const FOOD_TAG: Partial<Record<ShopSceneId, OrderTag>> = {
  shop_noodle: '热饭外送', shop_bbq: '热饭外送', shop_tea: '饮品外送', shop_bakery: '轻食外送', shop_mart: '便利跑腿', shop_cake: '甜品外送',
};

const MALE_PHOTOS = ['customer_office', 'customer_couple', 'customer_groom', 'customer_guard', 'customer_singer', 'owner_bbq', 'owner_chef', 'owner_pet', 'owner_pharmacist'];
const FEMALE_MARKS = ['小姐', '女士', '姐', '太太', '奶奶', '阿婆', '婆婆', '妈妈', '阿姨'];
const MALE_MARKS = ['先生', '经理', '周工', '叔', '伯', '哥'];

/** 名字里带「小姐」「先生」这类称呼时，要和立绘对得上。 */
export function nameFitsPhoto(name: string, photo: string): boolean {
  const male = MALE_PHOTOS.includes(photo);
  if (male) return !FEMALE_MARKS.some((m) => name.includes(m));
  return !MALE_MARKS.some((m) => name.includes(m));
}

function specialOrder(s: JourneyState, period: Period, storyId: string, idx: number): JourneyOrder {
  const story = ERRAND_STORY[storyId];
  const scene = pick(s, story.destScenes);
  const homes = buildingsForCustomer(scene);
  const b = pick(s, homes.length ? homes : [HOTEL]);
  const photo = story.customerPhoto ?? (story.id === 'cake' ? 'customer_elder' : customerPhotoOf(b.id, undefined, story.id === 'cake'));
  const names = story.customerNames.filter((n) => nameFitsPhoto(n, photo));
  return withWish(s, {
    id: `d${s.day}-${period}-s${idx}-${Math.floor(rand(s) * 999)}`,
    merchantId: story.merchantId,
    buildingId: b.id,
    dish: story.item,
    note: story.note,
    customer: names.length ? pick(s, names) : pickCustomerName(s, b.id, photo),
    customerPhotoId: photo,
    room: roomFor(s, b),
    period,
    kind: 'special',
    tag: story.tag,
    storyId: story.id,
    quality: 100,
    care: 0,
    warmth: 0,
  });
}

export function rollOrders(s: JourneyState, period: Period): JourneyOrder[] {
  const specialCount = s.day === 1 && period === 'noon' ? 2 : (rand(s) < 0.5 ? 1 : 2);
  const storyPool = shuffle(s, availableStories(s.storyFlags).map((x) => x.id));
  if (s.day === 1 && period === 'noon') {
    storyPool.sort((a, b) => Number(b === 'flower' || b === 'privacy') - Number(a === 'flower' || a === 'privacy'));
  } else if (s.day === 1 && period === 'evening') {
    const featured = ['proposal', 'pet', 'hospital', 'bar'];
    storyPool.sort((a, b) => Number(featured.includes(b)) - Number(featured.includes(a)));
  } else if (s.storyFlags.length) {
    storyPool.sort((a, b) => Number(!!ERRAND_STORY[b]?.requiresFlag || !!ERRAND_STORY[b]?.sequelHome) - Number(!!ERRAND_STORY[a]?.requiresFlag || !!ERRAND_STORY[a]?.sequelHome));
  }
  const specials = storyPool.slice(0, specialCount).map((id, i) => specialOrder(s, period, id, i));
  const total = 3 + (s.upgrades?.includes('sign') ? 1 : 0);
  const foods = rollFoodOrders(s, period, total - specials.length, 0, specials);
  return shuffle(s, [...specials, ...foods]);
}

function rollFoodOrders(s: JourneyState, period: Period, foodCount: number, idxBase: number, specials: JourneyOrder[] = []): JourneyOrder[] {
  const shopPicks = shuffle(s, [...FOOD_SHOP_SCENES]).slice(0, foodCount) as ShopSceneId[];
  let homePicks = shuffle(s, [...FOOD_CUSTOMER_SCENES]).slice(0, foodCount) as CustomerSceneId[];
  if (homePicks.length && !homePicks.some((x) => x === 'customer_home' || x === 'customer_villa') && !specials.some((o) => ['customer_home', 'customer_villa'].includes(customerSceneOf(o.buildingId)))) {
    homePicks = [...homePicks.slice(0, Math.max(0, homePicks.length - 1)), rand(s) < 0.5 ? 'customer_home' : 'customer_villa'];
  }
  const taken = [...s.todayStats.regularIds, ...s.orders.flatMap((o) => o.regularId ?? [])];
  const invited = invitedRegular(s, taken);
  // 熟客占一张餐单的位置，尽量不挤掉这一班唯一的居家单。
  let slot = -1;
  if (invited && shopPicks.length) {
    taken.push(invited);
    const spare = homePicks.findIndex((x) => !isResidentialScene(x));
    slot = spare >= 0 ? spare : 0;
  }
  return shopPicks.map((shop, i) => foodOrder(s, period, shop, homePicks[i] ?? 'customer_home', idxBase + i, taken, i === slot ? invited : undefined));
}

export function openStation(s: JourneyState, period: Period = s.period === 'morning' ? 'noon' : s.period): JourneyState {
  const n = clone(s);
  n.period = period === 'morning' ? 'noon' : period;
  n.stage = 'station';
  n.current = null;
  n.pendingResult = null;
  n.beatQueue = [];
  // 天气在清晨就定好了，开工不再重掷，预报说什么就是什么。
  n.orders = [];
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

function setBeats(s: JourneyState, beats: Beat[]) {
  s.beat = beats[0] ?? null;
  s.beatQueue = beats.slice(1);
}

export function acceptOrder(s: JourneyState, orderId: string): JourneyState {
  const n = clone(s);
  const order = n.orders.find((o) => o.id === orderId);
  if (!order || n.stage !== 'station') return s;
  n.current = order;
  n.orders = n.orders.filter((o) => o.id !== orderId);
  n.period = order.period;
  n.pendingResult = null;
  n.lastRating = null;
  const tired = riderTired(n);
  n.runs[n.riderId] = riderRuns(n, n.riderId) + 1;
  if (riderSkill(n) === 'careful' && !tired) n.current.care += 1;
  let extra = n.upgrades.includes('ebike') ? 0 : DISTANCE[orderDistance(order)].minutes;
  if (riderSkill(n) === 'shortcut') extra = Math.max(0, extra - 1);
  n.current.quality = roundQuality(100 - extra * qualityLossPerMinute({ thermo: n.upgrades.includes('thermo'), tired }));
  enterStreet(n);
  const street = streetScene(n.period, currentWeather(n));
  if (!n.streets.includes(street)) n.streets.push(street);
  return n;
}

function streetBeat(s: JourneyState): Beat {
  const r = riderOf(s);
  const evening = s.period === 'evening';
  const weather = currentWeather(s);
  const shop = journeyMerchant(s.current!.merchantId).name;
  if (weather === 'rain') {
    return {
      stage: 'street',
      scene: 'street_rain',
      speakerId: r.photoId,
      speakerName: r.name,
      speakerRole: r.role,
      title: evening ? '雨夜里的霓虹街' : '细雨里的骑楼街',
      text: `细雨把路面洗亮。${shop} 的灯在雨幕后面。这一段路，你想怎么骑？`,
      choices: [
        { label: '放慢车速，贴着骑楼往前', minutes: 3, result: '雨丝斜斜打在肩上。你把箱子扶正，霓虹在积水里碎成一条一条。', warmth: 1, note: '细雨里贴着骑楼慢慢骑' },
        { label: '给餐箱扣上雨罩再出发', minutes: 2, care: 1, result: '雨罩扣紧了。雨点打在箱盖上，里面的东西仍旧干着。', warmth: 2, note: '细雨里给餐箱扣上了雨罩' },
        { label: '红灯时把帽檐压低，护住这一单', minutes: 2, result: '雨停在帽檐上。旁边的骑手也把箱子抱紧，你们对视一眼，继续往前。', warmth: 2, note: '雨天红灯时护住了这一单' },
      ],
      ...riderBeatBase(s),
    };
  }
  return {
    stage: 'street',
    scene: streetScene(s.period, weather),
    speakerId: r.photoId,
    speakerName: r.name,
    speakerRole: r.role,
    title: weather === 'breeze' ? (evening ? '有风的傍晚骑楼街' : '微风里的林荫道') : evening ? '傍晚的骑楼街' : '午后的林荫道',
    text: evening
      ? `霓虹刚亮起来，路面还留着白天的热。${shop} 就在前面。这一段路，你想怎么走？`
      : `树影一块一块落在车把上。老街不宽，却处处是声音。去 ${shop} 取这一单，路上也许会遇见一件小事。`,
    choices: evening
      ? [
        { label: '沿霓虹慢慢骑，看看夜市摊', minutes: 3, result: '蒸汽从锅边升起。你把车速放慢，风里有烤串和雨后的味道。', warmth: 1, note: '傍晚多看了一眼夜市' },
        { label: '走熟悉的骑楼底，避开积水', minutes: 2, result: '骑楼下的灯一盏盏亮着。你把餐箱扶稳，影子被拉得很长。', warmth: 1, note: '走了熟悉的骑楼底' },
        { label: '红灯时和旁边的骑手点个头', minutes: 2, result: '对方也抬了抬下巴。这座城的晚上，大家都在把热饭送往某扇门。', warmth: 2, note: '和同行打了个招呼' },
      ]
      : [
        { label: '抄老街近道，听听巷子里的声音', minutes: 1, risk: 0.3, result: '近道窄，却凉快。有人在门口择菜，收音机里放着旧歌。', warmth: 1, note: '抄了老街近道' },
        { label: '走林荫大路，把车骑稳一点', minutes: 3, result: '树荫把阳光切碎。你听见自己的呼吸，也听见箱子轻轻晃。', warmth: 1, note: '走了林荫大路' },
        { label: '扶起路边倒下的单车', minutes: 3, result: '车主从店里跑出来道谢。你拍拍手上的灰，继续往前。', warmth: 2, note: '扶起了一辆倒下的单车' },
      ],
    ...riderBeatBase(s),
  };
}

function shopTalk(scene: ShopSceneId, owner: string, dish: string, note: string): { title: string; text: string; choices: Choice[] } {
  if (scene === 'shop_tea') {
    return {
      title: '吧台上的甜香',
      text: `${owner}把${dish}转到你面前，杯壁凝着细细的水珠。「封口我按过了。备注写着：${note}。你看还要不要再确认一遍？」`,
      choices: [
        { label: '再确认一次少冰和封口', result: `${owner}笑着把吸管别好。「这样路上不容易洒。给你，趁冰还在。」`, warmth: 1, note: '核对了饮品封口' },
        { label: '帮着把袋子提手重新挽紧', result: `袋子稳了。${owner}点点头：「谢啦，下一杯马上好。」你把这一小份甜小心放进餐箱。`, warmth: 1, note: '把饮品袋子挽紧了' },
        { label: '问问今天哪一款最受欢迎', result: `${owner}说，熟客还是点那一杯，又把袋子递过来：「这句话你也可以告诉客人。」`, warmth: 2, note: '和店员聊了两句熟客口味' },
      ],
    };
  }
  if (scene === 'shop_bbq') {
    return {
      title: '炭火还旺着',
      text: `${owner}掀开保温柜，孜然香一下子涌出来。「${dish}刚刷完最后一遍酱。备注我看着呢：${note}。要不要我再给你加一张油纸？」`,
      choices: [
        { label: '请再垫一张油纸，免得漏油', result: `${owner}麻利地垫好油纸，把袋子口拧紧。「夜市的单，最怕漏。」`, warmth: 2, note: '请老板给烧烤多垫了油纸' },
        { label: '核对串数和小票', result: `小票和袋子对上了。${owner}把还烫手的${dish}递过来：「趁热，别让炭火气散了。」`, warmth: 1, note: '核对了烧烤小票' },
        { label: '夸一句今天火候刚好', result: `${owner}咧嘴一笑：「那必须的。拿好，路上别晃。」`, warmth: 1, note: '夸了烧烤的火候' },
      ],
    };
  }
  if (scene === 'shop_bakery') {
    return {
      title: '烘焙店的灯',
      text: `${owner}把纸袋折好，可颂的香气还停在台面上。「${dish}刚装盒。备注是：${note}。你看酱汁要不要再隔一层？」`,
      choices: [
        { label: '请把酱汁单独放好', result: `${owner}把酱料盒卡进隔层。「这样沙拉不会蔫。给你。」`, warmth: 2, note: '请店主把酱汁单独放好' },
        { label: '确认餐盒没有压到', result: `你看了一眼，盒子平整。${owner}把贴纸按平：「可以走了，慢一点骑。」`, warmth: 1, note: '确认了餐盒没有压坏' },
        { label: '问问今天的汤还烫不烫', result: `${owner}摸了摸杯壁：「还烫，记得提醒客人。」袋子被轻轻放进你手里。`, warmth: 1, note: '问了简餐的温度' },
      ],
    };
  }
  if (scene === 'shop_cake') {
    return {
      title: '蛋糕工坊的灯',
      text: `${owner}把纸盒托稳。「${dish}刚装好。备注是：${note}。路上别晃，奶油比汤还娇气。」`,
      choices: [
        { label: '请再托一层底托', result: `${owner}加了底托。「慢一点骑，盒子要平。」`, warmth: 2, note: '请蛋糕师给盒子加了底托' },
        { label: '确认贺卡和蜡烛都在', result: `贺卡和蜡烛都齐了。${owner}把丝带按平：「可以走了。」`, warmth: 1, note: '确认了蛋糕的贺卡和蜡烛' },
        { label: '问问今天哪一款最受欢迎', result: `${owner}指了指橱窗：「熟客还是点草莓那款。」`, warmth: 1, note: '和蛋糕师聊了两句熟客口味' },
      ],
    };
  }
  if (scene === 'shop_pet') {
    return {
      title: '宠物店的柜台',
      text: `${owner}怀里的猫探出脑袋。「${dish}装好了。备注我看着呢：${note}。袋子要扎紧，味道别一路漏出去。」`,
      choices: [
        { label: '核对口味和数量', result: `包装上的爪印对上了。${owner}把袋子扎紧：「可以走了。」`, warmth: 1, note: '核对了宠物店货品' },
        { label: '请再套一层防漏袋', result: `${owner}多套了一层。「猫粮最怕漏味。」`, warmth: 2, note: '请宠物店多套了一层防漏袋' },
        { label: '夸一句怀里的猫很乖', result: `${owner}笑了：「它只对熟客乖。拿好，路上别晃。」`, warmth: 2, note: '夸了宠物店里的猫' },
      ],
    };
  }
  if (scene === 'shop_mart') {
    return {
      title: '取货架前',
      text: `${owner}从冷柜旁转过身，把已经拣好的袋子放到台上。「${dish}齐了。小票和备注我都对过：${note}。还缺什么跟我说。」`,
      choices: [
        { label: '再对一遍货品和数量', result: `${owner}一项项点过：「齐了。冰袋我也塞进去了。」`, warmth: 1, note: '核对了便利店货品' },
        { label: '请加一个冰袋，路上更稳', result: `${owner}从冰柜里摸出冰袋塞进袋底。「热的归热的，冰的归冰的。」`, warmth: 2, note: '请店主加了一个冰袋' },
        { label: '道谢，问一句今天忙不忙', result: `${owner}擦了擦手：「忙，但你们站的单我都记得。拿好。」`, warmth: 1, note: '和便利店店主聊了两句' },
      ],
    };
  }
  return {
    title: '灶上的烟火',
    text: `${owner}揭开盖子，热气扑到脸上。「${dish}刚好出锅。你这单备注我看见了：${note}。汤要不要再捆一层？」`,
    choices: [
      { label: '请老板把汤再捆一层袋子', result: `${owner}应了一声，多套一只袋。「汤要趁热，也要稳。拿好。」`, warmth: 2, note: '给热汤多捆了一层' },
      { label: '核对小票和菜名', result: `小票上的字被热气熏得微微发皱。菜名对上了，${owner}才把袋子递过来。`, warmth: 1, note: '核对了出餐小票' },
      { label: '夸一句今天的火候', result: `${owner}摆摆手，眼里却有笑。「趁热送，别让人家等。」`, warmth: 1, note: '夸了今天的火候' },
    ],
  };
}

function shopBeat(s: JourneyState): Beat {
  const m = journeyMerchant(s.current!.merchantId);
  const scene = shopSceneOf(m.id);
  const story = s.current!.storyId ? ERRAND_STORY[s.current!.storyId] : null;
  const own = !story ? MERCHANT_TALK[m.id] : null;
  const talk = story
    ? { ...story.shop, choices: withStoryCare(story.shop.choices) }
    : own
      ? {
        title: own.title,
        text: fill(s, (s.merchantVisits[m.id] ?? 0) > 0 ? own.again : own.first),
        choices: own.choices.map((c) => ({ ...c, label: fill(s, c.label), result: fill(s, c.result), note: c.note ? fill(s, c.note) : c.note })),
      }
      : shopTalk(scene, m.owner.name, s.current!.dish, bareNote(s.current!.note));
  const photo = ownerPhotoOf(m.id);
  return {
    stage: 'shop',
    scene,
    speakerId: photo,
    speakerName: m.owner.name,
    speakerRole: ownerRoleLabel(m.id),
    title: talk.title,
    text: talk.text,
    choices: talk.choices,
    leftId: riderOf(s).photoId,
    rightId: photo,
  };
}

function communityBeat(s: JourneyState): Beat {
  const b = journeyBuilding(s.current!.buildingId);
  const scene = customerSceneOf(b.id);
  const hotel = b.id === HOTEL.id;
  const old = communityScene(b.id) === 'community_old';
  const r = riderOf(s);
  const item = s.current!.kind === 'special' ? s.current!.dish : '餐';
  if (isResidentialScene(scene)) {
    return {
      stage: 'community',
      scene: communityScene(b.id),
      speakerId: GUARD_PHOTO,
      speakerName: GUARD_NAME,
      speakerRole: GUARD_ROLE,
      title: old ? '老小区的门岗' : '现代小区的门岗',
      text: old
        ? `老张从岗亭探出头：「${b.name} 是吧？门牌有的新、有的旧。登记一下，我给你指。」备注还在眼前：${s.current!.note}`
        : `老张抬手拦住车：「${b.name} 门禁严。哪一栋、找谁？登记完我抬杆。」中庭很安静，你要找到 ${s.current!.room}。`,
      choices: [
        { label: '一项一项配合登记', result: '老张看了眼单号，抬杆放行：「电梯在右手，慢走。」', warmth: 1, minutes: 2, care: 1, note: '在小区门岗跟保安大叔做了登记' },
        { label: '请大叔指一下最近的单元门', result: '老张抬手指了指：「再往里，左手那栋。」你道了谢。', warmth: 2, minutes: 1, note: '请小区保安大叔指了路' },
        { label: '跟大叔说一声今天还顺利', result: currentWeather(s) === 'rain' ? '老张笑了：「顺利就好。雨天路滑，箱子抱稳。」' : '老张笑了：「顺利就好。天热，记得喝水。」', warmth: 2, note: '在门岗和保安大叔说了两句话' },
      ],
      leftId: r.photoId,
      rightId: GUARD_PHOTO,
    };
  }
  const placeTitle = hotel ? '酒店大堂' : scene === 'customer_hospital' ? '医院门厅' : scene === 'customer_bar' ? '清吧门口' : scene === 'customer_park' ? '公园入口' : old ? '老小区的树影' : '现代小区的中庭';
  const placeText = hotel
    ? `${b.name} 的大堂很安静。前台的灯是暖的，你要把${item}送到 ${s.current!.room}。备注还在眼前：${s.current!.note}`
    : scene === 'customer_hospital'
      ? `${b.name} 的门厅很静。指示牌指向住院部。你要把${item}送到走廊，脚步得放轻。`
      : scene === 'customer_bar'
        ? `${b.name} 的木门半掩着。里面有调音的声音。你要把${item}送到后门，别从正门挤进去。`
        : scene === 'customer_park'
          ? `江风从步道尽头吹过来。${b.name} 的长椅就在前面，你要把${item}稳稳送到。`
          : old
            ? `${b.name} 的巷口晾着衣服。门牌有的新、有的旧。你放慢脚步，怕箱子磕到花盆。备注还在眼前：${s.current!.note}`
            : `${b.name} 的门禁亮着。中庭很安静，只有喷泉和远处电梯的声音。你要找到 ${s.current!.room}。`;
  return {
    stage: 'community',
    scene: communityScene(b.id),
    speakerId: r.photoId,
    speakerName: r.name,
    speakerRole: r.role,
    title: placeTitle,
    text: placeText,
    choices: scene === 'customer_hospital'
      ? [
        { label: '在门厅问清住院部方向', minutes: 1, care: 1, result: '导医抬手指了指：「走廊尽头左转，脚步轻一点。」', warmth: 1, note: '在医院门厅问清了住院部方向' },
        { label: '把袋子提稳，放轻脚步往里走', minutes: 2, result: '走廊的灯是暖的。你把脚步放得很轻。', warmth: 2, note: '在医院走廊放轻了脚步' },
      ]
      : scene === 'customer_bar'
        ? [
          { label: '绕到后门，避开正门的人', minutes: 1, care: 1, result: '后门安静许多。调音的声音更清楚了。', warmth: 1, note: '从清吧后门进去交接' },
          { label: '先在门口听半句试音', minutes: 3, result: '里面有人轻轻哼了一句。你把袋子提稳，等对方出来。', warmth: 2, note: '在清吧门口听了半句试音' },
        ]
        : scene === 'customer_park'
          ? [
            { label: '沿江慢慢走，护住手里的盒子', minutes: 2, care: 1, result: '江风不小。你把盒子托平，长椅越来越近。', warmth: 1, note: '沿江把求婚急件护到长椅旁' },
            { label: '先看一眼长椅旁有没有人在等', minutes: 2, result: '长椅边有人在搓手。你放慢脚步，没有喊出声。', warmth: 2, note: '先确认江畔长椅旁有人在等' },
          ]
          : old
            ? [
              { label: '跟路过的街坊问一声楼栋', minutes: 2, result: '对方抬手指了指：「再往里，左手那栋。」你道了谢。', warmth: 1, note: '向街坊问了路' },
              { label: '绕开晾衣架，从树影里穿过去', minutes: 1, risk: 0.2, result: '衣服上的水滴偶尔落下来。你护着餐箱，一步一步走稳。', warmth: 1, note: '穿过了晾衣架和树影' },
              { label: '走楼梯，听听楼道里的生活声', minutes: 3, result: '有人在炒菜，有人在喊孩子回家。这栋楼是活的。', warmth: 2, note: '走楼梯听了一路生活声' },
            ]
            : [
              { label: '在门岗登记，跟保安打个招呼', minutes: 2, result: '保安看了眼单号，抬杆放行。「电梯在右手。」', warmth: 1, note: '在门岗登了记' },
              { label: '等电梯，顺便整理一下餐袋', minutes: 2, care: 1, result: '电梯镜面里，你看见自己把袋子又扶正了一次。', warmth: 1, note: '等电梯时整理了餐袋' },
              { label: hotel ? '跟前台核对房号再上楼' : '走消防通道，给电梯让给老人', minutes: hotel ? 2 : 4, care: hotel ? 1 : 0, result: hotel ? '前台看了眼房号，抬手指向电梯：「十二层右转。」' : '楼道灯一盏盏亮。你出了汗，东西还是稳的。', warmth: 2, note: hotel ? '在酒店前台核对了房号' : '把电梯让给了老人' },
            ],
    ...riderBeatBase(s),
  };
}

function customerTalk(s: JourneyState): { title: string; text: string; choices: Choice[] } {
  const o = s.current!;
  const story = o.storyId ? ERRAND_STORY[o.storyId] : null;
  if (story) {
    const talk = story.sequelHome && story.setsFlag && s.storyFlags.includes(story.setsFlag) ? story.sequelHome : story.home;
    return {
      title: talk.title,
      text: talk.text.replaceAll('{customer}', o.customer),
      choices: withStoryCare(talk.choices.map((c) => ({ ...c, label: c.label.replaceAll('{customer}', o.customer), result: c.result.replaceAll('{customer}', o.customer) }))),
    };
  }
  const scene = customerSceneOf(o.buildingId);
  const place = `${journeyBuilding(o.buildingId).name} ${o.room}`;
  const arc = o.regularId ? REGULAR_ARC[o.regularId] : null;
  if (arc) {
    const visits = s.regularVisits[o.regularId!] ?? 0;
    const ch = arc.chapters[Math.min(visits, arc.chapters.length - 1)];
    return {
      title: ch.title,
      text: fill(s, ch.text),
      choices: ch.choices.map((c) => ({ ...c, label: fill(s, c.label), result: fill(s, c.result), note: c.note ? fill(s, c.note) : c.note })),
    };
  }
  const regular = o.regularId ? REGULAR[o.regularId] : null;
  if (regular) {
    return {
      title: '慢慢熟起来的人',
      text: `你到了 ${place}。门里透出暖光。${regular.name}看见你，像看见一位慢慢熟起来的人。「又是你们站啊。${o.dish}还热着吧？」`,
      choices: [
        { label: '把餐稳稳递过去，问一句今天还好吗', result: `${regular.name}接过袋子，笑着说还好。临关门前又补了一句：「路上慢点。」`, warmth: 3, note: `和常客${regular.name}说了两句话` },
        { label: '按备注把餐交到对方手里', result: `你按「${o.note}」做了。${regular.name}点点头，像把这份小心收下了。`, warmth: 2, note: '按备注把餐交给了常客' },
      ],
    };
  }
  if (scene === 'customer_office') {
    return {
      title: '工位旁的交接',
      text: `你到了 ${place}。${o.customer}从屏幕前抬起头：「来了？我还在改一版东西。${o.dish}放这边就好，谢谢你跑一趟。」`,
      choices: [
        { label: '把餐放到对方手边，提醒趁热', minutes: 1, care: 1, result: `${o.customer}把电脑往旁边挪了挪：「正好饿了。你们站挺准时。」`, warmth: 2, note: '在工位旁把热饭交到客户手里' },
        { label: '按备注放在前台，再发消息', result: `你按「${o.note}」放好，拍了张照。对方回：「收到，马上过来。」`, warmth: 2, note: '按备注在前台完成了交接' },
        { label: '多问一句要不要帮忙拆开餐袋', result: `${o.customer}愣了一下：「不用啦，你也早点去下一单。」`, warmth: 3, note: '多问了一句要不要帮忙' },
      ],
    };
  }
  if (scene === 'customer_dorm') {
    return {
      title: '宿舍楼门口',
      text: `你到了 ${place}。${o.customer}小跑着过来，书包还挎在肩上：「不好意思让你等！${o.dish}是我的，对吧？」`,
      choices: [
        { label: '核对名字，把餐递过去', minutes: 1, care: 1, result: `${o.customer}接过袋子，眼睛亮了一下：「还热着，晚上有救了。」`, warmth: 2, note: '在宿舍楼门口把餐交给了学生' },
        { label: '按备注把吸管和餐巾一起给齐', result: `你按「${o.note}」检查了一遍。${o.customer}连声道谢，说下次还点你们站。`, warmth: 2, note: '按备注把学生的餐交齐了' },
        { label: '提醒一句汤别洒，慢慢走', result: `${o.customer}把袋子抱稳：「好，我慢慢走。」`, warmth: 3, note: '提醒学生把汤端稳' },
      ],
    };
  }
  if (scene === 'customer_villa') {
    return {
      title: '入户玄关',
      text: `你到了 ${place}。木门打开，玄关的灯是暖的。${o.customer}换了拖鞋站在门口：「辛苦了。${o.dish}请递给我就好。」`,
      choices: [
        { label: '在玄关把餐稳稳递过去', result: `${o.customer}接过袋子，轻声道谢。门关上之前，又说了句路上小心。`, warmth: 2, note: '在洋房玄关完成了交接' },
        { label: '按备注把餐放在鞋柜旁', result: `你按「${o.note}」放好。门里应了一声，像把这份小心收下了。`, warmth: 2, note: '按备注把餐放在了玄关' },
        { label: '多问一句要不要帮忙放到餐桌上', result: `${o.customer}笑了：「不用啦，你也早点歇。」`, warmth: 3, note: '多问了一句要不要帮忙' },
      ],
    };
  }
  if (o.customerPhotoId === 'customer_elder') {
    return {
      title: '门开了一条缝',
      text: `你到了 ${place}。${o.customer}扶着门框慢慢探出头：「后生仔，是我的饭到了吧？${o.dish}还热不热？」`,
      choices: [
        { label: '把餐递到对方手里，提醒慢点拿', minutes: 1, care: 1, result: `${o.customer}接稳了，笑出眼角纹：「热乎的，正好。」`, warmth: 3, note: '把热饭交到了老人家手里' },
        { label: '按备注把餐放好，再大声说一句', result: `你按「${o.note}」做了。${o.customer}应得很清楚：「听见了，谢谢你。」`, warmth: 2, note: '按备注完成了和老人家的交接' },
        { label: '多问一句要不要帮忙放到桌上', minutes: 2, care: 1, result: `${o.customer}摆摆手：「不用不用，你也早点吃饭。」`, warmth: 3, note: '多问了老人家要不要帮忙' },
      ],
    };
  }
  return {
    title: '家门口',
    text: `你到了 ${place}。屋里有灯光，也有饭点前的安静。${o.customer}打开门：「来了？${o.dish}我等一会儿了。」备注还写着：${bareNote(o.note)}`,
    choices: [
      { label: '轻声打招呼，把餐稳稳递过去', minutes: 1, result: `${o.customer}接过还热着的袋子，说了声谢谢。这一声很轻，却刚好够暖。`, warmth: 2, note: '把热饭交到了对方手里' },
      { label: '按备注把餐放好，再轻声说一句', minutes: 1, care: 1, result: `你按「${o.note}」做了。门里应了一声，像把这份小心收下了。`, warmth: 2, note: '按备注完成了交接' },
      { label: '多问一句：还需要帮忙放到桌上吗', minutes: 2, care: 1, result: `${o.customer}愣了一下，笑了。「不用啦，你也早点歇。」有时一句多余的关心，刚刚好。`, warmth: 3, note: '多问了一句要不要帮忙' },
    ],
  };
}

function homeBeat(s: JourneyState): Beat {
  const o = s.current!;
  const raw = customerTalk(s);
  const generic = !o.storyId && !o.regularId && !orderIsHotFood(o);
  const talk = generic ? { title: raw.title, text: coolText(raw.text), choices: coolChoices(raw.choices) } : raw;
  return {
    stage: 'home',
    scene: customerSceneOf(o.buildingId),
    speakerId: o.customerPhotoId,
    speakerName: o.customer,
    speakerRole: customerRoleLabel(o.customer, o.buildingId),
    title: talk.title,
    text: talk.text,
    choices: talk.choices,
    leftId: riderOf(s).photoId,
    rightId: o.customerPhotoId,
  };
}

function eventMatches(s: JourneyState, ev: JourneyEvent, stage: JourneyEventStage): boolean {
  if (ev.stage !== stage) return false;
  if (s.usedEvents.includes(ev.id)) return false;
  const o = s.current;
  if (!o) return false;
  if (ev.shopScenes && !ev.shopScenes.includes(shopSceneOf(o.merchantId))) return false;
  if (ev.customerScenes && !ev.customerScenes.includes(customerSceneOf(o.buildingId))) return false;
  if (ev.customerPhotos && !(ev.customerPhotos as string[]).includes(o.customerPhotoId)) return false;
  // 居家小区一进门就是老张的门岗，不再接一段同样是老张的登记事件。
  if (stage === 'community' && ev.speaker === 'guard' && isResidentialScene(customerSceneOf(o.buildingId))) return false;
  if (ev.periods && (s.period === 'noon' || s.period === 'evening') && !ev.periods.includes(s.period)) return false;
  if (ev.weather && !ev.weather.includes(currentWeather(s))) return false;
  if (ev.noteIncludes && !o.note.includes(ev.noteIncludes)) return false;
  return true;
}

export function pickJourneyEvent(s: JourneyState, stage: JourneyEventStage): JourneyEvent | null {
  const all = JOURNEY_EVENTS.filter((ev) => eventMatches(s, ev, stage));
  if (!all.length) return null;
  const fresh = all.filter((ev) => !s.seenEvents.includes(ev.id));
  const pool = fresh.length ? fresh : all;
  if (s.current?.kind === 'special' && stage === 'home') return null;
  // 熟客有自己的故事，门口不再插别的小状况。
  if (s.current?.regularId && stage === 'home') return null;
  const homeScene = s.current ? customerSceneOf(s.current.buildingId) : null;
  if (stage === 'home' && (homeScene === 'customer_home' || homeScene === 'customer_villa') && s.delivered < 4 && !s.usedEvents.includes('shower')) {
    const shower = pool.find((ev) => ev.id === 'shower');
    if (shower) return shower;
  }
  if (stage === 'shop' && s.current?.note.includes('小猫') && !s.usedEvents.includes('kitten_draw')) {
    const kitten = all.find((ev) => ev.id === 'kitten_draw');
    if (kitten) return kitten;
  }
  if (stage === 'street' && currentWeather(s) === 'rain' && !s.usedEvents.includes('rain_ride')) {
    const rain = pool.find((ev) => ev.id === 'rain_ride');
    if (rain) return rain;
  }
  if (stage === 'shop' && currentWeather(s) === 'rain' && !s.usedEvents.includes('shop_towel')) {
    const towel = pool.find((ev) => ev.id === 'shop_towel');
    if (towel && rand(s) < 0.72) return towel;
  }
  // 这一类都见过了就少插一点，免得同一件事反复发生。
  if (rand(s) > (fresh.length ? 0.74 : 0.35)) return null;
  const ranked = [...pool].sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));
  const top = ranked[0];
  if ((top.priority ?? 0) >= 70 && rand(s) < 0.7) return top;
  return pick(s, pool);
}

function eventBeat(s: JourneyState, ev: JourneyEvent): Beat {
  const o = s.current!;
  const m = journeyMerchant(o.merchantId);
  const r = riderOf(s);
  const speakerIsOwner = ev.speaker === 'merchant';
  const speakerIsCustomer = ev.speaker === 'customer';
  const speakerIsGuard = ev.speaker === 'guard';
  const speakerId = speakerIsOwner ? ownerPhotoOf(m.id) : speakerIsCustomer ? o.customerPhotoId : speakerIsGuard ? GUARD_PHOTO : r.photoId;
  const speakerName = speakerIsOwner ? m.owner.name : speakerIsCustomer ? o.customer : speakerIsGuard ? GUARD_NAME : r.name;
  const speakerRole = speakerIsOwner ? ownerRoleLabel(m.id) : speakerIsCustomer ? customerRoleLabel(o.customer, o.buildingId) : speakerIsGuard ? GUARD_ROLE : r.role;
  const scene: SceneId = ev.stage === 'shop'
    ? shopSceneOf(m.id)
    : ev.stage === 'home'
      ? customerSceneOf(o.buildingId)
      : ev.stage === 'community'
        ? communityScene(o.buildingId)
        : streetScene(s.period, currentWeather(s));
  const rightId = ev.stage === 'shop' ? ownerPhotoOf(m.id) : ev.stage === 'home' ? o.customerPhotoId : speakerIsGuard || ev.stage === 'community' && isResidentialScene(customerSceneOf(o.buildingId)) ? GUARD_PHOTO : null;
  return {
    stage: ev.stage,
    scene,
    speakerId,
    speakerName,
    speakerRole,
    title: ev.title,
    text: orderIsHotFood(o) ? fill(s, ev.text) : coolText(fill(s, ev.text)),
    choices: (() => {
      const cs = ev.choices.map((c) => ({ ...c, label: fill(s, c.label), result: fill(s, c.result), note: c.note ? fill(s, c.note) : c.note }));
      return orderIsHotFood(o) ? cs : coolChoices(cs);
    })(),
    leftId: r.photoId,
    rightId,
    eventTag: ev.tag,
    eventId: ev.id,
  };
}

function maybeEventBeat(s: JourneyState, stage: JourneyEventStage): Beat | null {
  const ev = pickJourneyEvent(s, stage);
  if (!ev) return null;
  s.usedEvents.push(ev.id);
  if (!s.seenEvents.includes(ev.id)) s.seenEvents.push(ev.id);
  return eventBeat(s, ev);
}

function enterStreet(s: JourneyState) {
  s.stage = 'street';
  const beats = [streetBeat(s)];
  const extra = maybeEventBeat(s, 'street');
  if (extra) beats.push(extra);
  setBeats(s, beats);
}

function enterShop(s: JourneyState) {
  s.stage = 'shop';
  const beats = [shopBeat(s)];
  const extra = maybeEventBeat(s, 'shop');
  if (extra) beats.push(extra);
  setBeats(s, beats);
  const merchant = journeyMerchant(s.current!.merchantId);
  s.merchantVisits[merchant.id] = (s.merchantVisits[merchant.id] ?? 0) + 1;
  if (!s.shops.includes(merchant.name)) s.shops.push(merchant.name);
  s.album = unlockAlbum(s.album, ownerPhotoOf(merchant.id), `在${merchant.name}取过一单`);
}

function enterCommunity(s: JourneyState) {
  s.stage = 'community';
  const beats = [communityBeat(s)];
  const extra = maybeEventBeat(s, 'community');
  if (extra) beats.push(extra);
  setBeats(s, beats);
  if (isResidentialScene(customerSceneOf(s.current!.buildingId))) {
    s.album = unlockAlbum(s.album, GUARD_PHOTO, '在小区门岗遇见了保安大叔老张');
  }
}

function enterHome(s: JourneyState) {
  s.stage = 'home';
  const extra = maybeEventBeat(s, 'home');
  setBeats(s, extra ? [extra] : [homeBeat(s)]);
  const o = s.current!;
  s.album = unlockAlbum(s.album, o.customerPhotoId, `把${o.dish}送到了${o.customer}手里`);
}

function districtOf(buildingId: string): string {
  const b = journeyBuilding(buildingId);
  return DISTRICT[b.district]?.name ?? b.district;
}

function nextAfterChoice(s: JourneyState): JourneyState {
  if (s.beatQueue.length) {
    s.beat = s.beatQueue.shift() ?? null;
    return s;
  }
  if (s.stage === 'street') { enterShop(s); return s; }
  if (s.stage === 'shop') { enterCommunity(s); return s; }
  if (s.stage === 'community') { enterHome(s); return s; }
  if (s.stage === 'home') return finishDelivery(s);
  return s;
}

function finishDelivery(s: JourneyState): JourneyState {
  const o = s.current!;
  s.delivered++;
  if (o.regularId && !s.met.includes(o.regularId)) s.met.push(o.regularId);
  if (o.regularId) s.regularVisits[o.regularId] = (s.regularVisits[o.regularId] ?? 0) + 1;
  if (!s.homes.includes(journeyBuilding(o.buildingId).name)) s.homes.push(journeyBuilding(o.buildingId).name);
  const story = o.storyId ? ERRAND_STORY[o.storyId] : null;
  if (story?.setsFlag && !s.storyFlags.includes(story.setsFlag)) s.storyFlags.push(story.setsFlag);
  if (story?.setsFlag) {
    s.album = unlockAlbum(s.album, o.customerPhotoId, story.home.title);
    s.album = unlockAlbum(s.album, ownerPhotoOf(o.merchantId), story.shop.title);
  }
  s.current = null;
  s.stage = 'station';
  s.beatQueue = [];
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
  n.todayStats.warmth += c.warmth ?? 0;
  if (n.current) applyChoice(n, c);
  if (n.current && c.note) {
    n.today.push({
      day: n.day, orderId: n.current.id,
      merchant: journeyMerchant(n.current.merchantId).name,
      building: journeyBuilding(n.current.buildingId).name,
      dish: n.current.dish, rider: riderOf(n).name,
      moment: c.note, warmth: c.warmth ?? 0,
    });
  }
  if (n.current && n.stage === 'home' && !n.beatQueue.length) {
    const rating = rateDelivery(n);
    n.pendingResult += `\n\n${rating.line}`;
    const goal = checkGoal(n);
    if (goal) n.pendingResult += `\n${goal}`;
  } else if (n.current) {
    const goal = checkGoal(n);
    if (goal) n.pendingResult += `\n\n${goal}`;
  }
  return n;
}

function roundQuality(q: number): number {
  return Math.max(20, Math.round(q * 10) / 10);
}

/** 这一步花的时间让餐变凉；颠簸可能洒；用心的选择攒好评。 */
function applyChoice(n: JourneyState, c: Choice) {
  const o = n.current!;
  const skill = riderSkill(n);
  const tired = riderRuns(n, n.riderId) > riderMaxStamina(n, n.riderId);
  let minutes = c.minutes ?? 2;
  if (skill === 'shortcut' && (c.risk ?? 0) > 0) minutes = Math.max(0, minutes - 1);
  let loss = minutes * qualityLossPerMinute({ thermo: n.upgrades.includes('thermo'), tired });
  const raining = currentWeather(n) === 'rain' && n.stage === 'street';
  if (raining && !n.upgrades.includes('raincover')) loss += minutes * (skill === 'steady' ? 0.3 : 0.8);
  o.quality = roundQuality(o.quality - loss);
  o.care += c.care ?? 0;
  o.warmth += c.warmth ?? 0;
  const risk = c.risk ?? 0;
  if (risk > 0) {
    const safe = n.upgrades.includes('mount') || skill === 'shortcut' || skill === 'steady';
    const roll = rand(n);
    if (!safe && roll < risk) {
      o.spilled = true;
      o.quality = Math.max(20, o.quality - 15);
      n.pendingResult += '\n（路上颠了一下，袋子里洒出来一点。）';
    } else if (safe && roll < risk) {
      n.pendingResult += skill === 'shortcut' ? '\n（这段路小满熟，一点没颠。）' : skill === 'steady' ? '\n（车把稳稳的，一滴没洒。）' : '\n（导航提前提醒了坑洼，一点没颠。）';
    }
  }
}

function rateDelivery(n: JourneyState): Rating {
  const o = n.current!;
  const skill = riderSkill(n);
  const bonus = skill === 'careful' && o.kind === 'special' ? 1 : 0;
  const stars = starsFor(o.quality, o.care, !!o.spilled, bonus);
  const pay = orderPay(o);
  let tip = stars >= 5 ? 3 + Math.floor(rand(n) * 6) : stars === 4 ? 1 + Math.floor(rand(n) * 3) : 0;
  if (skill === 'charm' && tip > 0) tip = Math.round(tip * 1.5);
  n.streak = nextStreak(n.streak, stars);
  n.bestStreak = Math.max(n.bestStreak, n.streak);
  const bonusTip = streakTip(n.streak, stars);
  tip += bonusTip;
  const met = orderWishMet(o);
  if (met) {
    tip += WISH_TIP + (n.upgrades.includes('cards') ? 3 : 0);
    n.warmth += WISH_WARMTH;
    n.wishes++;
  }
  let line = `顾客评价 ${starText(stars)} · 配送费 ¥${pay}${tip ? ` · 小费 ¥${tip}` : ''}`;
  if (o.wish) line += met ? `\n心意「${WISH[o.wish].name}」达成，对方特意多给了小费。` : `\n心意「${WISH[o.wish].name}」没赶上：${WISH[o.wish].missed}。`;
  if (bonusTip) line += `\n连续 ${n.streak} 个五星，小费多了 ¥${bonusTip}。`;
  const rating: Rating = { stars, pay, tip, quality: Math.round(o.quality), spilled: !!o.spilled, wish: o.wish ? met : undefined, line };
  n.lastRating = rating;
  n.money += pay + tip;
  n.stars.push(stars);
  const t = n.todayStats;
  t.income += pay + tip;
  t.stars.push(stars);
  if (o.kind === 'special') t.specials++;
  if (met) { t.wishes++; t.warmth += WISH_WARMTH; }
  if (o.regularId) { t.regulars++; t.regularIds.push(o.regularId); }
  if (o.spilled) t.spills++;
  if (currentWeather(n) === 'rain') t.rainDeliveries++;
  const d = districtOf(o.buildingId);
  if (!t.districts.includes(d)) t.districts.push(d);
  return rating;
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
  n.beatQueue = [];
  n.pendingResult = null;
  n.journal.push(...n.today);
  return n;
}

export function nextJourneyDay(s: JourneyState): JourneyState {
  const n = clone(s);
  if (n.day >= JOURNEY_DAYS) {
    n.stage = 'ending';
    const ending = pickEnding({
      avgStars: n.stars.length ? n.stars.reduce((a, b) => a + b, 0) / n.stars.length : 0,
      delivered: n.delivered,
      warmth: n.warmth,
      familiarRegulars: Object.values(n.regularVisits).filter((v) => v >= 3).length,
      upgrades: n.upgrades.length,
      money: n.money,
      wishes: n.wishes,
    });
    n.ending = ending.title;
    n.endingText = ending.text;
    return n;
  }
  n.day++;
  n.period = 'morning';
  n.today = [];
  n.orders = [];
  n.current = null;
  n.stage = 'station';
  n.beatQueue = [];
  n.usedEvents = [];
  n.weatherNoon = rollWeather(n, 'noon');
  n.weatherEvening = rollWeather(n, 'evening');
  n.runs = {};
  n.todayStats = emptyToday();
  n.lastRating = null;
  n.goal = rollGoal(n);
  unlockRiders(n);
  n.beat = stationBeat(n);
  return n;
}

export function serializeJourney(s: JourneyState): string { return JSON.stringify(s); }
export function deserializeJourney(json: string): JourneyState | null {
  try {
    const s = JSON.parse(json) as JourneyState;
    if (!s || !Array.isArray(s.riders)) return null;
    if (s.version === 4) s.version = JOURNEY_VERSION; // 旧存档补上新字段继续玩
    if (s.version !== JOURNEY_VERSION) return null;
    s.today ??= [];
    s.journal ??= [];
    s.met ??= [];
    s.streets ??= [];
    s.shops ??= [];
    s.homes ??= [];
    s.usedEvents ??= [];
    s.seenEvents ??= [...s.usedEvents];
    s.streak ??= 0;
    s.bestStreak ??= 0;
    s.wishes ??= 0;
    s.beatQueue ??= [];
    s.album ??= [];
    s.storyFlags ??= [];
    s.weatherNoon ??= 'clear';
    s.weatherEvening ??= 'rain';
    s.money ??= 0;
    s.stars ??= [];
    s.upgrades ??= [];
    s.goal ??= null;
    s.goalsDone ??= 0;
    s.runs ??= {};
    s.regularVisits ??= {};
    s.merchantVisits ??= {};
    s.todayStats = { ...emptyToday(), ...s.todayStats };
    s.lastRating ??= null;
    s.endingText ??= null;
    for (const o of [...(s.orders ?? []), ...(s.current ? [s.current] : [])]) {
      o.quality ??= 100;
      o.care ??= 0;
      o.warmth ??= 0;
    }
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

/** 小馆和烧烤摊出的是热菜，其余是饮品、轻食或物品。 */
export function orderIsHotFood(order: JourneyOrder): boolean {
  if (order.kind !== 'food') return false;
  const scene = shopSceneOf(order.merchantId);
  return scene === 'shop_noodle' || scene === 'shop_bbq' || order.merchantId === 'm_bento';
}

const COOL_WORDS: Array<[string, string]> = [
  ['还热不热', '还好不好'], ['亲手递热饭', '亲手递上'], ['递上热饭', '递上餐'], ['热饭', '餐'], ['趁热吃', '早点吃'], ['趁热', '趁新鲜'],
  ['还热着的', '完好的'], ['还热着', '还新鲜'], ['还热乎', '还新鲜'], ['热乎的', '新鲜的'], ['还烫手的', '刚做好的'],
  ['小心烫', '慢慢吃'], ['餐还是热的', '餐还好好的'], ['温度也还在', '东西也完好'],
];
/** 通用事件写的是热饭；送饮品、沙拉、花束和药品时换成不带温度的说法。 */
function coolText(text: string): string {
  return COOL_WORDS.reduce((t, [a, b]) => t.replaceAll(a, b), text);
}
function coolChoices(choices: Choice[]): Choice[] {
  return choices.map((c) => ({ ...c, label: coolText(c.label), result: coolText(c.result), note: c.note ? coolText(c.note) : c.note }));
}

const CAREFUL_WORDS = /核对|确认|护|封|放稳|稳稳|按备注|单独|托/;
/** 急件故事里的选项没写用心程度时，按动作补上：核对、护好、按备注这类算用心。 */
function withStoryCare(choices: Choice[]): Choice[] {
  return choices.map((c) => (c.care === undefined && CAREFUL_WORDS.test(c.label) ? { ...c, care: 1 } : c));
}

export function orderShopScene(order: JourneyOrder): ShopSceneId {
  return shopSceneOf(order.merchantId);
}

export function orderCustomerScene(order: JourneyOrder): CustomerSceneId {
  return customerSceneOf(order.buildingId);
}

export { DISTRICT, JOURNEY_EVENT };
export { ALBUM_PEOPLE, albumPersonOf } from './album';
