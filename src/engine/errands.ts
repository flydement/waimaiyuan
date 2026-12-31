import type { BuildingDef, Character, MerchantDef } from './types';
import type { CustomerPhotoId, CustomerSceneId } from './cast';

export type OrderKind = 'food' | 'special';
export type OrderTag = '热饭外送' | '鲜花急送' | '隐私闪送' | '急件跑腿' | '深夜救急';

export interface ErrandTalk {
  title: string;
  text: string;
  choices: Array<{ label: string; result: string; warmth?: number; note?: string }>;
}

export interface ErrandStory {
  id: string;
  tag: OrderTag;
  merchantId: string;
  item: string;
  note: string;
  destScenes: CustomerSceneId[];
  customerPhoto?: CustomerPhotoId;
  customerNames: string[];
  shop: ErrandTalk;
  home: ErrandTalk;
}

const owner = (id: string, name: string, role: string): Character => ({
  id, name, role,
  portrait: { skin: '#EFC6A0', face: 'oval', hair: 'short', hairColor: '#2B2522', eyes: 'dot', outfit: 'apron', outfitColor: '#8C6A4F', bg: '#F3E6D4' },
});

export const SPECIAL_MERCHANTS: MerchantDef[] = [
  {
    id: 'm_flower', name: '花间集花艺', district: 'laojie', prep: 4, color: '#D46A8A',
    dishes: ['红玫瑰花束', '粉郁金香', '纪念日花束'],
    owner: owner('o_florist', '林夏', '花店女老板，记得每一张手写贺卡'),
  },
  {
    id: 'm_pharmacy', name: '康宁 24H 药房', district: 'jinrong', prep: 2, color: '#4F86C6',
    dishes: ['隐私急件', '退烧药', '暖胃贴'],
    owner: owner('o_pharma', '沈药师', '夜班药师，说话轻，办事稳'),
  },
];

export const SPECIAL_MERCHANT: Record<string, MerchantDef> = Object.fromEntries(SPECIAL_MERCHANTS.map((m) => [m.id, m]));

export const HOTEL: BuildingDef = {
  id: 'ht_bay', name: '临江湾精品酒店', district: 'jinrong', kind: 'office', floors: 18,
};

export const ERRAND_STORIES: ErrandStory[] = [
  {
    id: 'flower',
    tag: '鲜花急送',
    merchantId: 'm_flower',
    item: '红玫瑰花束',
    note: '贺卡请一起送到，路上避风，别把花瓣吹乱。',
    destScenes: ['customer_office', 'customer_home', 'customer_hotel'],
    customerNames: ['林小姐', '陈小姐', '周小姐', '何小姐'],
    shop: {
      title: '取花束',
      text: '林夏一边系丝带一边轻声念贺卡：「纪念日快乐。上次是我不好，这束花想先替我说对不起。」她把花束转正：「路上避着风，花瓣娇气。」',
      choices: [
        { label: '请再护一层包装纸，免得路上吹乱', result: '林夏又覆了一层薄纸，丝带压得平平的。「这样就能稳稳送到。」', warmth: 2, note: '请花店给花束多护了一层包装' },
        { label: '核对贺卡和收件人名字', result: '贺卡上的字有点抖，名字却写得很认真。林夏点头：「就是这一束。」', warmth: 1, note: '核对了花束贺卡和收件人' },
        { label: '问问这束花适合怎么拿', result: '「托着底部，别捏花头。」林夏把花束轻轻放进你臂弯。', warmth: 1, note: '问清了花束的拿法' },
      ],
    },
    home: {
      title: '递上花束',
      text: '{customer}打开门，看见花束先愣了一下，随即眼睛亮起来：「这是……给我的？」贺卡还别在丝带上。',
      choices: [
        { label: '替下单人多说一句暖心祝福', result: '你把花束递过去：「对方说，纪念日快乐，也想认真道个歉。」{customer}抱着花，半天只说出一句谢谢。', warmth: 3, note: '送花时替下单人转达了暖心祝福' },
        { label: '悄悄递上贺卡，微笑离开', result: '你把花束和贺卡一起递上，没有多问。{customer}低头看卡片，嘴角慢慢弯起来。', warmth: 2, note: '把花束和贺卡悄悄交到收花人手里' },
      ],
    },
  },
  {
    id: 'privacy',
    tag: '隐私闪送',
    merchantId: 'm_pharmacy',
    item: '黑色隐私袋',
    note: '千万别大声喊品名，悄悄放门口或轻敲门就行。',
    destScenes: ['customer_hotel'],
    customerPhoto: 'customer_couple',
    customerNames: ['周先生', '陈先生', '林先生'],
    shop: {
      title: '取隐私急件',
      text: '沈药师把一个封得严严实实的纯黑袋子推过来，声音不高：「老规矩，备注写着千万别大声喊品名。悄悄放门口，或轻敲一下就行。」',
      choices: [
        { label: '确认封口严实，不再复述品名', result: '沈药师点头：「这样就对了。袋子不透明，路上也别拆。」', warmth: 2, note: '按隐私单要求确认了黑色密封袋' },
        { label: '把袋子放进餐箱最里层', result: '你把黑袋子压在最里面。沈药师笑了一下：「细心。酒店那边会轻松一点。」', warmth: 1, note: '把隐私袋稳稳放进餐箱里层' },
      ],
    },
    home: {
      title: '递上隐私袋',
      text: '酒店房门开了一条缝。{customer}探出头，耳朵有点红，压低声音：「救急啊兄弟！周年纪念好不容易把娃托给爸妈，出来住一晚，结果忘带了。」',
      choices: [
        { label: '明白，祝二位纪念日愉快', result: '你把黑袋子递过去，声音也放轻。{customer}连声道谢，门轻轻合上，走廊又安静下来。', warmth: 3, note: '在酒店门口体面交接了隐私急件，并送上纪念日祝福' },
        { label: '放门口您慢拿，不打扰啦', result: '你把袋子放在门边，退后半步。门里传来一声很轻的「谢谢」，像松了一大口气。', warmth: 3, note: '把隐私袋放在酒店门口，没有打扰客人' },
      ],
    },
  },
  {
    id: 'medicine',
    tag: '深夜救急',
    merchantId: 'm_pharmacy',
    item: '退烧药和暖胃贴',
    note: '头太晕起不来，放门口敲三下就行。',
    destScenes: ['customer_home', 'customer_dorm'],
    customerNames: ['阿宁', '小周', '何小姐', '林同学'],
    shop: {
      title: '取急送物品',
      text: '沈药师把退烧药和暖胃贴装进小纸袋：「发烧的人起不来，你到了敲三下就好。用法我写在袋子上了。」',
      choices: [
        { label: '核对药名和用法说明', result: '说明写得很清楚。沈药师又补了一句：「记得提醒对方多喝热水。」', warmth: 2, note: '核对了退烧药和用法说明' },
        { label: '请把药盒拆好，方便对方直接吃', result: '沈药师把一次的剂量分装好：「这样就不用病人自己抠药板了。」', warmth: 2, note: '请药师把药盒预先拆好' },
      ],
    },
    home: {
      title: '递上急件',
      text: '你按备注敲了三下。{customer}披着外套慢慢开门，声音发虚：「药到了就好……我真的起不来。」',
      choices: [
        { label: '把药递过去，叮嘱多喝热水', result: '{customer}接过药袋，点点头：「谢谢，我先喝口水。」门里的灯还暗着。', warmth: 3, note: '把退烧药交到病人手里，并叮嘱多喝热水' },
        { label: '按备注把拆好的药放在门口', result: '你把药袋放稳，又轻敲三下。门里应了一声，像终于等到了救急的东西。', warmth: 2, note: '按备注把拆好的药放在门口' },
      ],
    },
  },
  {
    id: 'charger',
    tag: '急件跑腿',
    merchantId: 'm_xiaomai',
    item: '应急电脑充电器',
    note: 'PPT 还差最后一页，充电器忘在家里了，越快越好。',
    destScenes: ['customer_office', 'customer_home'],
    customerNames: ['陈经理', '周工', '苏姐', '林太太'],
    shop: {
      title: '取急送物品',
      text: '店主把充电器和备用钥匙扣一起装袋：「一个赶稿，一个被锁门外，今天急件不少。你这单是充电器。」',
      choices: [
        { label: '核对接口型号，别送错', result: '型号对上了。店主把线绕好：「加班的人最怕再跑一趟。」', warmth: 2, note: '核对了充电器接口型号' },
        { label: '再确认是不是还要带一串备用钥匙', result: '店主看了眼小票：「这单只要充电器。钥匙是隔壁那单。」', warmth: 1, note: '确认急件只有充电器' },
      ],
    },
    home: {
      title: '递上急件',
      text: '{customer}几乎是冲到门口的：「充电器！我电脑只剩百分之四了。」额前还有没擦掉的汗。',
      choices: [
        { label: '把充电器递过去，祝对方顺利收工', result: '{customer}插上电，屏幕重新亮起来：「救命恩人。今晚能交差了。」', warmth: 3, note: '把应急充电器交到加班的人手里' },
        { label: '帮对方看一眼接口是否匹配', result: '接口刚好。{customer}长出一口气：「还好你帮我看了，不然又得重买。」', warmth: 2, note: '帮忙确认了充电器接口匹配' },
      ],
    },
  },
  {
    id: 'cake',
    tag: '急件跑腿',
    merchantId: 'm_cake',
    item: '生日蛋糕',
    note: '外地子女托送，请代转一句生日快乐，蜡烛另放。',
    destScenes: ['customer_villa', 'customer_home'],
    customerPhoto: 'customer_elder',
    customerNames: ['何奶奶', '梁阿婆', '陈奶奶'],
    shop: {
      title: '取急送物品',
      text: '甜甜把蛋糕盒托稳：「这单是给奶奶的。贺卡上写着生日快乐，蜡烛我另装了，路上别压到。」',
      choices: [
        { label: '确认蜡烛和贺卡都在', result: '贺卡、蜡烛、蛋糕都齐了。甜甜把盒子放平：「奶奶收到会高兴的。」', warmth: 2, note: '确认了生日蛋糕的蜡烛和贺卡' },
        { label: '请再托一层底托，免得奶油花了', result: '甜甜加了底托：「慢一点骑，蛋糕比汤还娇气。」', warmth: 2, note: '请蛋糕店给生日蛋糕加了底托' },
      ],
    },
    home: {
      title: '递上急件',
      text: '{customer}扶着门框探出头：「后生仔，是孩子们托你来的吧？」看见蛋糕，她眼眶一下就热了。',
      choices: [
        { label: '代转一句生日快乐', result: '你把蛋糕递过去：「孩子们说，生日快乐，他们很快回来看您。」{customer}应了一声，声音有点抖。', warmth: 3, note: '给独居老人送去生日蛋糕，并代转了生日快乐' },
        { label: '帮着把蛋糕放到桌上再离开', result: '{customer}让你把盒子放稳，又塞给你一颗糖：「路上慢点，替我谢谢他们。」', warmth: 3, note: '帮老人把生日蛋糕放到桌上' },
      ],
    },
  },
  {
    id: 'pet',
    tag: '急件跑腿',
    merchantId: 'm_xiaomai',
    item: '猫粮和逗猫棒',
    note: '猫主子今晚绝食抗议，麻烦快点，它已经在门口叫了。',
    destScenes: ['customer_home', 'customer_villa'],
    customerNames: ['苏姐', '林太太', '周女士'],
    shop: {
      title: '取急送物品',
      text: '店主把猫粮和逗猫棒装好：「又是给猫加班。袋子扎紧，别让味道一路漏出去。」',
      choices: [
        { label: '核对口味，别拿成狗粮', result: '包装上的猫爪印对上了。店主笑：「上次有人拿错，猫更生气。」', warmth: 1, note: '核对了猫粮口味' },
        { label: '把逗猫棒单独放好，免得压断', result: '逗猫棒被纸套护住。你把袋子提稳，准备出发。', warmth: 1, note: '把逗猫棒单独护好' },
      ],
    },
    home: {
      title: '递上急件',
      text: '门一开，一只猫先探出脑袋。{customer}松了口气：「它从傍晚叫到现在。你可算来了。」',
      choices: [
        { label: '把猫粮递过去，顺便夸一句猫很有精神', result: '猫已经开始扒袋子。{customer}笑出声：「它比我还着急。」', warmth: 2, note: '把猫粮和逗猫棒交到铲屎官手里' },
        { label: '按备注把袋子放门口，轻声说已经送到', result: '猫先一步把爪子搭上袋子。{customer}赶紧抱起它：「谢谢，今晚能消停了。」', warmth: 2, note: '把宠物急件送到门口' },
      ],
    },
  },
  {
    id: 'umbrella',
    tag: '急件跑腿',
    merchantId: 'm_xiaomai',
    item: '折叠伞和一次性拖鞋',
    note: '突然下雨，鞋也湿了，麻烦送到公司前台。',
    destScenes: ['customer_office', 'customer_home'],
    customerNames: ['林先生', '何小姐', '周女士'],
    shop: {
      title: '取急送物品',
      text: '店主把伞和拖鞋塞进防水袋：「雨还没停。这单是给人救急的，别让袋子再湿一次。」',
      choices: [
        { label: '确认伞能打开，拖鞋尺码没错', result: '伞骨顺滑，尺码也对。店主点头：「可以走了。」', warmth: 1, note: '确认了雨伞和拖鞋' },
        { label: '再套一层防水袋', result: '袋子滴水不进。你把急件放进餐箱上层。', warmth: 1, note: '给雨具急件加了防水袋' },
      ],
    },
    home: {
      title: '递上急件',
      text: '{customer}裤脚还湿着：「太好了，我正愁怎么回去。伞和拖鞋都到了？」',
      choices: [
        { label: '把伞和拖鞋一起递过去', result: '{customer}当场换上拖鞋，撑开伞：「你也慢点骑，外面还在下。」', warmth: 2, note: '把雨伞和拖鞋交到被雨困住的人手里' },
        { label: '按备注放到前台，再发消息', result: '你把袋子放上前台，拍了张照。对方很快回：「看到了，马上过来。」', warmth: 2, note: '按备注把雨具急件放到前台' },
      ],
    },
  },
];

export const ERRAND_STORY: Record<string, ErrandStory> = Object.fromEntries(ERRAND_STORIES.map((s) => [s.id, s]));
