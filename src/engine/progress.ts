/**
 * 沉浸配送的经营层：骑手特长与体力、站里添置、每日小目标、评价与小费、结局。
 * 这里只放规则和数值，剧情文字在 content/ 里。
 */

export type RiderSkill = 'allround' | 'shortcut' | 'steady' | 'charm' | 'careful';

export interface RiderSkillDef {
  name: string;
  desc: string;
}

export const RIDER_SKILL: Record<RiderSkill, RiderSkillDef> = {
  allround: { name: '站长', desc: '体力多一格，什么单都能接。' },
  shortcut: { name: '老街活地图', desc: '抄近道不会颠，路上还能省一点时间。' },
  steady: { name: '稳', desc: '下雨、颠簸都不洒，餐品在雨里掉温更少。' },
  charm: { name: '嘴甜', desc: '顾客更愿意给小费，小费多五成。' },
  careful: { name: '细心', desc: '每单都更用心；特别急件好评更高。' },
};

export const RIDER_BASE: Record<string, { skill: RiderSkill; stamina: number }> = {
  me: { skill: 'allround', stamina: 3 },
  xiaoman: { skill: 'shortcut', stamina: 2 },
  daliu: { skill: 'steady', stamina: 2 },
  azhen: { skill: 'charm', stamina: 2 },
  laosun: { skill: 'careful', stamina: 2 },
};

export function riderSkillOf(riderId: string): RiderSkill {
  return RIDER_BASE[riderId]?.skill ?? 'allround';
}

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  price: number;
  desc: string;
  flavor: string;
}

export type UpgradeId = 'thermo' | 'raincover' | 'mount' | 'battery' | 'sign';

export const UPGRADES: UpgradeDef[] = [
  { id: 'raincover', name: '防水雨罩', price: 40, desc: '下雨天餐箱不进水，雨里不再额外掉温。', flavor: '老孙说，雨罩要买厚一点的，薄的一年就脆。' },
  { id: 'mount', name: '手机导航支架', price: 50, desc: '抄近道、赶路都不会颠洒。', flavor: '小满嘴上说不用导航，装好以后天天夸它。' },
  { id: 'thermo', name: '加厚保温箱', price: 70, desc: '路上掉温慢四成，绕一点路也还是热的。', flavor: '箱盖内侧贴着老周写的四个字：趁热送到。' },
  { id: 'battery', name: '备用电池', price: 90, desc: '每位骑手每天多跑一单不累。', flavor: '换电柜前排队的时间，终于可以拿来喝口水。' },
  { id: 'sign', name: '新门头招牌', price: 120, desc: '站点更显眼，每一班墙上多一张单。', flavor: '何姨路过时抬头看了半天：「这字写得精神。」' },
];

export const UPGRADE: Record<UpgradeId, UpgradeDef> = Object.fromEntries(UPGRADES.map((u) => [u.id, u])) as Record<UpgradeId, UpgradeDef>;

export function maxStamina(riderId: string, upgrades: string[]): number {
  return (RIDER_BASE[riderId]?.stamina ?? 2) + (upgrades.includes('battery') ? 1 : 0);
}

/** 一分钟掉多少品相。保温箱慢四成；骑手累了掉得更快。 */
export function qualityLossPerMinute(opts: { thermo: boolean; tired: boolean }): number {
  let rate = 2.2;
  if (opts.thermo) rate *= 0.6;
  if (opts.tired) rate *= 1.35;
  return rate;
}

export interface Rating {
  stars: number;
  pay: number;
  tip: number;
  quality: number;
  spilled: boolean;
  line: string;
}

export function starsFor(quality: number, care: number, spilled: boolean, bonus = 0): number {
  let stars = quality >= 88 ? 5 : quality >= 75 ? 4 : quality >= 58 ? 3 : 2;
  if (care >= 2) stars += 1;
  if (spilled) stars -= 1;
  stars += bonus;
  return Math.max(1, Math.min(5, stars));
}

export function starText(stars: number): string {
  return '★'.repeat(stars) + '☆'.repeat(5 - stars);
}

/** 热菜用「刚出锅」这类说法；饮品、花束、药品等用不带温度的说法。 */
export function qualityLabel(q: number, kind: 'hot' | 'item' = 'hot'): string {
  if (kind === 'hot') {
    if (q >= 88) return '刚出锅';
    if (q >= 75) return '还热乎';
    if (q >= 58) return '温的';
    return '凉了些';
  }
  if (q >= 88) return '完好如初';
  if (q >= 75) return '状态不错';
  if (q >= 58) return '有点走样';
  return '不太好了';
}

export type GoalId = 'stars3' | 'special2' | 'regular' | 'nospill' | 'rain' | 'districts3' | 'warm10';

export interface GoalDef {
  id: GoalId;
  title: string;
  desc: string;
  reward: number;
  needsRain?: boolean;
}

export const GOALS: GoalDef[] = [
  { id: 'stars3', title: '三个五星', desc: '今天拿到 3 个五星好评。', reward: 25 },
  { id: 'special2', title: '急件能手', desc: '今天送完 2 单特别急件。', reward: 25 },
  { id: 'regular', title: '看看老熟人', desc: '今天给一位熟客送一单。', reward: 20 },
  { id: 'nospill', title: '一滴不洒', desc: '今天送满 3 单，一单都没洒。', reward: 20 },
  { id: 'rain', title: '雨里也送到', desc: '下雨的那一班送达一单。', reward: 20, needsRain: true },
  { id: 'districts3', title: '跑遍临江', desc: '今天去过 3 个不同片区。', reward: 25 },
  { id: 'warm10', title: '暖心的一天', desc: '今天攒下 10 点暖意。', reward: 20 },
];

export const GOAL: Record<GoalId, GoalDef> = Object.fromEntries(GOALS.map((g) => [g.id, g])) as Record<GoalId, GoalDef>;

export interface DailyGoal {
  id: GoalId;
  done: boolean;
}

export interface GoalProgress {
  stars5: number;
  specials: number;
  regulars: number;
  delivered: number;
  spills: number;
  rainDeliveries: number;
  districts: number;
  warmth: number;
}

export function goalProgress(id: GoalId, p: GoalProgress): { now: number; need: number } {
  switch (id) {
    case 'stars3': return { now: p.stars5, need: 3 };
    case 'special2': return { now: p.specials, need: 2 };
    case 'regular': return { now: p.regulars, need: 1 };
    case 'nospill': return { now: p.spills ? 0 : p.delivered, need: 3 };
    case 'rain': return { now: p.rainDeliveries, need: 1 };
    case 'districts3': return { now: p.districts, need: 3 };
    case 'warm10': return { now: p.warmth, need: 10 };
  }
}

export interface EndingDef {
  id: string;
  title: string;
  text: string;
}

export const JOURNEY_ENDINGS: Record<string, EndingDef> = {
  five_star: {
    id: 'five_star',
    title: '临江五星小站',
    text: '七天下来，平台上的评价几乎全是五颗星。老周把手机举得老远，一条一条念给大家听。念到「汤还是烫的」那条，他停下来，说这句最好。',
  },
  remembered: {
    id: 'remembered',
    title: '这座城记得你',
    text: '你没有跑得最快，可这七天里，你多等过的两分钟、多问过的一句话，都被人记住了。最后一晚，桂姨的糖水铺多留了一碗，说是给配送站那个孩子的。',
  },
  familiar: {
    id: 'familiar',
    title: '慢慢熟起来的街',
    text: '有好几扇门，现在不用看门牌也认得了。有人会提前把门开好，有人会在备注里写「还是你来吗」。老街不大，熟起来的人多了，就像多了几盏灯。',
  },
  renewed: {
    id: 'renewed',
    title: '小站焕然一新',
    text: '新招牌、新保温箱、每辆车上的导航支架。小站换了模样，老周却还是习惯坐在门口那把旧椅子上，看你们一辆一辆骑出去。',
  },
  saved: {
    id: 'saved',
    title: '攒下了一笔小钱',
    text: '你把这七天的配送费和小费数了两遍。不算多，够给站里添一台新风扇，也够给家里打个电话说一句：这边挺好的。',
  },
  steady: {
    id: 'steady',
    title: '把热饭送到门口',
    text: '你在临江市慢慢走了七天。没有什么大事，只是把一份又一份热饭，稳稳地交到了别人手里。明天，墙上还会有新的单。',
  },
};

export interface EndingInput {
  avgStars: number;
  delivered: number;
  warmth: number;
  familiarRegulars: number;
  upgrades: number;
  money: number;
}

export function pickEnding(x: EndingInput): EndingDef {
  if (x.familiarRegulars >= 2) return JOURNEY_ENDINGS.familiar;
  if (x.delivered >= 20 && x.avgStars >= 4.6) return JOURNEY_ENDINGS.five_star;
  if (x.delivered >= 10 && x.warmth / x.delivered >= 13) return JOURNEY_ENDINGS.remembered;
  if (x.upgrades >= 4) return JOURNEY_ENDINGS.renewed;
  if (x.money >= 300) return JOURNEY_ENDINGS.saved;
  return JOURNEY_ENDINGS.steady;
}
