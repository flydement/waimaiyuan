import type { BuildingDef, Character, DistrictDef, DistrictId, EndingDef, GearDef, MerchantDef, PortraitSpec, Weather } from './types';
import { HAIR, SKIN } from './characters';

export const SEASON_DAYS = 21;
export const RENT = [0, 700, 1300, 1900]; // 第 1/2/3 周末交的站点房租
export const SHIFT = {
  lunch: { name: '午高峰', start: 10 * 60 + 30, len: 180 },
  dinner: { name: '晚高峰', start: 16 * 60 + 30, len: 240 },
} as const;
export const MAX_RIDERS = 8;
export const WEEKDAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

export const DISTRICTS: DistrictDef[] = [
  { id: 'laojie', name: '骑楼老街', short: '老街', kind: 'qilou', openCost: 0, openDay: 1, color: '#C9724B', desc: '骑楼、老铺面、没电梯的老楼。', trouble: '巷子窄，爬楼梯费体力。' },
  { id: 'cuihu', name: '翠湖苑', short: '翠湖', kind: 'residence', openCost: 300, openDay: 2, color: '#6FA36B', desc: '大型住宅小区，多层加高层。', trouble: '门禁、保安登记、楼栋多。' },
  { id: 'jinrong', name: '金融街', short: '金融', kind: 'office', openCost: 500, openDay: 3, color: '#5C86B0', desc: '写字楼、商场、地铁口。', trouble: '午高峰电梯排长队，前台拦人。' },
  { id: 'xincun', name: '新村', short: '新村', kind: 'village', openCost: 400, openDay: 4, color: '#B58A4A', desc: '握手楼、出租屋、窄巷子。', trouble: '车进不去，门牌重号，狗多。' },
  { id: 'daxue', name: '望江大学城', short: '大学', kind: 'campus', openCost: 600, openDay: 6, color: '#9A78C2', desc: '大学、步行街、夜市。', trouble: '只能步行，晚上下课爆单。' },
];
export const DISTRICT: Record<DistrictId, DistrictDef> = Object.fromEntries(DISTRICTS.map((d) => [d.id, d])) as Record<DistrictId, DistrictDef>;

const B = (id: string, name: string, district: DistrictId, floors: number): BuildingDef => ({ id, name, district, kind: DISTRICT[district].kind, floors });
export const BUILDINGS: BuildingDef[] = [
  B('lj_enning', '恩宁骑楼 12 号', 'laojie', 4),
  B('lj_changshou', '长寿里 7 号', 'laojie', 6),
  B('lj_liwan', '荔湾旧楼', 'laojie', 5),
  B('lj_dishifu', '第十甫 33 号', 'laojie', 3),
  B('lj_baohua', '宝华楼', 'laojie', 6),
  B('ch_1', '翠湖苑 1 栋', 'cuihu', 18),
  B('ch_3', '翠湖苑 3 栋', 'cuihu', 33),
  B('ch_6', '翠湖苑 6 栋', 'cuihu', 6),
  B('ch_9', '翠湖苑 9 栋', 'cuihu', 11),
  B('ch_12', '翠湖苑 12 栋', 'cuihu', 26),
  B('jr_ifc', '临江国际中心', 'jinrong', 30),
  B('jr_jiangbin', '江滨金融大厦', 'jinrong', 24),
  B('jr_xinghai', '星海写字楼', 'jinrong', 18),
  B('jr_chuanghui', '创汇广场 A 座', 'jinrong', 22),
  B('jr_mall', '地铁口商场', 'jinrong', 5),
  B('xc_dong3', '东三巷 4 号', 'xincun', 6),
  B('xc_xi2', '西二巷 11 号', 'xincun', 7),
  B('xc_pai8', '握手楼 8 排', 'xincun', 8),
  B('xc_beifang', '新村北坊', 'xincun', 5),
  B('xc_nanjie', '南街出租屋', 'xincun', 6),
  B('dx_taoli', '桃李苑宿舍', 'daxue', 6),
  B('dx_mingde', '明德楼', 'daxue', 7),
  B('dx_lib', '图书馆', 'daxue', 5),
  B('dx_market', '夜市摊位街', 'daxue', 1),
  B('dx_grad', '研究生公寓', 'daxue', 12),
];
export const BUILDING: Record<string, BuildingDef> = Object.fromEntries(BUILDINGS.map((b) => [b.id, b]));

const owner = (id: string, name: string, role: string, portrait: Partial<PortraitSpec> & Pick<PortraitSpec, 'outfit' | 'outfitColor' | 'bg'>): Character => ({
  id, name, role,
  portrait: { skin: SKIN.warm, face: 'oval', hair: 'short', hairColor: HAIR.black, eyes: 'dot', ...portrait },
});

const M = (id: string, name: string, district: DistrictId, prep: number, color: string, dishes: string[], o: Character): MerchantDef => ({ id, name, district, prep, color, dishes, owner: o });
export const MERCHANTS: MerchantDef[] = [
  M('m_tangshui', '桂香糖水铺', 'laojie', 5, '#E0A84A', ['杨枝甘露', '双皮奶', '绿豆沙', '芝麻糊'],
    owner('o_guiyi', '桂姨', '糖水铺老板娘，记得每个熟客的口味', { hair: 'bun', face: 'round', eyes: 'line', outfit: 'apron', outfitColor: '#E0A84A', bg: '#F8EBD0', extras: ['wrinkles'], age: 'mid' })),
  M('m_changfen', '陈记肠粉', 'laojie', 6, '#D9D2BE', ['鲜虾肠粉', '牛肉肠粉', '斋肠', '艇仔粥'],
    owner('o_chen', '陈伯', '凌晨四点就起来磨米浆', { hair: 'bald', skin: SKIN.tan, eyes: 'line', outfit: 'apron', outfitColor: '#D9D2BE', bg: '#EFEADB', extras: ['wrinkles', 'stubble'], age: 'old' })),
  M('m_shaola', '老西关烧腊', 'laojie', 7, '#B8432F', ['叉烧饭', '烧鹅濑粉', '白切鸡饭', '双拼饭'],
    owner('o_fei', '肥仔荣', '斩烧鹅的刀法全街第一', { hair: 'buzz', face: 'round', skin: SKIN.tan, outfit: 'apron', outfitColor: '#B8432F', bg: '#F4DCD5', hat: 'band', hatColor: '#F4F0E6' })),
  M('m_dun', '阿婆炖汤', 'laojie', 9, '#8C6A4F', ['老火靓汤', '炖鸡汤', '瑶柱白粥', '莲藕汤'],
    owner('o_apo', '何阿婆', '汤要炖够四个钟，催也没用', { hair: 'bun', hairColor: HAIR.white, eyes: 'line', outfit: 'cardigan', outfitColor: '#8C6A4F', bg: '#EFE3D6', extras: ['wrinkles'], age: 'old' })),
  M('m_kafei', '半杯咖啡', 'jinrong', 3, '#4E3B31', ['冰美式', '燕麦拿铁', '手冲', '可颂'],
    owner('o_kai', '阿凯', '咖啡师，手臂上纹着一颗咖啡豆', { hair: 'side', face: 'long', outfit: 'apron', outfitColor: '#4E3B31', bg: '#EAE1D9', extras: ['earring'] })),
  M('m_qingshi', '轻食实验室', 'jinrong', 5, '#8DBF6A', ['鸡胸沙拉', '牛油果碗', '全麦卷', '藜麦饭'],
    owner('o_vivi', 'Vivi', '每份沙拉都要拍照才出餐', { hair: 'long', skin: SKIN.light, outfit: 'apron', outfitColor: '#8DBF6A', bg: '#E7F2DE' })),
  M('m_bento', '白领便当', 'jinrong', 4, '#D45D4A', ['照烧鸡便当', '咖喱牛便当', '鳗鱼饭', '番茄蛋饭'],
    owner('o_bento', '刘姐', '午高峰一小时出两百份', { hair: 'ponytail', outfit: 'apron', outfitColor: '#D45D4A', bg: '#F6DFD9', hat: 'chef', age: 'mid' })),
  M('m_naicha', '茶语奶茶', 'jinrong', 4, '#E98DAA', ['珍珠奶茶', '杨枝甘露', '芝士葡萄', '柠檬茶'],
    owner('o_cha', '小优', '奶茶店店员，在背单词', { hair: 'twin', face: 'round', skin: SKIN.pale, outfit: 'apron', outfitColor: '#E98DAA', bg: '#FAE3EA' })),
  M('m_xiaochao', '翠湖家常菜', 'cuihu', 7, '#C7783E', ['小炒肉', '番茄炒蛋', '清蒸鱼', '酸辣土豆丝'],
    owner('o_chef', '王师傅', '颠勺的时候会唱歌', { hair: 'short', face: 'square', outfit: 'apron', outfitColor: '#F1EDE4', bg: '#F2E3D3', hat: 'chef', extras: ['stubble'], age: 'mid' })),
  M('m_guoqie', '鲜果时光', 'cuihu', 3, '#F0B84A', ['芒果切', '西瓜盒', '水果捞', '榴莲'],
    owner('o_guo', '小芳', '切水果切到手都不抖', { hair: 'bob', outfit: 'apron', outfitColor: '#F0B84A', bg: '#FBEFD3' })),
  M('m_cake', '甜心蛋糕房', 'cuihu', 8, '#F2A7B8', ['生日蛋糕', '提拉米苏', '蛋挞', '芋泥卷'],
    owner('o_cake', '甜甜', '蛋糕房老板，最怕顾客说"随便写点祝福"', { hair: 'long', skin: SKIN.light, eyes: 'round', outfit: 'apron', outfitColor: '#F2A7B8', bg: '#FBE4EA' })),
  M('m_zhou', '湖畔粥铺', 'cuihu', 6, '#9DB8A0', ['皮蛋瘦肉粥', '生滚鱼片粥', '南瓜粥', '小米粥'],
    owner('o_zhou', '梁叔', '粥铺老板，说话慢，熬粥更慢', { hair: 'side', hairColor: HAIR.gray, glasses: true, outfit: 'apron', outfitColor: '#9DB8A0', bg: '#E6EFE6', age: 'old' })),
  M('m_zhujiao', '隆江猪脚饭', 'xincun', 4, '#8B4A2B', ['猪脚饭', '卤鸡腿饭', '双拼猪脚', '卤蛋加饭'],
    owner('o_zhujiao', '阿龙', '卤水是他爸传下来的', { hair: 'buzz', skin: SKIN.deep, outfit: 'apron', outfitColor: '#8B4A2B', bg: '#F0DFD2' })),
  M('m_chaofen', '阿强炒粉', 'xincun', 5, '#D9822B', ['干炒牛河', '炒米粉', '炒面', '炒河粉加蛋'],
    owner('o_qiang', '阿强', '一个人一口锅，火候全靠吼', { hair: 'side', skin: SKIN.tan, outfit: 'tee', outfitColor: '#D9822B', bg: '#F7E4CF', extras: ['sweat'] })),
  M('m_malatang', '一品麻辣烫', 'xincun', 5, '#C23B2E', ['麻辣烫', '冒菜', '酸辣粉', '番茄汤底'],
    owner('o_mala', '蓉姐', '四川人，说临江人吃不了辣', { hair: 'ponytail', outfit: 'apron', outfitColor: '#C23B2E', bg: '#F6DCD8', age: 'mid' })),
  M('m_xiaomai', '新村小卖部', 'xincun', 2, '#4F86C6', ['矿泉水', '泡面', '卫生纸', '冰啤酒'],
    owner('o_huang', '黄叔', '小卖部老板，整条巷子的消息站', { hair: 'short', hairColor: HAIR.gray, face: 'round', eyes: 'line', outfit: 'tee', outfitColor: '#4F86C6', bg: '#E1EAF4', extras: ['beard'], age: 'old' })),
  M('m_xuezhang', '学长奶茶', 'daxue', 4, '#7D9FD6', ['四季春', '波霸奶茶', '烧仙草', '杨枝甘露'],
    owner('o_xz', '学长', '研三，开奶茶店是为了论文调研', { hair: 'side', glasses: true, outfit: 'hoodie', outfitColor: '#7D9FD6', bg: '#E3EAF6' })),
  M('m_zhachuan', '夜市炸串', 'daxue', 4, '#E0B03A', ['炸鸡排', '炸串拼盘', '鱿鱼须', '炸年糕'],
    owner('o_zha', '胖叔', '油锅旁边站了十年', { hair: 'buzz', face: 'round', skin: SKIN.tan, outfit: 'apron', outfitColor: '#E0B03A', bg: '#F7EDCF', extras: ['sweat'] })),
  M('m_lengmian', '东北烤冷面', 'daxue', 4, '#B5583C', ['烤冷面', '烤肠', '手抓饼', '炒酸奶'],
    owner('o_dongbei', '老铁', '东北人，送餐的都管他叫哥', { hair: 'short', face: 'square', outfit: 'apron', outfitColor: '#B5583C', bg: '#F2DFD7', hat: 'cap', hatColor: '#3E5A7A' })),
  M('m_shitang', '食堂二楼', 'daxue', 5, '#6C9A84', ['麻辣香锅', '黄焖鸡', '石锅拌饭', '鸡蛋灌饼'],
    owner('o_shitang', '食堂阿姨', '打饭的手不抖了，改做外送', { hair: 'bob', hairColor: HAIR.gray, outfit: 'apron', outfitColor: '#F2EEE6', hat: 'chef', bg: '#E2EEE8', age: 'mid' })),
];
export const MERCHANT: Record<string, MerchantDef> = Object.fromEntries(MERCHANTS.map((m) => [m.id, m]));

export const GEAR: GearDef[] = [
  { id: 'bike', slot: 'vehicle', vehicle: 'bike', name: '二手单车', price: 120, desc: '不用电，不收租。比走路快，比电驴慢。' },
  { id: 'ebike', slot: 'vehicle', vehicle: 'ebike', name: '租电动车', price: 0, desc: '每天交 ¥12 租金，跑得快，要换电。' },
  { id: 'ebikeOwn', slot: 'vehicle', vehicle: 'ebikeOwn', name: '买断电动车', price: 900, desc: '一次买断，不再交租金；续航更长。' },
  { id: 'ebikePro', slot: 'vehicle', vehicle: 'ebikePro', name: '顶配电动车', price: 1500, desc: '最快，续航最长，雨天不打滑。' },
  { id: 'box4', slot: 'box', box: 4, name: '保温箱（4 格）', price: 120, desc: '一次能拿 4 单；饭菜晚 3 分钟也不算凉。' },
  { id: 'box5', slot: 'box', box: 5, name: '大容量箱（5 格）', price: 260, desc: '一次能拿 5 单。顺路单的好帮手。' },
  { id: 'rain', slot: 'rain', name: '雨衣雨鞋', price: 40, desc: '下雨天少减速，心情少掉。' },
  { id: 'helmet', slot: 'helmet', name: '3C 头盔', price: 60, desc: '安全分 +20，出事故的概率减半。' },
];

export const UPGRADES: Array<{ id: string; name: string; desc: string; price: number; minDay: number }> = [
  { id: 'dispatch', name: '智能派单屏', desc: '打开"自动派单"：订单自动派给最顺路的空闲骑手。', price: 400, minDay: 2 },
  { id: 'swapvip', name: '换电会员', desc: '全站换电免费，换电时间减半。', price: 220, minDay: 2 },
  { id: 'lounge', name: '骑手休息角', desc: '一张沙发一台风扇。每晚体力多回 20，心情 +5。', price: 300, minDay: 3 },
  { id: 'kitchen', name: '站里热饭锅', desc: '中午管一顿热饭。每天心情 +6，每天花 ¥4/人。', price: 180, minDay: 4 },
  { id: 'sign', name: '新门头招牌', desc: '站点看起来靠谱多了。口碑 +0.05，每天多派 10% 订单。', price: 650, minDay: 5 },
];

export const WEATHER: Record<Weather, { name: string; icon: string; speed: number; orders: number; mood: number; desc: string }> = {
  sunny: { name: '晴', icon: '☀', speed: 1, orders: 1, mood: 0, desc: '天气好，路也好走。' },
  drizzle: { name: '小雨', icon: '☂', speed: 0.88, orders: 1.2, mood: -2, desc: '下雨了，大家都不想出门，订单变多。' },
  storm: { name: '暴雨', icon: '⛈', speed: 0.72, orders: 1.45, mood: -6, desc: '暴雨预警！订单很多，路很难走。' },
  heat: { name: '热浪', icon: '♨', speed: 0.95, orders: 1.15, mood: -3, desc: '38 度，冰饮订单暴涨，体力掉得快。' },
  typhoon: { name: '台风预警', icon: '🌀', speed: 0.6, orders: 0.7, mood: -8, desc: '台风要来了。平台提醒：安全第一，可以少跑。' },
};

export const ENDINGS: EndingDef[] = [
  { id: 'king', title: '城南单王站', text: '三周下来，你的小站成了片区单王。平台发来锦旗，老周把它挂在了最显眼的地方，然后偷偷抹了下眼睛。' },
  { id: 'shop', title: '盘下一间小店', text: '你算了算账：攒下的钱够盘下桂姨隔壁的铺面了。站还开着，交给小满管。你说，等店开张，第一单你亲自送。' },
  { id: 'steady', title: '按时交租', text: '每一周的房租都按时交上了。不算发财，但站稳了。何姨收租的时候，多塞了你一袋荔枝。' },
  { id: 'family', title: '一家人', text: '赚得不多，可是没有一个人走。收工后大家挤在站里吃宵夜，谁的电动车没电了，总有人借一块电池。' },
  { id: 'safe', title: '平安是福', text: '二十一天，几百单，没有一次事故。交警小陈路过时冲你们竖了个大拇指。这比什么都强。' },
  { id: 'home', title: '回老家', text: '钱不多，够买一张回家的车票，再给家里带点临江的糖水料。你说，明年春天也许还会回来。' },
  { id: 'offline', title: '站点被下线', text: '口碑一路往下掉，平台发来通知：配送站暂停接单。你把钥匙交还给何姨，站在老街口站了很久。' },
  { id: 'broke', title: '交不起房租', text: '周末到了，账上的钱不够房租。何姨叹了口气，说再给你宽限也没用了。你把保温箱擦干净，留在了站里。' },
];

/** 订单房号的花样 */
export const ROOM_SUFFIX = ['01', '02', '03', '05', '06', '08'];
