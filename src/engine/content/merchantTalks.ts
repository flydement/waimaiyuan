import type { JourneyEventChoice } from './journeyEvents';

/**
 * 每家餐饮店自己的取餐对话。first 是第一次来，again 是来过以后（老板认得你了）。
 * 占位符：{owner} {dish} {note} {rider}
 * 选项里 minutes 是这一步大约花几分钟（越久越凉），care 是用心程度（影响好评），risk 是路上洒的风险。
 */
export interface MerchantTalk {
  title: string;
  first: string;
  again: string;
  choices: JourneyEventChoice[];
}

export const MERCHANT_TALK: Record<string, MerchantTalk> = {
  m_changfen: {
    title: '米浆的热气',
    first: '{owner}把蒸盘从笼屉里抽出来，米皮薄得透光。「{dish}要趁滑嫩吃，凉了就硬。我凌晨四点磨的浆，别辜负它。」备注写着：{note}',
    again: '{owner}看见你，先把酱油壶推过来：「还是你啊。{dish}刚出笼，酱汁我另装，免得泡软。」',
    choices: [
      { label: '请陈伯把酱汁单独装', result: '{owner}拧紧一个小酱料盒：「到了再淋，皮才滑。」', warmth: 1, care: 1, minutes: 2, note: '请陈伯把肠粉酱汁单独装好' },
      { label: '看他把下一笼米浆倒进蒸盘', result: '米浆铺开，像一层薄雾。{owner}说这手艺练了四十年，你多站了一会儿。', warmth: 2, minutes: 4, note: '看陈伯蒸了一笼肠粉' },
      { label: '接过就走，趁滑嫩送到', result: '你把袋子平放进餐箱。{owner}在身后喊：「平着放！」', warmth: 1, minutes: 1, note: '接过肠粉就出发' },
    ],
  },
  m_shaola: {
    title: '烧鹅挂在玻璃后面',
    first: '{owner}抡起斩刀，烧鹅皮「咔」一声脆响。「{dish}，肉我挑的是腿那块。」他把饭盒扣紧，又看了一眼备注：{note}',
    again: '{owner}刀没停：「老规矩，腿肉。你们站的单我都给多一勺卤汁。」',
    choices: [
      { label: '夸一句刀法利落', result: '{owner}得意地把刀在砧板上敲了两下：「全街第一，不是吹的。」', warmth: 2, minutes: 2, note: '夸了肥仔荣的刀法' },
      { label: '请他把卤汁装在饭盒边上', result: '「懂行。」{owner}把卤汁浇在一侧，米饭还是松的。', warmth: 1, care: 1, minutes: 2, note: '请烧腊店把卤汁浇在一边' },
      { label: '核对是不是双拼还是单拼', result: '小票对上了。{owner}笑：「怕我斩错？我斩错一次，请你吃一个月。」', warmth: 1, minutes: 2, note: '核对了烧腊饭的单双拼' },
    ],
  },
  m_dun: {
    title: '炖了四个钟的汤',
    first: '{owner}把瓦煲里的汤舀进保温杯，一滴不洒。「{dish}炖足四个钟。催也没用，但现在好了。」她又看了眼备注：{note}',
    again: '{owner}早把保温杯摆在台上：「知道你们站的人会来，汤我一直温着。」',
    choices: [
      { label: '请阿婆把杯盖再拧紧一圈', result: '{owner}用围裙垫着手又拧了一圈：「汤洒了，四个钟就白炖了。」', warmth: 2, care: 1, minutes: 2, note: '请何阿婆把汤杯拧紧' },
      { label: '听阿婆讲这汤放了什么', result: '「霸王花、猪骨、两颗蜜枣。」{owner}一样样数，你听得很认真。', warmth: 2, minutes: 4, note: '听何阿婆讲了一锅汤' },
      { label: '道谢，抱着保温杯出门', result: '杯壁烫手。{owner}挥挥手：「骑慢点，汤比人娇气。」', warmth: 1, minutes: 1, note: '抱着阿婆的汤出门' },
    ],
  },
  m_xiaochao: {
    title: '颠勺的歌声',
    first: '后厨里传来跑调的歌声。{owner}端着锅出来，一边哼一边装盒：「{dish}，大火三十秒，锅气最足的时候给你。」备注：{note}',
    again: '{owner}隔着出餐口就认出你：「又是你！今天唱的是新歌，听不听？」锅里的{dish}刚好起锅。',
    choices: [
      { label: '在出餐口听他把这首唱完', result: '{owner}唱到高音破了，自己先笑出声。你也笑了，餐盒稍微没那么烫了。', warmth: 3, minutes: 5, note: '听王师傅在出餐口唱完一首歌' },
      { label: '请他留一点锅气，盒盖别扣死', result: '「懂吃！」{owner}在盒盖上戳了两个小孔，「这样不闷，菜不出水。」', warmth: 1, care: 1, minutes: 2, note: '请王师傅给菜盒留了透气孔' },
      { label: '接过就走，锅气不等人', result: '你把还烫手的盒子塞进保温层。歌声在身后又响起来。', warmth: 1, minutes: 1, note: '趁锅气接走了家常菜' },
    ],
  },
  m_zhou: {
    title: '湖边的粥铺',
    first: '{owner}说话慢，舀粥更慢。「{dish}……要熬到米开花。」他把盖子盖上，推了推眼镜，看了很久备注：{note}',
    again: '{owner}慢慢抬头：「哦，是你。」他把早就熬好的{dish}推过来，「今天米开得好。」',
    choices: [
      { label: '耐心等他慢慢封好口', result: '{owner}把封口压了三遍，才满意地点头：「粥洒了，比凉了还难受。」', warmth: 2, care: 1, minutes: 3, note: '耐心等梁叔把粥封好' },
      { label: '问一句粥铺开了多少年', result: '「二十三年。」{owner}想了想，「湖边的柳树，是开张那年种的。」', warmth: 2, minutes: 4, note: '听梁叔说起湖边那棵柳树' },
      { label: '帮他把勺子和咸菜一起装进袋', result: '你把小咸菜塞好。{owner}笑得很慢：「手比我快。」', warmth: 1, minutes: 2, note: '帮粥铺装好了勺子和咸菜' },
    ],
  },
  m_zhujiao: {
    title: '一锅老卤',
    first: '卤水锅咕嘟咕嘟地响。{owner}夹起一块猪脚，在锅边抖了抖：「{dish}，卤水是我爸传下来的，三十年没断过火。」备注：{note}',
    again: '{owner}冲你扬了扬下巴：「卤蛋给你们站的单多加半个，别声张。」',
    choices: [
      { label: '请他把卤汁和饭分开装', result: '{owner}多拿了个小盒：「懂的人都这么点。到了再拌。」', warmth: 1, care: 1, minutes: 2, note: '请猪脚饭把卤汁单独装' },
      { label: '问问这锅卤水的来历', result: '「我爸在老家摆了二十年摊。」{owner}看着锅，声音低了一点，「他现在不来了，卤还在。」', warmth: 3, minutes: 4, note: '听阿龙讲了那锅老卤' },
      { label: '谢谢多加的卤蛋', result: '{owner}摆摆手：「谢什么，吃饱了才有力气跑。」', warmth: 1, minutes: 1, note: '收下了阿龙多加的卤蛋' },
    ],
  },
  m_chaofen: {
    title: '一个人一口锅',
    first: '「{dish}——好嘞！」{owner}吼了一嗓子，锅里窜起一团火。他单手颠锅，额头全是汗。备注他吼着念了一遍：{note}',
    again: '「是你啊！」{owner}的嗓门盖过了抽油烟机，「{dish}马上好，三十秒！」',
    choices: [
      { label: '帮他把打包盒先撑开', result: '{owner}一锅倒进去刚好：「配合得好！下次给你加蛋！」', warmth: 2, minutes: 2, note: '帮阿强撑开了打包盒' },
      { label: '递上一瓶水，让他喘口气', result: '{owner}仰头喝了半瓶：「爽！你们站的人就是够意思。」', warmth: 3, minutes: 3, note: '给满头汗的阿强递了一瓶水' },
      { label: '站远一点，等炒好就走', result: '火光一闪，河粉出锅。你接过还冒着油星的盒子。', warmth: 1, minutes: 1, note: '等阿强炒好就出发' },
    ],
  },
  m_malatang: {
    title: '一锅红汤',
    first: '{owner}用长筷子把{dish}捞进碗里，红油晃了晃：「你们临江人吃不了辣，我已经少放了。」她看了眼备注：{note}，又皱了皱眉。',
    again: '{owner}一见你就笑：「今天这单是微辣，真的微辣，我对天发誓。」',
    choices: [
      { label: '请蓉姐把汤和料分开装', result: '{owner}啧了一声：「行行行，到了一泡就好。」汤单独封好，料不会泡烂。', warmth: 1, care: 1, minutes: 2, note: '请麻辣烫把汤和料分开装' },
      { label: '问她四川的麻辣烫有什么不同', result: '{owner}一下来了劲：「我们那儿的汤底，要炒三遍料！」她讲了好一会儿，你没打断。', warmth: 3, minutes: 5, note: '听蓉姐讲家乡的麻辣烫' },
      { label: '核对一下辣度', result: '小票上写着「微辣」。{owner}理直气壮：「我这就是微辣。」', warmth: 1, minutes: 1, note: '核对了麻辣烫的辣度' },
    ],
  },
  m_shitang: {
    title: '食堂二楼的窗口',
    first: '{owner}把餐盒打满，手稳稳的：「以前打饭手抖，学生都骂我。现在做外送，一勺是一勺。」{dish}装得冒尖。备注：{note}',
    again: '{owner}隔着窗口喊你：「来啦？今天{dish}多给了一勺，别告诉别人。」',
    choices: [
      { label: '请阿姨把盖子压紧，太满容易洒', result: '{owner}用手掌把盖子压下去：「满点好，压紧更好。」', warmth: 1, care: 1, minutes: 2, note: '请食堂阿姨压紧了冒尖的餐盒' },
      { label: '说一句：阿姨的手现在一点都不抖', result: '{owner}愣了愣，眼睛弯起来：「你这孩子，嘴真甜。」', warmth: 3, minutes: 2, note: '跟食堂阿姨说她手一点都不抖' },
      { label: '接过就走，学生在等', result: '你把袋子提稳。窗口后面，{owner}已经在盛下一份。', warmth: 1, minutes: 1, note: '从食堂二楼接走了餐' },
    ],
  },
  m_tangshui: {
    title: '桂香糖水铺',
    first: '{owner}正在搅一锅芝麻糊，桂花的香从锅边飘起来。「{dish}给你。热的要趁热，冰的要趁冰，糖水最讲时候。」备注：{note}',
    again: '{owner}早把{dish}装好了，还在袋子里多塞了一小包桂花糖：「给你的，路上含一颗。」',
    choices: [
      { label: '请桂姨在杯口多垫一层保鲜膜', result: '{owner}笑：「你比我还讲究。」保鲜膜绷得平平的。', warmth: 1, care: 1, minutes: 2, note: '请桂姨给糖水杯口多垫一层膜' },
      { label: '问问桂姨记不记得这位客人的口味', result: '{owner}想了一下：「记得，少糖。上次那位客人说孩子刚长牙。」她又把糖减了一点。', warmth: 3, minutes: 3, care: 1, note: '桂姨按熟客口味又减了点糖' },
      { label: '谢过桂花糖，赶紧出发', result: '桂花糖在嘴里化开。你把杯子竖着卡进餐箱。', warmth: 1, minutes: 1, note: '含着桂姨给的桂花糖出发' },
    ],
  },
  m_naicha: {
    title: '吧台后面的单词本',
    first: '{owner}一边摇杯一边小声念：「abandon、abandon……」看见你，她赶紧把单词本合上。「{dish}好了！封口压过，备注：{note}。」',
    again: '{owner}冲你晃了晃单词本：「今天背到 C 了！」{dish}已经封好放在台上。',
    choices: [
      { label: '核对冰量和糖度', result: '杯身贴纸写得清清楚楚。{owner}点头：「放心，背单词不影响做奶茶。」', warmth: 1, care: 1, minutes: 2, note: '核对了奶茶的冰量和糖度' },
      { label: '考她一个单词', result: '「persevere！」{owner}抢答，「坚持不懈。」她笑得很开心，你也觉得今天能多跑两单。', warmth: 3, minutes: 3, note: '在奶茶店考了小优一个单词' },
      { label: '请她把杯子竖着装进杯托', result: '{owner}把杯托扣好：「这样洒不了。」', warmth: 1, care: 1, minutes: 1, note: '请奶茶店用杯托装好饮品' },
    ],
  },
  m_xuezhang: {
    title: '论文调研中的奶茶店',
    first: '{owner}推了推眼镜，在本子上记了一笔：「第 1024 位顾客，{dish}，备注：{note}。」他抬头解释：「我在写外卖时间分布的论文。」',
    again: '{owner}一见你就翻开本子：「你是我样本里出现次数最多的骑手。」他把{dish}递过来。',
    choices: [
      { label: '配合他回答两个调研问题', result: '「一天跑几单？最怕什么天气？」你认真回答。{owner}写得飞快：「谢谢，致谢里写你们站。」', warmth: 3, minutes: 4, note: '帮学长回答了论文调研问题' },
      { label: '请他把吸管单独装好', result: '{owner}把吸管放进袋子侧袋：「细节决定好评率。这也是我的结论之一。」', warmth: 1, care: 1, minutes: 2, note: '请学长把吸管单独装好' },
      { label: '笑着说论文加油，接过就走', result: '{owner}比了个手势：「你也加油，样本先生。」', warmth: 1, minutes: 1, note: '跟学长说了一句论文加油' },
    ],
  },
  m_zhachuan: {
    title: '油锅旁的十年',
    first: '油锅滋滋响。{owner}用漏勺把{dish}捞起来，抖掉油：「刚炸好，脆的。别盖死盖子，一闷就软。」备注：{note}',
    again: '{owner}把漏勺一敲：「来啦！老顾客的单我多撒了一把孜然。」',
    choices: [
      { label: '请他在纸袋上扎几个透气孔', result: '{owner}用竹签扎了三个孔：「对喽，这样到了还是脆的。」', warmth: 1, care: 1, minutes: 2, note: '请炸串摊给纸袋扎了透气孔' },
      { label: '问一句油锅边站十年累不累', result: '{owner}擦了把汗：「累。可学生们下了晚自习，第一口就是我这儿。」', warmth: 3, minutes: 3, note: '和胖叔聊了油锅边的十年' },
      { label: '接过就走，趁脆送到', result: '纸袋还烫手。你把它放在餐箱最上层，不压着。', warmth: 1, minutes: 1, note: '趁脆接走了炸串' },
    ],
  },
  m_lengmian: {
    title: '东北口音的铁板',
    first: '「来了老弟！」{owner}的铁铲在铁板上敲得当当响。{dish}翻了个面，刷上酱：「备注我瞅见了，{note}，放心！」',
    again: '「哎呀妈，是你！」{owner}乐了，「今儿给你多刷一层酱，管够。」',
    choices: [
      { label: '请他把酱料少刷一点，免得渗袋', result: '「讲究人儿！」{owner}收了收手，「酱少了，袋子就干净了。」', warmth: 1, care: 1, minutes: 2, note: '请老铁少刷一点酱免得渗袋' },
      { label: '跟他唠两句东北的冬天', result: '「我们那儿零下三十度，烤冷面得揣怀里送！」{owner}说得眉飞色舞。', warmth: 3, minutes: 4, note: '跟老铁唠了东北的冬天' },
      { label: '接过来就走，别凉了', result: '{owner}在身后喊：「慢点骑，老弟！」', warmth: 1, minutes: 1, note: '接过烤冷面就出发' },
    ],
  },
  m_kafei: {
    title: '吧台上的咖啡豆',
    first: '{owner}挽着袖子，小臂上纹着一颗咖啡豆。他把{dish}的杯盖按紧：「冰的别晃，热的别倒放。备注：{note}，记住了。」',
    again: '{owner}抬了抬下巴：「老样子？」他已经把{dish}装进了杯托，「今天的豆子是新烘的。」',
    choices: [
      { label: '请他用杯托卡稳杯子', result: '{owner}把杯托扣紧：「咖啡洒了，客人会记仇的。」', warmth: 1, care: 1, minutes: 2, note: '请咖啡店用杯托卡稳了杯子' },
      { label: '问问他手臂上的纹身', result: '「开店那天纹的。」{owner}笑了笑，「怕自己哪天不想干了，看一眼就想起来。」', warmth: 3, minutes: 3, note: '听阿凯讲了咖啡豆纹身' },
      { label: '接过就走，冰块还没化', result: '杯壁凝着水珠。你把它卡进餐箱的杯位里。', warmth: 1, minutes: 1, note: '趁冰接走了咖啡' },
    ],
  },
  m_qingshi: {
    title: '每份沙拉都要拍照',
    first: '{owner}举着手机对着{dish}拍了三张，才满意地扣上盖子：「好看是第一口。备注：{note}，我也拍下来了。」',
    again: '{owner}笑着把盒子转向你：「今天的摆盘，你给打几分？」',
    choices: [
      { label: '请她把酱汁单独放好', result: '{owner}把酱汁盒卡进侧边：「这样菜叶不会蔫。拍照也好看。」', warmth: 1, care: 1, minutes: 2, note: '请轻食店把沙拉酱单独放好' },
      { label: '认真给摆盘打个九分', result: '「为什么不是十分？」{owner}瞪大眼睛，又笑了，「好吧，牛油果确实切歪了。」', warmth: 3, minutes: 3, note: '给Vivi的摆盘打了九分' },
      { label: '接过就走，盒子平放', result: '你把盒子平放在餐箱里，一片叶子都没动。', warmth: 1, minutes: 1, note: '平稳接走了沙拉' },
    ],
  },
  m_bento: {
    title: '一小时两百份',
    first: '出餐台上排满了便当。{owner}戴着厨师帽，手上不停：「{dish}，这单是你的。备注：{note}。下一份！」',
    again: '{owner}头都没抬：「你们站的放左边第一格，我专门留的。」',
    choices: [
      { label: '帮刘姐把几份贴好单号', result: '{owner}终于抬头看了你一眼：「好孩子，帮大忙了。」她把一盒味噌汤塞进你的袋子。', warmth: 3, minutes: 4, note: '帮刘姐贴了几份便当单号' },
      { label: '核对便当和单号', result: '单号对上了。{owner}说：「我一小时两百份，从没错过。」', warmth: 1, care: 1, minutes: 2, note: '核对了便当单号' },
      { label: '拿上左边第一格就走', result: '便当还是热的。你在心里给刘姐点了个赞。', warmth: 1, minutes: 1, note: '从便当店左边第一格拿走了餐' },
    ],
  },
  m_guoqie: {
    title: '鲜果时光',
    first: '{owner}的刀在菠萝上转了一圈，皮整整齐齐地掉下来。「{dish}切好了，冰袋塞底下。备注：{note}。」',
    again: '{owner}冲你晃了晃刀：「今天的芒果特别甜，我偷偷多放了两块。」',
    choices: [
      { label: '请她在底下再加一个冰袋', result: '{owner}从冰柜里摸出冰袋：「水果怕热，比人还怕。」', warmth: 1, care: 1, minutes: 2, note: '请鲜果店多加了一个冰袋' },
      { label: '看她切完一个菠萝', result: '刀光一闪一闪，菠萝变成整齐的小块。你看得有点入迷。', warmth: 2, minutes: 4, note: '看小芳切完了一整个菠萝' },
      { label: '接过就走，冰还硬着', result: '盒子凉凉的。你把它放在餐箱阴凉的那一侧。', warmth: 1, minutes: 1, note: '趁冰接走了水果' },
    ],
  },
  m_xiaomai: {
    title: '整条巷子的消息站',
    first: '{owner}从冰柜后面探出头：「{dish}齐了。」他压低声音，「顺便告诉你，三号楼的电梯今天又坏了。」备注：{note}',
    again: '{owner}一边找零钱一边说：「你上回送的那家，听说孩子考上了。」他把东西递过来。',
    choices: [
      { label: '道谢，记下他说的消息', result: '{owner}满意地点头：「消息比货值钱。」你知道接下来该走哪条路了。', warmth: 2, minutes: 2, care: 1, note: '记下了黄叔说的巷子消息' },
      { label: '核对货品和数量', result: '{owner}一样样点：「矿泉水两瓶、泡面一桶……齐了。」', warmth: 1, care: 1, minutes: 2, note: '核对了小卖部货品' },
      { label: '跟他聊两句巷子里的新鲜事', result: '{owner}一下打开了话匣子。等你走出店门，已经知道了半条街的家常。', warmth: 2, minutes: 5, note: '和黄叔聊了巷子里的新鲜事' },
    ],
  },
};
