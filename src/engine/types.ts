// 《外卖员》核心类型。引擎纯数据，不碰 DOM。
export type DistrictId = 'laojie' | 'jinrong' | 'cuihu' | 'xincun' | 'daxue';
export type BuildingKind = 'qilou' | 'office' | 'residence' | 'village' | 'campus';
export type Weather = 'sunny' | 'drizzle' | 'storm' | 'heat' | 'typhoon';
export type ShiftId = 'lunch' | 'dinner';
export type VehicleId = 'walk' | 'bike' | 'ebike' | 'ebikeOwn' | 'ebikePro';
export type TraitId =
  | 'veteran' // 老江湖：进楼快
  | 'sweet' // 嘴甜：小费多、好评多
  | 'hasty' // 急性子：骑得快，安全差
  | 'honest' // 老实：从不拿错餐
  | 'tough' // 体力好：体力消耗少
  | 'lost' // 路痴：前几天找楼慢
  | 'student' // 学生兼职：只跑晚班
  | 'local' // 本地通：老街/新村快
  | 'gentle'; // 好脾气：心情稳
export type Emotion = 'neutral' | 'happy' | 'sad' | 'surprised' | 'angry' | 'shy';

export type TileKind = 'road' | 'alley' | 'walk' | 'ground' | 'water' | 'bridge' | 'lot' | 'tree';

export interface PortraitSpec {
  skin: string;
  face: 'round' | 'oval' | 'square' | 'long';
  hair: 'short' | 'buzz' | 'bob' | 'long' | 'bun' | 'ponytail' | 'bald' | 'curly' | 'side' | 'twin';
  hairColor: string;
  eyes: 'dot' | 'line' | 'round' | 'sleepy';
  glasses?: boolean;
  extras?: Array<'beard' | 'stubble' | 'wrinkles' | 'mole' | 'freckles' | 'earring' | 'bandage' | 'sweat'>;
  outfit: 'rider' | 'shirt' | 'apron' | 'uniform' | 'hoodie' | 'suit' | 'tee' | 'cardigan' | 'pajama';
  outfitColor: string;
  hat?: 'helmet' | 'chef' | 'cap' | 'guard' | 'band' | 'straw';
  hatColor?: string;
  bg: string;
  age?: 'kid' | 'young' | 'mid' | 'old';
}

export interface Character {
  id: string;
  name: string;
  role: string; // 一句身份
  portrait: PortraitSpec;
}

export interface Place {
  id: string;
  name: string;
  district: DistrictId;
  type: 'merchant' | 'building' | 'swap' | 'station';
  x: number;
  y: number;
  w: number;
  h: number;
  door: { x: number; y: number };
}

export interface MerchantDef {
  id: string;
  name: string;
  district: DistrictId;
  dishes: string[];
  prep: number; // 基础出餐分钟
  owner: Character;
  color: string; // 招牌色
}

export interface BuildingDef {
  id: string;
  name: string;
  district: DistrictId;
  kind: BuildingKind;
  floors: number;
}

export interface RiderDef {
  id: string;
  name: string;
  age: number;
  bio: string;
  quote: string;
  traits: TraitId[];
  portrait: PortraitSpec;
  helmet: string; // 头盔颜色（地图小人）
  signFee: number;
  minDay: number;
}

export interface GearDef {
  id: string;
  name: string;
  desc: string;
  price: number;
  slot: 'vehicle' | 'box' | 'rain' | 'helmet' | 'team';
  vehicle?: VehicleId;
  box?: number;
}

export interface DistrictDef {
  id: DistrictId;
  name: string;
  short: string;
  kind: BuildingKind;
  openCost: number;
  openDay: number;
  desc: string;
  trouble: string;
  color: string;
}

export interface Effects {
  money?: number;
  rep?: number;
  mood?: number; // 当事骑手
  stamina?: number;
  delay?: number; // 当事骑手耽误的分钟
  teamMood?: number;
  safety?: number;
  affinity?: number; // 常客好感
  flag?: string;
  rate?: number; // 全站每单提成调整
}

export interface EventOption {
  label: string;
  result: string;
  effects?: Effects;
  emotion?: Emotion;
  requires?: { money?: number; gear?: string; trait?: TraitId };
}

export type EventTrigger = 'deliver' | 'road' | 'shop' | 'morning' | 'night';

export interface EventCard {
  id: string;
  trigger: EventTrigger;
  category: 'comedy' | 'trouble' | 'choice' | 'warm';
  title: string;
  speaker: string; // 'customer' | 'merchant' | 'rider' | 'laozhou' | 常客 id | npc id
  emotion?: Emotion;
  text: string; // 占位符：{rider} {merchant} {building} {player} {dish}
  when?: {
    districts?: DistrictId[];
    kinds?: BuildingKind[];
    weather?: Weather[];
    shift?: ShiftId;
    minDay?: number;
    flags?: string[];
    notFlags?: string[];
    trait?: TraitId;
  };
  weight?: number;
  once?: boolean;
  options: EventOption[];
}

export interface RegularDef extends Character {
  building: string; // BuildingDef id
  order: string; // 常点
  stages: EventCard[]; // 3 段小传，按 minDay 解锁
}

export interface EndingDef {
  id: string;
  title: string;
  text: string;
}

export type TaskKind = 'pickup' | 'dropoff';
export interface Task {
  kind: TaskKind;
  orderId: string;
}

export type RiderStatus = 'idle' | 'moving' | 'waiting' | 'inside' | 'swap' | 'off';

export interface Rider {
  id: string;
  defId: string;
  name: string;
  isPlayer: boolean;
  traits: TraitId[];
  helmet: string;
  vehicle: VehicleId;
  box: number;
  rain: boolean;
  helmetGear: boolean;
  stamina: number;
  mood: number;
  battery: number; // 0-100，仅电动车
  safety: number; // 0-100
  familiarity: Record<DistrictId, number>; // 0-1
  x: number;
  y: number;
  path: Array<{ x: number; y: number }>;
  stepLeft: number; // 当前格剩余分钟
  stepCost: number;
  tasks: Task[];
  status: RiderStatus;
  busy: number; // 等待/楼内剩余分钟
  note: string; // 地图气泡
  resting: boolean;
  delivered: number;
  todayDelivered: number;
  todayLate: number;
  todayPay: number;
  daysWorked: number;
  facing: 1 | -1;
  act: null | { kind: 'pickup' | 'dropoff' | 'swap' | 'home'; orderId?: string; target: string };
  injured: number; // 受伤休养天数
  restNext: boolean;
  lookId: string; // 立绘 key
}

export type OrderStatus = 'open' | 'assigned' | 'picked' | 'done' | 'expired';
export interface Order {
  id: string;
  merchantId: string;
  buildingId: string;
  dish: string;
  fee: number;
  created: number;
  expires: number; // 无人接就消失
  deadline: number;
  readyAt: number; // 出餐时刻（被派单后才开始做）
  status: OrderStatus;
  riderId?: string;
  regularId?: string;
  room: string;
  late?: boolean;
  tip?: number;
}

export interface LogEntry {
  t: number;
  text: string;
  tone: 'good' | 'bad' | 'info';
}

export interface DayStats {
  orders: number;
  done: number;
  late: number;
  expired: number;
  income: number;
  tips: number;
  wages: number;
  costs: number;
  repStart: number;
}

export interface PendingEvent {
  card: EventCard;
  kind?: 'quit' | 'accident' | 'rent' | 'story' | 'normal';
  riderId?: string;
  orderId?: string;
  speakerId: string;
  vars: Record<string, string>;
}

export type Phase = 'morning' | 'shift' | 'break' | 'night' | 'ending';

export interface GameState {
  version: number;
  seed: number;
  rng: number;
  playerName: string;
  day: number; // 1..SEASON_DAYS
  phase: Phase;
  shift: ShiftId;
  clock: number; // 当前班次已过分钟
  weather: Weather;
  money: number;
  rep: number;
  pieceRate: number; // 每单付给骑手
  districts: DistrictId[];
  riders: Rider[];
  orders: Order[];
  nextOrderId: number;
  spawnAcc: number;
  autoDispatch: boolean;
  upgrades: string[]; // 站点升级 id
  flags: string[];
  seenEvents: string[];
  affinity: Record<string, number>;
  regularStage: Record<string, number>;
  eventCooldown: number;
  eventsThisShift: number;
  queue: PendingEvent[];
  log: LogEntry[];
  stats: DayStats;
  history: Array<{ day: number; income: number; done: number; late: number; rep: number }>;
  candidates: string[]; // RiderDef ids
  rentPaid: number[]; // 已付的周
  lowRepDays: number;
  accidents: number;
  totalDone: number;
  ending: string | null;
  quitNotes: string[];
}
