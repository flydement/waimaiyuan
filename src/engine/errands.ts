import type { BuildingDef, Character, MerchantDef } from './types';
import type { CustomerPhotoId, CustomerSceneId } from './cast';

export type OrderKind = 'food' | 'special';
export type OrderTag = '热饭外送' | '饮品外送' | '轻食外送' | '便利跑腿' | '甜品外送' | '鲜花急送' | '隐私闪送' | '急件跑腿' | '深夜救急' | '求婚急送' | '夜班暖心' | '驻唱急件' | '萌宠救急' | '考研加油' | '生日惊喜';

export interface ErrandTalk {
  title: string;
  text: string;
  choices: Array<{ label: string; result: string; warmth?: number; note?: string; minutes?: number; care?: number; risk?: number }>;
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
  requiresFlag?: string;
  setsFlag?: string;
  shop: ErrandTalk;
  home: ErrandTalk;
  sequelHome?: ErrandTalk;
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
    dishes: ['隐私急件', '退烧药', '暖胃贴', '润喉含片'],
    owner: owner('o_pharma', '沈药师', '夜班药师，说话轻，办事稳'),
  },
  {
    id: 'm_pet', name: '橘猫生活馆', district: 'cuihu', prep: 3, color: '#E0A15A',
    dishes: ['猫罐头和逗猫棒', '幼猫粮', '宠物湿巾'],
    owner: owner('o_pet', '阿柚', '宠物生活馆店主，怀里总抱着一只橘猫'),
  },
];

export const SPECIAL_MERCHANT: Record<string, MerchantDef> = Object.fromEntries(SPECIAL_MERCHANTS.map((m) => [m.id, m]));

export const HOTEL: BuildingDef = {
  id: 'ht_bay', name: '临江湾精品酒店', district: 'jinrong', kind: 'office', floors: 18,
};
export const HOSPITAL: BuildingDef = {
  id: 'hs_ward', name: '临江市第一医院住院部', district: 'jinrong', kind: 'office', floors: 12,
};
export const BAR: BuildingDef = {
  id: 'bar_lane', name: '巷口慢半拍清吧', district: 'laojie', kind: 'qilou', floors: 2,
};
export const PARK: BuildingDef = {
  id: 'pk_river', name: '滨江公园江畔长椅', district: 'jinrong', kind: 'office', floors: 1,
};
export const EXTRA_BUILDINGS: BuildingDef[] = [HOTEL, HOSPITAL, BAR, PARK];

export const ERRAND_STORIES: ErrandStory[] = [
  {
    id: 'flower',
    tag: '鲜花急送',
    merchantId: 'm_flower',
    item: '红玫瑰花束',
    note: '贺卡请一起送到，路上避风，别把花瓣吹乱。',
    destScenes: ['customer_office', 'customer_home', 'customer_hotel'],
    customerPhoto: 'customer_mom',
    customerNames: ['林小姐', '陈小姐', '周小姐', '何小姐'],
    setsFlag: 'flower',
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
    sequelHome: {
      title: '又是那束花的后续',
      text: '{customer}看见你，先笑了：「上次那束花，我们后来好好谈过了。今天这单，是想再谢谢你当时没有催。」',
      choices: [
        { label: '把花递过去，说一声那就好', result: '{customer}把新贺卡翻过来，上面只写了两个字：和好。', warmth: 3, note: '再次送花时听见熟客说已经和好' },
        { label: '轻轻点头，不追问细节', result: '你把花放稳。{customer}抱着花，像把上次没说完的话也收下了。', warmth: 2, note: '熟客再次收花，故事有了后续' },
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
    setsFlag: 'privacy',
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
    id: 'privacy_again',
    tag: '深夜救急',
    merchantId: 'm_pharmacy',
    item: '热牛奶和暖宝宝',
    note: '上次那位酒店客人又下单了，还是请轻敲门。',
    destScenes: ['customer_hotel'],
    customerPhoto: 'customer_couple',
    customerNames: ['周先生', '陈先生', '林先生'],
    requiresFlag: 'privacy',
    shop: {
      title: '取急送物品',
      text: '沈药师看见小票，笑了一下：「又是那位纪念日客人。这次不是隐私袋，是热牛奶。他还是写着轻敲门。」',
      choices: [
        { label: '把牛奶装进保温袋', result: '沈药师把杯口按紧：「熟客也要稳稳送到。」', warmth: 2, note: '给酒店熟客的热牛奶加了保温' },
        { label: '确认备注仍是轻敲门', result: '备注没变。你把袋子提稳，准备再走一趟安静的走廊。', warmth: 1, note: '确认了酒店熟客仍要求轻敲门' },
      ],
    },
    home: {
      title: '熟客又开了一条门缝',
      text: '还是那条走廊。{customer}认出你，声音比上次松快：「又是你啊。上次真的救急。今天只是想喝口热的，顺便说声谢谢。」',
      choices: [
        { label: '把热牛奶递过去，祝他们玩得开心', result: '{customer}接过杯子，耳朵又红了一下：「下次纪念日，我们还找你们站。」', warmth: 3, note: '酒店熟客再次下单，当面道了谢' },
        { label: '放门口，轻声说已经送到', result: '门里应了一声。这一次，谢谢说得比上次更清楚。', warmth: 2, note: '按熟客习惯把热牛奶放在酒店门口' },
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
    tag: '萌宠救急',
    merchantId: 'm_pet',
    item: '猫罐头和逗猫棒',
    note: '猫主子今晚绝食抗议，麻烦快点，它已经在门口叫了。',
    destScenes: ['customer_home', 'customer_villa'],
    customerNames: ['苏姐', '林太太', '周女士'],
    setsFlag: 'pet',
    shop: {
      title: '取急送物品',
      text: '阿柚怀里的橘猫探出脑袋。他把猫罐头和逗猫棒装好：「又是给猫加班。袋子扎紧，别让味道一路漏出去。」',
      choices: [
        { label: '核对口味，别拿成狗粮', result: '包装上的猫爪印对上了。阿柚笑：「上次有人拿错，猫更生气。」', warmth: 1, note: '核对了猫粮口味' },
        { label: '把逗猫棒单独放好，免得压断', result: '逗猫棒被纸套护住。橘猫盯着袋子，像在验收。', warmth: 1, note: '把逗猫棒单独护好' },
      ],
    },
    home: {
      title: '递上急件',
      text: '门一开，一只猫先探出脑袋。{customer}松了口气：「它从傍晚叫到现在。你可算来了。」',
      choices: [
        { label: '把猫粮递过去，顺便撸一把探头的小猫', result: '猫先闻了闻你的手，才去扒袋子。{customer}笑出声：「它比我还着急，也比我先原谅你。」', warmth: 3, note: '把猫粮交到铲屎官手里，还撸到了探头的小猫' },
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
  {
    id: 'proposal',
    tag: '求婚急送',
    merchantId: 'm_cake',
    item: '求婚蛋糕和戒指惊喜盒',
    note: '蛋糕别晃，戒指盒请藏在夹层，江畔长椅见。',
    destScenes: ['customer_park'],
    customerPhoto: 'customer_groom',
    customerNames: ['周先生', '陈先生', '林先生'],
    setsFlag: 'proposal',
    shop: {
      title: '取急送物品',
      text: '甜甜把蛋糕盒和一只小丝绒盒分开托着：「戒指在夹层。路上千万别晃，他今晚要在江边把这句话说出口。」',
      choices: [
        { label: '确认戒指盒藏好，蛋糕也放平', result: '夹层扣上了。甜甜把丝带按平：「祝他成功。你也慢一点骑。」', warmth: 2, note: '确认了求婚蛋糕和戒指惊喜盒' },
        { label: '请再加一块防震垫', result: '甜甜垫好防震棉：「江边风大，盒子要稳。」', warmth: 2, note: '给求婚蛋糕加了防震垫' },
      ],
    },
    home: {
      title: '江畔的长椅',
      text: '{customer}在长椅旁搓着手，看见蛋糕先深吸一口气：「她还在路上。盒子……没晃到吧？」江风把路灯吹得轻轻晃。',
      choices: [
        { label: '帮他把蛋糕藏在长椅旁，并祝福求婚成功', result: '你把蛋糕藏到长椅侧面，戒指盒留在他掌心。{customer}点头：「谢谢。等她来，我就说。」', warmth: 3, note: '帮准新郎把求婚蛋糕藏在江畔长椅旁' },
        { label: '主动提出帮他们俩拍一张纪念合影', result: '{customer}愣了一下，随即把手机递过来：「要是她答应，麻烦你按一下。」江面倒着城市的灯。', warmth: 3, note: '答应帮求婚的两人拍一张江畔合影' },
      ],
    },
    sequelHome: {
      title: '求婚之后的江边',
      text: '{customer}又站在那张长椅旁，这次手里没有戒指盒，只有一张合影。「她答应了。今天这单，是想请你再看一眼我们当时站过的地方。」',
      choices: [
        { label: '恭喜他们，把东西稳稳递过去', result: '{customer}把合影翻过来给你看：「那天要是没有你，蛋糕可能先一步掉进江风里。」', warmth: 3, note: '再次来到江畔，听见求婚已经成功' },
        { label: '笑着说下次路过还来看看这张长椅', result: '江风还是那样。{customer}把东西收好：「那就说定了。」', warmth: 2, note: '和求婚成功的熟客约好再来江边' },
      ],
    },
  },
  {
    id: 'proposal_flower',
    tag: '鲜花急送',
    merchantId: 'm_flower',
    item: '求婚用的白玫瑰',
    note: '花不要喷水，送到滨江公园长椅，他在等。',
    destScenes: ['customer_park'],
    customerPhoto: 'customer_groom',
    customerNames: ['周先生', '陈先生'],
    setsFlag: 'proposal',
    shop: {
      title: '取花束',
      text: '林夏把白玫瑰束好：「这束是给要求婚的人。花瓣上别沾水，他紧张，花不能再乱。」',
      choices: [
        { label: '请再护一层纸，免得江风吹散', result: '林夏把纸角折好：「江边风大，你托稳底部。」', warmth: 2, note: '给求婚花束多护了一层纸' },
        { label: '核对是不是送到公园长椅', result: '地址对上了。林夏轻声说：「祝他顺利。」', warmth: 1, note: '核对了求婚花束要送到江畔' },
      ],
    },
    home: {
      title: '把花送到江边',
      text: '{customer}搓着手迎上来：「花到了就好。她喜欢白玫瑰。我……我还在练那句话。」',
      choices: [
        { label: '把花递过去，祝他求婚成功', result: '你把花束放进他臂弯。{customer}深吸一口气：「谢谢。等她来。」', warmth: 3, note: '把求婚花束交到江畔的准新郎手里' },
        { label: '帮他把花靠在长椅边，先别让她看见', result: '花藏好了。{customer}反复整理衣领，像终于有了一点底气。', warmth: 3, note: '帮准新郎把求婚花束先藏在长椅边' },
      ],
    },
  },
  {
    id: 'hospital',
    tag: '夜班暖心',
    merchantId: 'm_zhou',
    item: '热粥和退烧贴',
    note: '住院部走廊，护士站旁边。请轻声，病人刚睡着。',
    destScenes: ['customer_hospital'],
    customerPhoto: 'customer_nurse',
    customerNames: ['苏护士', '林护士', '何护士'],
    setsFlag: 'hospital',
    shop: {
      title: '取餐',
      text: '粥铺把热粥封好，又把退烧贴夹在袋侧：「医院那单要轻。粥要热，脚步要轻。」',
      choices: [
        { label: '确认粥没有洒，退烧贴也在', result: '封口按紧了。老板把袋子递过来：「替我跟值班的人说一声辛苦。」', warmth: 2, note: '确认了送往医院的热粥和退烧贴' },
        { label: '请再套一只保温袋', result: '保温袋鼓鼓的。走廊再长，粥也不会先凉。', warmth: 1, note: '给医院暖心单加了保温袋' },
      ],
    },
    home: {
      title: '住院部走廊',
      text: '走廊很静。{customer}从护士站旁走过来，声音放得很轻：「是给我的吧？刚下小夜班，家里人还在病房里。」',
      choices: [
        { label: '把热粥递过去，轻声说辛苦了', result: '{customer}捧着粥，眼睛弯了一下：「这句话今晚刚好够用。谢谢你走这么远。」', warmth: 3, note: '在医院走廊把热粥交给夜班护士，并说了辛苦' },
        { label: '按备注放在护士站侧面，不打扰病房', result: '你把袋子放稳。{customer}点点头，转身时脚步仍旧很轻。', warmth: 2, note: '按备注把医院暖心单放在护士站旁' },
      ],
    },
  },
  {
    id: 'hospital_pharmacy',
    tag: '深夜救急',
    merchantId: 'm_pharmacy',
    item: '退烧贴和热奶茶',
    note: '陪护到后半夜，人在住院部，请送到走廊。',
    destScenes: ['customer_hospital'],
    customerPhoto: 'customer_nurse',
    customerNames: ['苏护士', '陪护的林小姐'],
    shop: {
      title: '取急送物品',
      text: '沈药师把退烧贴和一杯还温着的奶茶装好：「医院走廊冷。贴敷的用法我写在袋子上了。」',
      choices: [
        { label: '核对用法，别送错规格', result: '规格对上了。沈药师点头：「陪护的人也需要被照顾一下。」', warmth: 2, note: '核对了送往医院的退烧贴' },
        { label: '把奶茶单独固定，免得洒在走廊', result: '杯托卡紧了。你把袋子提稳。', warmth: 1, note: '把送往医院的奶茶固定好' },
      ],
    },
    home: {
      title: '走廊尽头的灯',
      text: '{customer}靠在长椅边，看见袋子先松了口气：「家里人烧刚退一点。你来得正好。」',
      choices: [
        { label: '把东西递过去，叮嘱她也喝一口热的', result: '{customer}笑了笑：「我先照顾完里面，再喝。谢谢你记得我也是人。」', warmth: 3, note: '在医院把退烧贴和热饮交给陪护的人' },
        { label: '轻声交接，不在走廊多停留', result: '交接很快。走廊重新安静下来，只剩监护仪远远的轻响。', warmth: 2, note: '在医院走廊轻声完成了交接' },
      ],
    },
  },
  {
    id: 'bar',
    tag: '驻唱急件',
    merchantId: 'm_pharmacy',
    item: '润喉含片和备用吉他弦',
    note: '马上登台，嗓子紧，请送到清吧后门。',
    destScenes: ['customer_bar'],
    customerPhoto: 'customer_singer',
    customerNames: ['阿杰', '阿澄', '老白'],
    setsFlag: 'bar',
    shop: {
      title: '取急送物品',
      text: '沈药师把润喉含片装好，又看了眼另一件：「吉他弦是隔壁便利店转过来的。他今晚要唱，别耽误。」',
      choices: [
        { label: '核对含片和琴弦都在', result: '两样都齐了。沈药师把袋子封好：「到了让他先含一片。」', warmth: 2, note: '核对了驻唱急件的含片和琴弦' },
        { label: '把琴弦单独护好，免得折断', result: '琴弦被纸套护住。你把袋子放进餐箱上层。', warmth: 1, note: '把备用吉他弦单独护好' },
      ],
    },
    home: {
      title: '清吧后台口',
      text: '木门后隐约有调音的声音。{customer}探出头，嗓子有点哑：「含片到了？弦也在？我十分钟后上台。」',
      choices: [
        { label: '把急件递过去，祝他今晚唱得顺', result: '{customer}含了一片，又试了试弦：「下次来，这杯我请。你坐靠窗那桌。」', warmth: 3, note: '把润喉含片和琴弦交给即将登台的驻唱歌手' },
        { label: '站在门边听他试了一小段，再离开', result: '他轻轻哼了两句，对你抬了抬下巴：「稳了。谢了，兄弟。」', warmth: 3, note: '在清吧门口听驻唱歌手试了一小段' },
      ],
    },
  },
  {
    id: 'bar_mart',
    tag: '驻唱急件',
    merchantId: 'm_xiaomai',
    item: '醒酒汤料和润喉糖',
    note: '驻唱间隙要用，请送到清吧，别走正门挤。',
    destScenes: ['customer_bar'],
    customerPhoto: 'customer_singer',
    customerNames: ['阿杰', '阿澄'],
    shop: {
      title: '取急送物品',
      text: '店主把醒酒汤料和润喉糖塞进纸袋：「清吧那单又来了。他嗓子金贵，糖要放在最上面。」',
      choices: [
        { label: '把润喉糖放在最上面', result: '袋子一层层码好。店主挥手：「去吧，别让他干等。」', warmth: 1, note: '把驻唱用的润喉糖放在袋口' },
        { label: '再确认是后门交接', result: '备注写着后门。你记下了。', warmth: 1, note: '确认了清吧后门交接' },
      ],
    },
    home: {
      title: '吧台边的交接',
      text: '{customer}从侧门出来，吉他还挎在肩上：「醒酒汤和糖？太好了，刚才有桌客人起哄，我嗓子先紧了。」',
      choices: [
        { label: '把袋子递过去，提醒先润嗓再上台', result: '{customer}撕开一颗糖：「听你的。唱完这首，我请你喝无酒精的。」', warmth: 3, note: '提醒驻唱歌手先润嗓再上台' },
        { label: '按备注在后门完成交接', result: '侧门很快合上。里面响起试音的和弦，像这座城夜里还醒着的一小块。', warmth: 2, note: '在清吧后门完成了驻唱急件交接' },
      ],
    },
  },
  {
    id: 'exam_night',
    tag: '考研加油',
    merchantId: 'm_xuezhang',
    item: '热可可和一张便利贴',
    note: '图书馆闭馆前送到。便利贴上请帮我写一句加油，我自己写不出来了。',
    destScenes: ['customer_dorm'],
    customerPhoto: 'customer_student',
    customerNames: ['阿宁', '林同学', '小周同学'],
    setsFlag: 'exam',
    shop: {
      title: '学长的热可可',
      text: '学长看了一眼备注，推了推眼镜，没在本子上记数据：「又一个考研的。我当年也是这样，闭馆前最难熬。」他把热可可封好，又拿出一沓便利贴，「加油那句，你来写吧。」',
      choices: [
        { label: '认真想一句，写在便利贴上', result: '你写下：「你已经走了很远，再走一点点。」学长看了半天：「这句我抄走了。」', warmth: 3, care: 1, minutes: 3, note: '给考研的学生写了一张加油便利贴' },
        { label: '请学长写，他是过来人', result: '学长想了想，写下：「我上岸了，你也会。」字有点歪，却很用力。', warmth: 2, minutes: 2, note: '请学长写了一句过来人的加油' },
      ],
    },
    home: {
      title: '闭馆前十分钟',
      text: '图书馆的灯一排排灭了。{customer}抱着书在门口等你，看见热可可，先看见了上面的便利贴。她低头读了一遍，没说话。',
      choices: [
        { label: '轻声说一句：明天也会有人等你', result: '{customer}抬起头，眼睛有点红：「谢谢。明天，我还来。」', warmth: 3, care: 1, note: '在闭馆前给考研的学生送去了热可可和便利贴' },
        { label: '把热可可递过去，不打扰她', result: '你转身的时候，听见身后很轻的一句：「我会考上的。」', warmth: 2, note: '把热可可和加油便利贴交给了考研的学生' },
      ],
    },
  },
  {
    id: 'spare_key',
    tag: '急件跑腿',
    merchantId: 'm_xiaomai',
    item: '备用钥匙和一袋青菜',
    note: '我妈把自己锁在门外了，备用钥匙寄放在黄叔小卖部。麻烦帮我送过去，我在外地赶不回来。',
    destScenes: ['customer_home'],
    customerPhoto: 'customer_elder',
    customerNames: ['周婆婆', '陈奶奶', '梁阿婆'],
    shop: {
      title: '寄存在小卖部的钥匙',
      text: '黄叔从抽屉最里面摸出一把系着红绳的钥匙：「这家的，寄存在我这儿三年了，头一回用上。」他又往袋子里塞了把青菜，「老人家站门口半天了，顺便带点菜，晚饭有着落。」',
      choices: [
        { label: '核对红绳上的门牌号', result: '红绳上挂着一个小木牌，门牌号写得清清楚楚。黄叔点头：「对，就是她家。」', warmth: 1, care: 1, minutes: 1, note: '核对了寄存钥匙上的门牌号' },
        { label: '谢谢黄叔多塞的青菜', result: '「谢什么，街坊。」黄叔摆摆手，「快去，别让老人家干站着。」', warmth: 2, minutes: 1, note: '带上了黄叔多塞的一把青菜' },
      ],
    },
    home: {
      title: '门外的老人',
      text: '{customer}坐在楼梯台阶上，手里拎着一袋垃圾，看见你手里的红绳钥匙，一下子站了起来：「哎呀，我就是倒个垃圾，风一吹门就关上了。」',
      choices: [
        { label: '帮她把门打开，再把菜提进屋', result: '门开了。{customer}拉着你的手说了好几声谢谢，又硬塞给你一个苹果。', warmth: 3, care: 1, minutes: 2, note: '帮锁在门外的老人开了门，把菜提进了屋' },
        { label: '把钥匙交给她，提醒以后挂在脖子上', result: '{customer}笑着把红绳套在手腕上：「好，好，以后倒垃圾也戴着。」', warmth: 2, note: '把备用钥匙交给了锁在门外的老人' },
      ],
    },
  },
  {
    id: 'office_cake',
    tag: '生日惊喜',
    merchantId: 'm_cake',
    item: '小号生日蛋糕',
    note: '同事们偷偷给他订的生日蛋糕。请别让他看见，交给 12 楼茶水间的同事。',
    destScenes: ['customer_office'],
    customerPhoto: 'customer_office',
    customerNames: ['周工', '林先生', '陈经理'],
    shop: {
      title: '一个要藏起来的蛋糕',
      text: '甜甜把蛋糕装进纯白的盒子，没系蝴蝶结：「同事们说要低调，蝴蝶结太显眼。」她又塞进一包蜡烛，「惊喜就靠你了，千万别在电梯里碰见寿星。」',
      choices: [
        { label: '请她把蜡烛和打火机分开装', result: '甜甜点头：「细心。茶水间不一定有火。」她把打火机塞进侧袋。', warmth: 1, care: 1, minutes: 1, note: '请蛋糕师把生日蜡烛和打火机分开装' },
        { label: '问一句寿星长什么样，好避开', result: '甜甜翻出聊天记录：「戴眼镜，穿深蓝西装，听说走路很快。」你记下了。', warmth: 2, minutes: 2, note: '记下了生日寿星的样子好避开他' },
      ],
    },
    home: {
      title: '电梯门开了',
      text: '电梯门一开，一个戴眼镜、穿深蓝西装的人正站在门口，看见你手里的白盒子：「外卖？送哪儿的？我帮你拿进去。」你看了一眼单子——收件人就是{customer}，寿星本人。',
      choices: [
        { label: '笑着说是送茶水间的，侧身走过去', result: '{customer}没多想，给你让了路。半小时后，12 楼传来一阵欢呼和跑调的生日歌。', warmth: 3, care: 1, minutes: 1, note: '在电梯口骗过了寿星，把蛋糕送进了茶水间' },
        { label: '把盒子往身后一藏，说是送隔壁公司的', result: '{customer}点点头走进了电梯。你松了口气，茶水间的同事冲你竖起大拇指。', warmth: 3, note: '把生日蛋糕藏到身后，替同事们守住了惊喜' },
      ],
    },
  },
];

export const ERRAND_STORY: Record<string, ErrandStory> = Object.fromEntries(ERRAND_STORIES.map((s) => [s.id, s]));

export function availableStories(flags: string[]): ErrandStory[] {
  return ERRAND_STORIES.filter((s) => !s.requiresFlag || flags.includes(s.requiresFlag));
}
