import type { CustomerSceneId, ShopSceneId } from '../cast';

export type JourneyEventStage = 'street' | 'shop' | 'community' | 'home';
export type JourneyEventTag = '中途插曲' | '店里小插曲' | '门口小状况';

export interface JourneyEventChoice {
  label: string;
  result: string;
  warmth?: number;
  note?: string;
}

export interface JourneyEvent {
  id: string;
  stage: JourneyEventStage;
  tag: JourneyEventTag;
  title: string;
  speaker: 'rider' | 'merchant' | 'customer';
  shopScenes?: ShopSceneId[];
  customerScenes?: CustomerSceneId[];
  periods?: Array<'noon' | 'evening'>;
  priority?: number;
  text: string;
  choices: JourneyEventChoice[];
}

/** 沉浸配送里的中途 / 门口事件。占位符：{rider} {merchant} {building} {customer} {dish} {owner} {note} */
export const JOURNEY_EVENTS: JourneyEvent[] = [
  {
    id: 'shower',
    stage: 'home',
    tag: '门口小状况',
    title: '客户在洗澡',
    speaker: 'customer',
    customerScenes: ['customer_home', 'customer_villa'],
    priority: 100,
    text: '你刚敲了两下门，屋里传来哗哗的水声。{customer}隔着门不好意思地喊：「等一下我在洗澡！要不先放门口鞋柜上，或者等我两分钟？」',
    choices: [
      {
        label: '放鞋柜上，拍张照发消息',
        result: '你把{dish}稳稳放上鞋柜，拍了张照片发过去。门里的水声小了一点，对方回：「看到了，谢谢你这么细心，我擦干就拿。」',
        warmth: 2,
        note: '客户在洗澡，把餐放上鞋柜并拍照告知',
      },
      {
        label: '回复没事，在门口多等两分钟亲手递热饭',
        result: '你靠着墙等了两分钟。门开了一条缝，{customer}头发还滴着水，双手接过还热着的{dish}：「真的不好意思，还好你愿意等。」',
        warmth: 3,
        note: '客户在洗澡，在门口多等两分钟亲手递上热饭',
      },
      {
        label: '挂在门把手上，留言提醒趁热吃',
        result: '袋子轻轻挂上门把手，你在便签上写：「趁热吃，小心烫。」门里传来一声：「收到啦，你也早点歇。」',
        warmth: 2,
        note: '客户在洗澡，把餐挂上门把手并留言趁热吃',
      },
    ],
  },
  {
    id: 'shop_rush',
    stage: 'shop',
    tag: '店里小插曲',
    title: '店铺爆单现炒',
    speaker: 'merchant',
    priority: 40,
    text: '{merchant}的出餐口贴满了小票。{owner}一边翻锅一边喊：「这单还要再炒两分钟！你是搭把手打包，还是等刚出锅的这一份？」',
    choices: [
      {
        label: '洗洗手，帮忙打包旁边几单',
        result: '你套好袋子、贴好小票。{owner}把刚出锅的{dish}先递给你：「手脚麻利，这单给你保温袋。」',
        warmth: 2,
        note: '店里爆单时搭了把手打包',
      },
      {
        label: '不催，等这一份刚出锅',
        result: '锅铲响了两声。{owner}揭开盖子：「刚离火，趁热送。」你把还烫手的{dish}放进餐箱。',
        warmth: 2,
        note: '等了一份刚出锅的热菜',
      },
    ],
  },
  {
    id: 'street_rain',
    stage: 'street',
    tag: '中途插曲',
    title: '街头阵雨',
    speaker: 'rider',
    priority: 35,
    text: '骑到半路，一阵急雨砸下来，路边洒水车也刚过去，地面亮晶晶的。餐箱还热着，你得选一条不容易湿的路。',
    choices: [
      {
        label: '给餐箱盖上雨罩，继续往前',
        result: '雨罩扣紧了。雨点打在箱盖上噼啪响，{dish}还是干的。',
        warmth: 1,
        note: '阵雨里给餐箱盖上了雨罩',
      },
      {
        label: '拐进骑楼屋檐，贴着墙根走',
        result: '骑楼下几乎不湿鞋。你把车把扶稳，听着雨从瓦沿滴下来。',
        warmth: 2,
        note: '阵雨时改走骑楼屋檐',
      },
    ],
  },
  {
    id: 'street_sprinkler',
    stage: 'street',
    tag: '中途插曲',
    title: '洒水车刚过',
    speaker: 'rider',
    periods: ['noon'],
    text: '午后的洒水车慢悠悠开过，路面反光。前面有积水，旁边骑楼底却还干着。',
    choices: [
      { label: '减速绕开积水', result: '车轮没有溅起水花。餐袋仍旧干净。', warmth: 1, note: '绕开了洒水后的积水' },
      { label: '改走骑楼底', result: '骑楼里凉快，也避开了水雾。你比原计划只晚了一小会儿。', warmth: 1, note: '洒水车过后改走骑楼底' },
    ],
  },
  {
    id: 'gate_register',
    stage: 'community',
    tag: '中途插曲',
    title: '小区门禁登记',
    speaker: 'rider',
    customerScenes: ['customer_home', 'customer_villa'],
    text: '{building}的门岗亮着灯。保安抬手：「外卖登记一下，哪一栋、找谁？」闸机还没开。',
    choices: [
      { label: '一项一项配合登记', result: '保安看了眼单号，抬杆放行：「电梯在右手，慢走。」', warmth: 1, note: '在小区门岗做了登记' },
      { label: '打电话请客户跟门岗说一声', result: '{customer}在电话里跟保安确认了房号。闸机滴的一声开了。', warmth: 2, note: '请客户协助通过了门禁' },
    ],
  },
  {
    id: 'elevator_repair',
    stage: 'community',
    tag: '中途插曲',
    title: '电梯维修爬楼',
    speaker: 'rider',
    text: '电梯门口贴着黄条：「检修中，请走楼梯。」{building}的楼道灯一盏盏亮着，餐还是热的。',
    choices: [
      { label: '护着餐箱，一层层爬上去', result: '爬到门口时你喘了口气。袋子没有洒，温度也还在。', warmth: 2, note: '电梯维修时爬楼把热饭送上去' },
      { label: '先给客户发消息，请对方到楼梯口接一下', result: '{customer}回：「我下来一半接你。」你们在转角完成了交接。', warmth: 2, note: '电梯维修时请客户到楼梯口交接' },
    ],
  },
  {
    id: 'office_meeting',
    stage: 'home',
    tag: '门口小状况',
    title: '顾客正在开会',
    speaker: 'customer',
    customerScenes: ['customer_office'],
    priority: 80,
    text: '前台把电话递过来。{customer}压低声音：「我在开会走不开。你是放前台拍张照通知我，还是等会议结束？」',
    choices: [
      {
        label: '放前台，拍照发消息通知',
        result: '你把{dish}放上前台托盘，拍了照。对方回：「看到了，散会就来取，谢谢。」',
        warmth: 2,
        note: '客户开会，把餐放前台并拍照通知',
      },
      {
        label: '在休息区等会议结束再亲手递上',
        result: '十来分钟后会议室门开了。{customer}快步过来：「让你久等了，还热着，太好了。」',
        warmth: 3,
        note: '等到客户散会后亲手递上热饭',
      },
    ],
  },
  {
    id: 'baby_sleep',
    stage: 'home',
    tag: '门口小状况',
    title: '宝宝刚睡着',
    speaker: 'customer',
    customerScenes: ['customer_home', 'customer_villa'],
    priority: 70,
    text: '门上贴着一张小纸条：「宝宝刚睡着，请别按门铃。」屋里很安静。{customer}大概就在门后。',
    choices: [
      {
        label: '轻轻敲门，无声完成交接',
        result: '门开了一条缝。{customer}竖起手指嘘了一声，接过{dish}，用口型说了谢谢。',
        warmth: 3,
        note: '宝宝睡着时轻敲门，无声交接',
      },
      {
        label: '按备注把餐放好，发消息说已经放到',
        result: '你把袋子放稳，拍了张没有闪光的照片。对方回了一个合十的表情。',
        warmth: 2,
        note: '宝宝睡着时把餐放好并轻声通知',
      },
    ],
  },
  {
    id: 'dorm_auntie',
    stage: 'home',
    tag: '门口小状况',
    title: '宿管阿姨拦了一下',
    speaker: 'rider',
    customerScenes: ['customer_dorm'],
    priority: 60,
    text: '宿舍楼门口，宿管阿姨指了指架子：「外卖放这儿，学生自己来拿。」架子上已经摆了好几袋，{customer}的备注还写着：{note}',
    choices: [
      { label: '找个稳当位置放好，再给学生发消息', result: '你把{dish}塞进里层，发了定位。很快有人回：「马上下来！」', warmth: 2, note: '在宿舍楼架子上放好餐并通知学生' },
      { label: '跟阿姨说明要亲手交到学生手里', result: '阿姨看了眼学生证照片，挥挥手：「那你在门口等，别进楼。」', warmth: 2, note: '跟宿管说明后在宿舍门口完成交接' },
    ],
  },
  {
    id: 'villa_concierge',
    stage: 'community',
    tag: '中途插曲',
    title: '洋房门厅要通报',
    speaker: 'rider',
    customerScenes: ['customer_villa'],
    text: '花园洋房的门厅铺着地毯。管家模样的人抬手：「哪一户？我帮您通报。」外面的树影落在石阶上。',
    choices: [
      { label: '报上房号，等对方下来', result: '对讲机里应了一声。你在门厅把{dish}提稳，等{customer}走到玄关。', warmth: 2, note: '在洋房门厅通报后等待客户' },
      { label: '请对方允许送到入户门口', result: '管家点头放行。石板路尽头就是那扇木门。', warmth: 1, note: '获准把餐送到洋房入户门口' },
    ],
  },
  {
    id: 'hotel_frontdesk',
    stage: 'community',
    tag: '中途插曲',
    title: '酒店前台核对房号',
    speaker: 'rider',
    customerScenes: ['customer_hotel'],
    priority: 75,
    text: '精品酒店前台抬起头：「外卖或闪送请先核对房号。」大堂很安静，你把{dish}提稳，不想让人听见太多。',
    choices: [
      { label: '轻声报上房号和尾号', result: '前台核对后点头：「电梯在右手，到了请轻敲门。」', warmth: 2, note: '在酒店前台轻声核对了房号' },
      { label: '请前台先打电话确认客人在房', result: '电话接通后，前台放行。你走进电梯，袋子仍旧封得好好的。', warmth: 2, note: '请酒店前台先确认客人在房' },
    ],
  },
  {
    id: 'hotel_elevator',
    stage: 'community',
    tag: '中途插曲',
    title: '电梯里的熟人',
    speaker: 'rider',
    customerScenes: ['customer_hotel'],
    priority: 65,
    text: '电梯门打开，里面站着一位眼熟的街坊。对方看了看你手里的{dish}，又把目光移开。楼层数字一格格往上跳。',
    choices: [
      { label: '点头打招呼，不多解释', result: '对方也点了点头。电梯到层后，你先侧身让人出去。', warmth: 1, note: '在酒店电梯里礼貌打了招呼' },
      { label: '把袋子往身侧收一收，安静上楼', result: '谁也没有多问。走廊地毯把脚步声吸得很轻。', warmth: 2, note: '在酒店电梯里安静护好了手里的东西' },
    ],
  },
  {
    id: 'night_market',
    stage: 'street',
    tag: '中途插曲',
    title: '夜市让路',
    speaker: 'rider',
    periods: ['evening'],
    text: '傍晚的夜市刚支起摊。人流从你车把两边涌过，烤串的烟把路灯熏成暖黄色。',
    choices: [
      { label: '下车推行，给人流让路', result: '你护着餐箱慢慢穿过。有人侧身让出一条缝。', warmth: 1, note: '夜市人流里下车推行' },
      { label: '绕到后巷，避开最挤的一段', result: '后巷安静许多。油烟淡了，车铃也清楚了。', warmth: 1, note: '绕开夜市最挤的一段' },
    ],
  },
];

export const JOURNEY_EVENT: Record<string, JourneyEvent> = Object.fromEntries(JOURNEY_EVENTS.map((e) => [e.id, e]));
