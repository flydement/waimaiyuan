import type { EventCard } from '../types';

/**
 * 事件卡。温和的城市喜剧：不取笑顾客，也不取笑骑手；违章只增风险，不给收益。
 * 占位符：{rider} {merchant} {building} {player} {dish}
 */
export const EVENTS: EventCard[] = [
  // ======================= 交付瞬间 =======================
  {
    id: 'e_barefoot', trigger: 'deliver', category: 'comedy', title: '光脚开门', speaker: 'customer', emotion: 'shy',
    when: { kinds: ['residence', 'qilou'] },
    text: '门开了，一个穿睡衣的人光着两只脚站在门口，一边接{dish}一边低头找拖鞋，找了半天只找到一只。',
    options: [
      { label: '装作没看见', result: '你们默契地都没提拖鞋的事。门轻轻关上了。', emotion: 'neutral' },
      { label: '提醒一句：地上凉', result: '「哎，谢谢啊！」对方踮着脚笑，顺手点了个五星。', emotion: 'happy', effects: { rep: 0.01 } },
      { label: '帮他把拖鞋踢过去', result: '拖鞋精准滑到脚边。对方愣了一下，大笑着塞了 ¥2 小费。', emotion: 'happy', effects: { money: 2, delay: 1 } },
    ],
  },
  {
    id: 'e_dog_steal', trigger: 'deliver', category: 'trouble', title: '狗偷吃', speaker: 'rider', emotion: 'surprised',
    when: { kinds: ['village', 'residence'] },
    text: '{rider}刚把{dish}放在门口准备拍照，一只黄狗从楼梯拐角冲出来，叼起袋子就跑，尾巴摇得像螺旋桨。',
    options: [
      { label: '追！', result: '{rider}追了两层楼，袋子找回来了，汤洒了一半。顾客看着狗，哭笑不得。', emotion: 'sad', effects: { stamina: -8, delay: 3, rep: -0.01 } },
      { label: '打电话说明情况', result: '顾客：「是我家旺财吧？……我下楼拿，别追了。」还给了个好评。', emotion: 'shy', effects: { delay: 2, rep: 0.01 } },
      { label: '自掏腰包重新买', result: '你让{rider}去{merchant}再买一份。站里贴了钱，口碑稳住了。', emotion: 'neutral', effects: { money: -18, delay: 5, rep: 0.02 } },
    ],
  },
  {
    id: 'e_kid_door', trigger: 'deliver', category: 'warm', title: '开门的是小孩', speaker: 'customer', emotion: 'surprised',
    when: { kinds: ['residence'] },
    text: '门开了一条缝，一个小学生踮着脚往外看：「妈妈说不能给陌生人开门……你是外卖叔叔吗？」',
    options: [
      { label: '放门口，隔着门说话', result: '「我放门口了，等我下楼你再拿哦。」门后传来一声很响的「好！」', emotion: 'happy', effects: { rep: 0.01 } },
      { label: '打电话给家长确认', result: '家长连声道谢：「这孩子，又自己开门了。」给了你五星和 ¥3。', emotion: 'shy', effects: { delay: 2, money: 3, rep: 0.02 } },
    ],
  },
  {
    id: 'e_neighbor_take', trigger: 'deliver', category: 'trouble', title: '门口被拿走', speaker: 'customer', emotion: 'angry',
    when: { kinds: ['residence', 'village'] },
    text: '十分钟后顾客打来电话：「你说放门口了，我门口什么都没有啊！」{rider}翻出照片——照片里袋子确实在门口。',
    options: [
      { label: '发照片，提出申诉', result: '平台客服看了照片：「证据清楚，不算你的。」原来是邻居拿错了，晚上还了回来。', emotion: 'shy', effects: { rep: 0.005 } },
      { label: '道歉，赔一份', result: '你赔了钱。顾客反倒不好意思了：「其实也不怪你……」', emotion: 'neutral', effects: { money: -20, rep: 0.015 } },
    ],
  },
  {
    id: 'e_shower', trigger: 'deliver', category: 'comedy', title: '在洗澡', speaker: 'customer', emotion: 'shy',
    when: { kinds: ['residence', 'qilou', 'village'] },
    text: '门铃按了三遍，门里传来哗哗的水声，和一声闷闷的喊：「等一下！我在洗澡！马上——马上就好！」',
    options: [
      { label: '再等两分钟', result: '门开了，顶着一头泡沫的人接过袋子，一个劲儿地鞠躬。', emotion: 'shy', effects: { delay: 2, rep: 0.01 } },
      { label: '挂门把手上，发消息', result: '「已挂门把手，记得擦干再拿～」对方回了一串笑哭的表情。', emotion: 'happy' },
    ],
  },
  {
    id: 'e_ex_colleague', trigger: 'deliver', category: 'comedy', title: '前同事', speaker: 'customer', emotion: 'surprised',
    when: { kinds: ['office', 'residence'] },
    text: '开门的人愣住了：「{rider}？！你不是在厂里当组长吗？」——是以前一个车间的老同事。',
    options: [
      { label: '笑着说现在挺好', result: '「自由！」老同事竖大拇指，非要加个微信，说以后都点你们站的单。', emotion: 'happy', effects: { rep: 0.02, mood: 4 } },
      { label: '有点尴尬，赶紧走', result: '电梯门关上的时候，{rider}长长出了一口气。', emotion: 'neutral', effects: { mood: -3 } },
    ],
  },
  {
    id: 'e_front_desk', trigger: 'deliver', category: 'trouble', title: '前台拦下', speaker: 'customer', emotion: 'neutral',
    when: { kinds: ['office'] },
    text: '「外卖不能上楼，放前台架子上。」可顾客备注写着：「请务必送到 28 楼，我在开会走不开！」',
    options: [
      { label: '放前台，打电话说明', result: '顾客叹了口气：「好吧，我抽空下来。」没扣分，也没好评。', emotion: 'neutral' },
      { label: '登记访客码再上楼', result: '登记、过闸机、等电梯。送到时会议刚散，顾客感动得想哭。', emotion: 'happy', effects: { delay: 4, rep: 0.02, money: 2 } },
    ],
  },
  {
    id: 'e_elevator_queue', trigger: 'deliver', category: 'trouble', title: '电梯长队', speaker: 'rider', emotion: 'sad',
    when: { kinds: ['office'], shift: 'lunch' },
    text: '大堂里排电梯的队一直拐到旋转门。{rider}抬头看了一眼：显示屏上六部电梯，五部写着「满载」。',
    options: [
      { label: '老老实实排队', result: '排了五分钟，跟一电梯的白领一起数楼层。', emotion: 'neutral', effects: { delay: 5 } },
      { label: '走消防楼梯（9 楼）', result: '{rider}爬到 9 楼，喘得说不出话。顾客递来一瓶水。', emotion: 'sad', effects: { stamina: -12, delay: 2 } },
      { label: '问保安有没有货梯', result: '{rider}嘴甜，保安大哥一挥手：「走货梯吧，下不为例。」', emotion: 'happy', requires: { trait: 'sweet' }, effects: { delay: 1 } },
    ],
  },
  {
    id: 'e_wrong_floor', trigger: 'deliver', category: 'comedy', title: '是 6 不是 9', speaker: 'customer', emotion: 'surprised',
    when: { kinds: ['residence', 'qilou', 'village'] },
    text: '开门的老伯看了看小票：「609？我这是 906。」原来顾客门牌上的 6 掉了一颗钉子，倒挂成了 9。',
    options: [
      { label: '道谢，下楼重找', result: '老伯在背后喊：「三楼那家！他家门牌也歪着！」', emotion: 'happy', effects: { delay: 3 } },
      { label: '顺手帮老伯把门牌扶正', result: '老伯乐了，硬塞给{rider}一个橘子。', emotion: 'happy', effects: { delay: 4, mood: 5 } },
    ],
  },
  {
    id: 'e_door_number', trigger: 'deliver', category: 'trouble', title: '门牌重号', speaker: 'rider', emotion: 'surprised',
    when: { kinds: ['village'] },
    text: '握手楼里一模一样的楼梯口，左边一个「11 号」，右边也一个「11 号」，中间还有个「11 号之一」。手机信号一格。',
    options: [
      { label: '挨个敲门问', result: '敲到第三家，一位阿姨说：「找小林啊？他住天台。」', emotion: 'neutral', effects: { delay: 4, stamina: -5 } },
      { label: '去小卖部问黄叔', result: '黄叔连头都没抬：「左边那个 11 号是假的，房东为了好租。」', emotion: 'happy', effects: { delay: 2 } },
      { label: '凭直觉，走右边', result: '{rider}是本地人，一眼就看出右边那栋晾的衣服是外卖备注里说的蓝床单。', emotion: 'happy', requires: { trait: 'local' }, effects: { rep: 0.01 } },
    ],
  },
  {
    id: 'e_dog_chase', trigger: 'deliver', category: 'comedy', title: '被狗追', speaker: 'rider', emotion: 'surprised',
    when: { kinds: ['village'] },
    text: '巷子口趴着一只大白狗，{rider}一靠近，它就站起来，慢悠悠地跟在电动车后面，一直跟到了楼下。',
    options: [
      { label: '加速甩开它', result: '狗没追上，餐也晃了一路。顾客说汤有点洒。', emotion: 'sad', effects: { rep: -0.01, safety: -3 } },
      { label: '停车，跟它对视', result: '大白狗盯着你看了十秒，打了个哈欠，躺下了。', emotion: 'happy', effects: { delay: 1 } },
      { label: '分它一根火腿肠', result: '从此新村多了一只给你们站带路的狗。', emotion: 'happy', effects: { money: -2, mood: 6, flag: 'dog_friend' } },
    ],
  },
  {
    id: 'e_dog_friend', trigger: 'deliver', category: 'warm', title: '带路的狗', speaker: 'rider', emotion: 'happy', once: true,
    when: { kinds: ['village'], flags: ['dog_friend'] },
    text: '那只大白狗又在巷口等着了。{rider}一到，它就小跑在前面，一路把人带到了{building}门口，然后坐下，等着。',
    options: [
      { label: '摸摸头，再给一根肠', result: '它叼着火腿肠满意地走了。{rider}说今天的单都特别顺。', emotion: 'happy', effects: { money: -2, mood: 8, stamina: 4 } },
      { label: '给它起个名字：单王', result: '新村群里从此流传着「单王狗」的传说。', emotion: 'happy', effects: { teamMood: 3 } },
    ],
  },
  {
    id: 'e_stairs6', trigger: 'deliver', category: 'trouble', title: '六楼没电梯', speaker: 'rider', emotion: 'sad',
    when: { kinds: ['qilou'] },
    text: '木楼梯又窄又陡，转角还堆着一辆婴儿车和三箱旧报纸。顾客备注：「麻烦送上来，楼下的门锁坏了。」',
    options: [
      { label: '一口气爬上去', result: '{rider}到顶楼时腿都在抖。阿伯端出一碗糖水：「后生仔，喝完再走。」', emotion: 'happy', effects: { stamina: -10, mood: 5 } },
      { label: '打电话请顾客下楼一半', result: '两人在三楼半会合，像接头一样完成了交接。', emotion: 'neutral', effects: { delay: 2 } },
    ],
  },
  {
    id: 'e_jiefang', trigger: 'deliver', category: 'warm', title: '街坊', speaker: 'customer', emotion: 'happy',
    when: { kinds: ['qilou'] },
    text: '隔壁阿婆从窗户探出头：「又是你啊后生仔！我孙子说你们站送得最快，下次我也点。」',
    options: [
      { label: '阿婆我教你怎么点', result: '你们站的订单栏里，从此多了一个「多放葱」的老顾客。', emotion: 'happy', effects: { delay: 3, rep: 0.02 } },
      { label: '笑着挥挥手', result: '阿婆也挥挥手，一直看着{rider}拐出巷子。', emotion: 'happy', effects: { mood: 3 } },
    ],
  },
  {
    id: 'e_dorm_auntie', trigger: 'deliver', category: 'comedy', title: '宿管阿姨', speaker: 'customer', emotion: 'angry',
    when: { kinds: ['campus'] },
    text: '宿管阿姨叉着腰：「外卖一律放架子上！」架子上已经堆了四十多份，最上面那份奶茶摇摇欲坠。',
    options: [
      { label: '找个稳当的位置放好', result: '{rider}把奶茶塞进最底层，还用两份炸鸡卡住。完美。', emotion: 'neutral', effects: { delay: 1 } },
      { label: '帮阿姨把架子理一理', result: '阿姨的脸色缓和了：「你们站的小伙子不错。」以后都给你们留个好位置。', emotion: 'happy', effects: { delay: 4, rep: 0.02 } },
    ],
  },
  {
    id: 'e_group_order', trigger: 'deliver', category: 'comedy', title: '凑单的学生', speaker: 'customer', emotion: 'happy',
    when: { kinds: ['campus'] },
    text: '楼下站着六个学生，每人举着手机：「我是尾号 3321！」「我是 0457！」「他俩是一单！」「不对我是他那单的！」',
    options: [
      { label: '耐心一个个核对', result: '核了三分钟，一份都没发错。学生们鼓起掌来。', emotion: 'happy', effects: { delay: 3, rep: 0.02 } },
      { label: '大喊：自己来拿！', result: '一阵混乱之后，有人拿错了一杯奶茶，两人在群里换了回来。', emotion: 'surprised', effects: { rep: -0.01 } },
    ],
  },
  {
    id: 'e_class_out', trigger: 'deliver', category: 'trouble', title: '下课爆单', speaker: 'rider', emotion: 'surprised',
    when: { kinds: ['campus'], shift: 'dinner' },
    text: '下课铃一响，明德楼里涌出一千个人，整条步行街瞬间被淹没。{rider}推着车，像一条逆流的鱼。',
    options: [
      { label: '停车，步行挤进去', result: '{rider}在人海里举着袋子喊名字，终于送到了。', emotion: 'neutral', effects: { delay: 3, stamina: -4 } },
      { label: '约到外卖柜', result: '顾客同意了。外卖柜前也排起了长队，不过不关{rider}的事了。', emotion: 'happy', effects: { delay: 1 } },
    ],
  },
  {
    id: 'e_no_coriander', trigger: 'deliver', category: 'trouble', title: '说好不要香菜', speaker: 'customer', emotion: 'angry',
    text: '顾客打开盖子，脸一下就垮了：「备注写了三遍不要香菜！」{dish}上面，翠绿的香菜正骄傲地铺了一层。',
    options: [
      { label: '道歉，帮忙挑出来', result: '{rider}借了双筷子，蹲在门口挑了两分钟。顾客看着看着笑了。', emotion: 'happy', effects: { delay: 2, rep: 0.005 } },
      { label: '联系商家退一部分钱', result: '商家答应退 ¥5。顾客说算了，下次注意。', emotion: 'neutral', effects: { rep: -0.005 } },
      { label: '老实交代：我核过单', result: '{rider}拿出拍了照的小票：备注栏被打印机截掉了一半。顾客愣住，转头给店家打电话去了。', emotion: 'surprised', requires: { trait: 'honest' }, effects: { rep: 0.01 } },
    ],
  },
  {
    id: 'e_baby_sleep', trigger: 'deliver', category: 'warm', title: '孩子睡了', speaker: 'rider', emotion: 'shy',
    when: { kinds: ['residence', 'qilou'] },
    text: '备注：「放门口，千万别敲门，孩子刚睡着。」{rider}放下袋子，手机拍照的「咔嚓」声在走廊里响得吓人。',
    options: [
      { label: '踮着脚走', result: '下楼的时候，{rider}连电梯键都按得特别轻。顾客回了一个合十的表情。', emotion: 'happy', effects: { rep: 0.015 } },
      { label: '关掉快门声再拍一张', result: '{rider}折腾了一分钟才找到静音设置。顾客：「谢谢你这么细心。」小费 ¥3。', emotion: 'happy', effects: { delay: 1, money: 3 } },
    ],
  },
  {
    id: 'e_wrong_address', trigger: 'deliver', category: 'trouble', title: '地址写错', speaker: 'customer', emotion: 'shy',
    text: '电话那头：「啊不好意思，我地址填的是公司，我人在家……能不能帮我送到另一个地方？就隔两条街。」',
    options: [
      { label: '帮忙改送', result: '多跑了一段。顾客发来 ¥5 小费：「辛苦辛苦！」', emotion: 'happy', effects: { delay: 5, money: 5 } },
      { label: '按规定只能原址', result: '顾客理解，自己过来拿了。路上还买了瓶水送给{rider}。', emotion: 'neutral', effects: { delay: 2 } },
    ],
  },
  {
    id: 'e_photo_wall', trigger: 'deliver', category: 'comedy', title: '求合影', speaker: 'customer', emotion: 'happy',
    when: { kinds: ['campus', 'office'] },
    text: '「你就是那个准点王站的骑手吗？我们部门在做『城市里最快的人』专题，能拍一张吗？」',
    options: [
      { label: '比个耶', result: '照片里{rider}的头盔歪着，笑得露出了牙。后来这张照片上了公众号。', emotion: 'happy', effects: { rep: 0.02, mood: 6, delay: 1 } },
      { label: '不好意思，还有单', result: '「理解理解！」顾客追到电梯口，塞了一瓶冰水。', emotion: 'neutral', effects: { stamina: 4 } },
    ],
  },
  {
    id: 'e_tip_cash', trigger: 'deliver', category: 'warm', title: '硬塞的零钱', speaker: 'customer', emotion: 'happy',
    when: { weather: ['storm', 'drizzle'] },
    text: '顾客看着{rider}湿透的裤腿，转身进屋，拿出一把皱巴巴的零钱：「下这么大雨，拿着买杯热的。」',
    options: [
      { label: '收下，谢谢', result: '¥6 零钱，{rider}一直揣在兜里，舍不得花。', emotion: 'happy', effects: { money: 6, mood: 8 } },
      { label: '谢了，心意领了', result: '顾客没坚持，给了个五星，又写了一长段好评。', emotion: 'shy', effects: { rep: 0.025, mood: 4 } },
    ],
  },
  {
    id: 'e_gate_guard', trigger: 'deliver', category: 'trouble', title: '保安盘问', speaker: 'customer', emotion: 'angry',
    when: { kinds: ['residence'] },
    text: '「哪栋的？找谁？电话多少？有没有业主授权？」新来的保安把门禁卡捂在胸口，像守着一座城。',
    options: [
      { label: '一项一项配合登记', result: '登记表写满了一页。保安点点头：「行，下次就认识你了。」', emotion: 'neutral', effects: { delay: 3 } },
      { label: '打电话让业主下楼', result: '业主下来了，保安还在念叨规定。三个人站在门口，有点好笑。', emotion: 'neutral', effects: { delay: 4, rep: 0.005 } },
    ],
  },
  {
    id: 'e_cat_follow', trigger: 'deliver', category: 'comedy', title: '跟进门的猫', speaker: 'customer', emotion: 'surprised',
    when: { kinds: ['qilou', 'village'] },
    text: '{rider}刚把餐递过去，一只橘猫就从脚边溜进了顾客家，跳上沙发，熟练地揣起了手。「……这不是我的猫。」',
    options: [
      { label: '一起把猫请出来', result: '两人追了猫五分钟。最后是一根猫条解决了问题。', emotion: 'happy', effects: { delay: 5, rep: 0.01 } },
      { label: '「它好像挺喜欢你家」', result: '顾客犹豫了一下：「……那我先养着？」第二天朋友圈多了一只猫。', emotion: 'happy', effects: { rep: 0.01 } },
    ],
  },
  {
    id: 'e_late_angry', trigger: 'deliver', category: 'choice', title: '有点晚了', speaker: 'customer', emotion: 'angry',
    text: '顾客接过袋子，看了一眼手机上的时间：「说好半小时，这都快四十分钟了。」{dish}的盖子上凝了一层水汽。',
    options: [
      { label: '诚恳道歉', result: '顾客语气软了点：「算了，你们也不容易。」没给差评。', emotion: 'neutral' },
      { label: '解释今天电梯坏了', result: '「电梯坏了关我什么事？」差评。{rider}下楼时很久没说话。', emotion: 'angry', effects: { rep: -0.02, mood: -5 } },
      { label: '送一张站里的优惠券', result: '顾客收了券：「行，下次还点你们。」', emotion: 'happy', effects: { money: -5, rep: 0.01 } },
    ],
  },

  // ======================= 途中 =======================
  {
    id: 'e_rain_slip', trigger: 'road', category: 'trouble', title: '路滑', speaker: 'rider', emotion: 'surprised',
    when: { weather: ['drizzle', 'storm'] },
    text: '雨越下越大，路面像抹了一层油。{rider}在路口刹了一下，车尾一甩，差点滑倒。',
    options: [
      { label: '下车推一段', result: '慢是慢了点，人和餐都稳稳的。', emotion: 'neutral', effects: { delay: 3, safety: 3 } },
      { label: '放慢继续骑', result: '{rider}咬着牙骑完了这段路，手心全是汗。', emotion: 'sad', effects: { delay: 1, stamina: -4 } },
      { label: '穿着雨鞋稳稳的', result: '雨鞋防滑，{rider}脚一撑就稳住了。装备钱没白花。', emotion: 'happy', requires: { gear: 'rain' } },
    ],
  },
  {
    id: 'e_police_helmet', trigger: 'road', category: 'choice', title: '查头盔', speaker: 'jiaojing', emotion: 'neutral',
    text: '路口的交警小陈抬手拦下了{rider}：「师傅，头盔带子扣上。」顺手指了指旁边的安全宣传牌。',
    options: [
      { label: '马上扣好，道谢', result: '「注意安全，单是送不完的。」小陈挥手放行。', emotion: 'happy', effects: { safety: 6, delay: 1 } },
      { label: '「就这一段路……」', result: '小陈耐心讲了三分钟交规。{rider}耽误的时间比扣带子长多了。', emotion: 'neutral', effects: { delay: 3, safety: 2 } },
    ],
  },
  {
    id: 'e_red_light', trigger: 'road', category: 'choice', title: '红灯 90 秒', speaker: 'rider', emotion: 'sad',
    text: '路口的红灯还有 90 秒。{dish}离超时只剩 4 分钟，旁边已经有人开始往前挪了。',
    options: [
      { label: '等绿灯', result: '90 秒很长，但{rider}等了。绿灯亮的时候，旁边的阿伯冲他点了点头。', emotion: 'neutral', effects: { delay: 1.5, safety: 4 } },
      { label: '跟着别人冲过去', result: '冲过去了，一辆面包车急刹，喇叭按得震天响。没省多少时间，心跳了一路。', emotion: 'surprised', effects: { safety: -12, mood: -4 } },
    ],
  },
  {
    id: 'e_cat_road', trigger: 'road', category: 'comedy', title: '猫跟了一路', speaker: 'rider', emotion: 'happy',
    text: '一只三花猫跳上了{rider}电动车的后座，蹲在保温箱上不肯走，一路昂着头，像是在巡视领地。',
    options: [
      { label: '就当带个乘客', result: '送到楼下，猫自己跳下来走了。顾客说这是附近有名的「蹭车猫」。', emotion: 'happy', effects: { mood: 6 } },
      { label: '停车请它下去', result: '猫看了{rider}一眼，慢悠悠地跳下去了，背影写满了不屑。', emotion: 'neutral', effects: { delay: 1 } },
    ],
  },
  {
    id: 'e_water_gift', trigger: 'road', category: 'warm', title: '一瓶水', speaker: 'rider', emotion: 'happy',
    when: { weather: ['heat', 'sunny'] },
    text: '等红灯的时候，旁边另一个平台的骑手递过来一瓶冰水：「兄弟，今天 38 度，悠着点。」',
    options: [
      { label: '接过，回他一根冰棍', result: '两个人在路口吃着冰棍等完了一个红灯，谁也没说话。', emotion: 'happy', effects: { stamina: 8, money: -2 } },
      { label: '谢了，一口喝完', result: '{rider}觉得整个人又活过来了。', emotion: 'happy', effects: { stamina: 6 } },
    ],
  },
  {
    id: 'e_road_work', trigger: 'road', category: 'trouble', title: '修路绕行', speaker: 'rider', emotion: 'sad',
    text: '前面的路围起了蓝色挡板：「施工中，请绕行」。导航还在固执地说：「前方直行 200 米。」',
    options: [
      { label: '听导航的，找缺口', result: '缺口没找到，倒是绕了一大圈。', emotion: 'sad', effects: { delay: 4 } },
      { label: '问路边修车的大爷', result: '大爷一指：「从菜市场后门穿过去。」省了一半路。', emotion: 'happy', effects: { delay: 1.5 } },
      { label: '老江湖知道近路', result: '{rider}嘴里哼着歌拐进一条小巷，一分钟都没耽误。', emotion: 'happy', requires: { trait: 'veteran' } },
    ],
  },
  {
    id: 'e_flat_tire', trigger: 'road', category: 'trouble', title: '爆胎', speaker: 'rider', emotion: 'sad',
    text: '「嘭」的一声，后轮瘪了。{rider}低头一看，一颗图钉正闪着光。最近的修车铺在两条街外。',
    options: [
      { label: '推去补胎', result: '补胎 ¥15，等了五分钟。修车师傅还送了一个打气筒。', emotion: 'neutral', effects: { money: -15, delay: 5, stamina: -4 } },
      { label: '找同事接力送餐', result: '你在群里一喊，最近的同事绕过来接走了餐。{rider}慢慢推车去补胎。', emotion: 'happy', effects: { money: -15, delay: 2, teamMood: 2 } },
    ],
  },
  {
    id: 'e_traffic_jam', trigger: 'road', category: 'trouble', title: '堵车', speaker: 'rider', emotion: 'sad',
    when: { districts: ['jinrong', 'cuihu'] },
    text: '下班高峰，整条江滨路堵成了停车场。电动车道上也挤满了电动车，大家一起看着红灯发呆。',
    options: [
      { label: '慢慢挪', result: '挪了五分钟，{rider}跟旁边的骑手聊完了各自老家的天气。', emotion: 'neutral', effects: { delay: 4 } },
      { label: '下车走人行道推过去', result: '推车走得比骑还快一点，就是有点累。', emotion: 'neutral', effects: { delay: 2, stamina: -5 } },
    ],
  },
  {
    id: 'e_storm_wall', trigger: 'road', category: 'trouble', title: '雨墙', speaker: 'rider', emotion: 'surprised',
    when: { weather: ['storm', 'typhoon'] },
    text: '雨大得像有人从天上往下倒水。雨刷？电动车没有雨刷。{rider}眯着眼，前面的路几乎看不清。',
    options: [
      { label: '找个屋檐躲两分钟', result: '雨小了一点再走。顾客发来消息：「不急，安全第一。」', emotion: 'shy', effects: { delay: 3, safety: 4 } },
      { label: '硬着头皮慢慢骑', result: '到了顾客楼下，{rider}的鞋里能养鱼了。', emotion: 'sad', effects: { mood: -6, stamina: -5 } },
    ],
  },
  {
    id: 'e_lost_kid', trigger: 'road', category: 'warm', title: '走丢的孩子', speaker: 'rider', emotion: 'surprised', once: true,
    text: '路边一个小男孩一边哭一边四处张望，手里攥着一个冰淇淋，已经化了一半。附近没有大人。',
    options: [
      { label: '停下帮忙找家长', result: '{rider}陪孩子等到警察来，家长赶到时连连道谢。这单晚了，顾客听说后给了五星。', emotion: 'happy', effects: { delay: 6, rep: 0.03, mood: 8 } },
      { label: '打 110，告诉旁边店主', result: '店主答应看着孩子等警察来。{rider}一步三回头地走了。', emotion: 'neutral', effects: { delay: 1, mood: 2 } },
    ],
  },
  {
    id: 'e_battery_low', trigger: 'road', category: 'trouble', title: '电量告急', speaker: 'rider', emotion: 'surprised',
    text: '仪表盘上的电量格开始一闪一闪。离顾客还有一公里，离换电柜也是一公里，方向正好相反。',
    options: [
      { label: '先送餐，再推回来', result: '餐准时送到了。回来的路{rider}推着车走了二十分钟。', emotion: 'sad', effects: { stamina: -10 } },
      { label: '先去换电', result: '换了电，餐晚了几分钟。', emotion: 'neutral', effects: { delay: 5 } },
    ],
  },

  // ======================= 商家 =======================
  {
    id: 'e_rush_kitchen', trigger: 'shop', category: 'trouble', title: '后厨爆单', speaker: 'merchant', emotion: 'angry',
    text: '{merchant}的出餐口贴满了小票，像一面白色的墙。老板头也不抬：「催什么催！都在做了！」',
    options: [
      { label: '安静等着', result: '老板瞥了{rider}一眼，把下一份先给了他：「你这孩子不吵，先给你。」', emotion: 'neutral', effects: { delay: -1, mood: 2 } },
      { label: '报备出餐慢', result: '{rider}在平台上点了「商家出餐慢」，时限延长了，不算超时。', emotion: 'neutral', effects: { rep: 0.005 } },
      { label: '帮忙打包', result: '{rider}洗了手帮着套袋子，老板忙完塞了一瓶饮料。', emotion: 'happy', effects: { stamina: -3, mood: 4, flag: 'shop_helped' } },
    ],
  },
  {
    id: 'e_forgot_chopsticks', trigger: 'shop', category: 'comedy', title: '没放筷子', speaker: 'merchant', emotion: 'surprised',
    text: '{rider}习惯性地翻了一下袋子：{dish}、汤、纸巾……没有筷子。老板一拍脑门：「哎呀！今天第三回了！」',
    options: [
      { label: '提醒，补上', result: '老板往袋子里塞了三双筷子：「多的给你吃宵夜用。」', emotion: 'happy', effects: { rep: 0.005 } },
      { label: '顺便帮他想个办法', result: '你们一起把筷子筒挪到了打包台正中间。之后这家店再没漏过。', emotion: 'happy', effects: { delay: 1, rep: 0.01 } },
    ],
  },
  {
    id: 'e_wrong_dish', trigger: 'shop', category: 'trouble', title: '做错了', speaker: 'merchant', emotion: 'shy',
    text: '{rider}核对小票：顾客点的是{dish}，打包袋里却是另一样。老板凑过来一看：「哎！拿错了拿错了，等我两分钟！」',
    options: [
      { label: '等重做', result: '重新做的这份分量格外足。', emotion: 'shy', effects: { delay: 3 } },
      { label: '在别的袋子里找找', result: '果然在旁边一单里找到了。两单都没送错，老板直呼救星。', emotion: 'happy', effects: { delay: 1, rep: 0.01 } },
    ],
  },
  {
    id: 'e_free_drink', trigger: 'shop', category: 'warm', title: '老板请喝', speaker: 'merchant', emotion: 'happy',
    text: '等餐的时候，{merchant}的老板递过来一杯东西：「新品，帮我尝尝，好喝下次跟顾客推荐推荐。」',
    options: [
      { label: '尝一口，认真点评', result: '「甜度再降一点就完美了！」老板掏出本子记了下来。', emotion: 'happy', effects: { stamina: 5, mood: 3 } },
      { label: '带回站里给大家', result: '老板又多给了几杯。晚上站里的人都在讨论这个新品。', emotion: 'happy', effects: { teamMood: 3 } },
    ],
  },
  {
    id: 'e_remember_you', trigger: 'shop', category: 'warm', title: '老板记得你', speaker: 'merchant', emotion: 'happy',
    when: { minDay: 4 },
    text: '{rider}还没开口，老板已经把袋子拎了出来：「你们站的，对吧？我看你那个头盔就认得。」',
    options: [
      { label: '下次给你带份糖水', result: '老板笑得眯起了眼。以后你们站的单，都在他那里插个队。', emotion: 'happy', effects: { money: -6, rep: 0.01, flag: 'shop_friend' } },
      { label: '聊两句再走', result: '聊了两句家常，老板说他女儿今年也考大学。', emotion: 'happy', effects: { delay: 1, mood: 4 } },
    ],
  },
  {
    id: 'e_slow_soup', trigger: 'shop', category: 'comedy', title: '汤要炖够', speaker: 'merchant', emotion: 'neutral',
    when: { districts: ['laojie'] },
    text: '「汤要炖够四个钟，少一分钟都不行。」老人家慢条斯理地搅着锅，「你急，汤不急。」',
    options: [
      { label: '那我等', result: '等了好一会儿。汤端出来，香得整条巷子都在回头。顾客给了小费。', emotion: 'happy', effects: { delay: 3, money: 3 } },
      { label: '报备出餐慢', result: '平台上点了报备。老人家看了一眼你的手机：「现在的后生，什么都靠这个。」', emotion: 'neutral' },
    ],
  },
  {
    id: 'e_photo_salad', trigger: 'shop', category: 'comedy', title: '先拍照', speaker: 'merchant', emotion: 'happy',
    when: { districts: ['jinrong'] },
    text: '沙拉做好了，老板却不让走：「等等，我拍张照发小红书。光，光不对……你往左站一点，挡着光了。」',
    options: [
      { label: '配合挪一下', result: '照片拍了七张。老板说下次给你们站骑手打九折。', emotion: 'happy', effects: { delay: 2, mood: 2 } },
      { label: '「顾客在等！」', result: '老板依依不舍地放下手机：「好吧好吧，这张也行。」', emotion: 'sad' },
    ],
  },
  {
    id: 'e_urge', trigger: 'shop', category: 'choice', title: '催不催？', speaker: 'merchant', emotion: 'neutral',
    text: '顾客的消息一条接一条：「到哪了？」「还要多久？」「我很饿。」{merchant}的灶台前，还有五份在排。',
    options: [
      { label: '礼貌地催一下', result: '老板加了把火。你的那份先出来了，后面排着的骑手看了你一眼。', emotion: 'angry', effects: { delay: -1.5, rep: 0.005 } },
      { label: '先回顾客消息', result: '「商家在做了，出餐马上给您送去～」顾客回了个「好」。', emotion: 'neutral', effects: { rep: 0.005 } },
    ],
  },
  {
    id: 'e_owner_kid', trigger: 'shop', category: 'warm', title: '写作业的孩子', speaker: 'merchant', emotion: 'shy',
    text: '{merchant}角落的小桌上，老板的孩子在写数学作业，咬着铅笔，一道题盯了五分钟。老板娘在忙，没空管。',
    options: [
      { label: '等餐时帮着看看', result: '{rider}讲了一遍，孩子「哦——」了一声。老板娘端出餐时多送了个卤蛋。', emotion: 'happy', effects: { mood: 6 } },
      { label: '不打扰，安静等', result: '孩子后来自己做出来了，高兴得在椅子上转了一圈。', emotion: 'neutral' },
    ],
  },

  // ======================= 早上 =======================
  {
    id: 'e_m_rain_bonus', trigger: 'morning', category: 'choice', title: '雨天补贴', speaker: 'rider', emotion: 'sad',
    when: { weather: ['drizzle', 'storm'] },
    text: '窗外在下雨。{rider}在擦头盔上的水：「站长，下雨天跑一单跟晴天两单一样累。别的站都有雨天补贴……」',
    options: [
      { label: '今天每人补 ¥15', result: '大家一阵欢呼。{rider}第一个冲进了雨里。', emotion: 'happy', effects: { money: -15, teamMood: 7 } },
      { label: '等赚到钱再说', result: '{rider}没再说什么，把雨衣的扣子一颗颗扣上。', emotion: 'sad', effects: { teamMood: -3 } },
    ],
  },
  {
    id: 'e_m_laozhou_tip', trigger: 'morning', category: 'warm', title: '老周的茶', speaker: 'laozhou', emotion: 'happy',
    text: '老周又来了，自己泡上茶：「教你个道理：顺路单比远单值钱。一个人手上三单顺路，比三个人各跑一单强。」',
    options: [
      { label: '受教了', result: '老周满意地喝了口茶：「还有，人比单子重要。」', emotion: 'happy', effects: { teamMood: 2 } },
      { label: '那你来跑两单？', result: '「我？我膝盖不行咯。」老周还是戴上了老花镜，帮你看了一上午派单。', emotion: 'happy', effects: { rep: 0.01 } },
    ],
  },
  {
    id: 'e_m_platform_rule', trigger: 'morning', category: 'choice', title: '平台新规', speaker: 'kefu', emotion: 'neutral', when: { minDay: 3 }, once: true,
    text: '「平台推出『准时宝』活动：本周准时率高于 95% 的站，口碑额外加分。请站长在早会上传达给骑手。」',
    options: [
      { label: '开早会，认真讲', result: '早会开了十分钟。大家把「别超时」三个字写在了白板上。', emotion: 'happy', effects: { rep: 0.02, teamMood: -1 } },
      { label: '群里转发一下就行', result: '消息被淹没在表情包里了。', emotion: 'neutral' },
    ],
  },
  {
    id: 'e_m_heat', trigger: 'morning', category: 'choice', title: '38 度', speaker: 'rider', emotion: 'sad',
    when: { weather: ['heat'] },
    text: '天气预报说今天 38 度。站里的旧冰箱嗡嗡响着，{rider}正往保温箱里塞冰袋：「给我自己塞的。」',
    options: [
      { label: '买一箱绿豆冰棍', result: '冰棍分完了，站里的人都在吸溜。', emotion: 'happy', effects: { money: -20, teamMood: 6 } },
      { label: '提醒大家多喝水', result: '你在墙上写了一行大字：「每送三单喝一次水。」', emotion: 'neutral', effects: { teamMood: 1 } },
    ],
  },
  {
    id: 'e_m_landlady', trigger: 'morning', category: 'comedy', title: '何姨巡视', speaker: 'fangdong', emotion: 'neutral',
    text: '房东何姨背着手在站里转了一圈：「电动车别停我门口的花坛，花都给压扁了。还有，谁的袜子晾在招牌上？」',
    options: [
      { label: '马上整改', result: '花坛扶起来了，袜子也收了。何姨满意地走了。', emotion: 'happy', effects: { teamMood: -1, flag: 'landlady_ok' } },
      { label: '送她一份糖水', result: '何姨捧着糖水：「下不为例啊。」袜子的事就这样过去了。', emotion: 'happy', effects: { money: -8 } },
    ],
  },
  {
    id: 'e_m_rider_late', trigger: 'morning', category: 'choice', title: '迟到', speaker: 'rider', emotion: 'shy',
    text: '{rider}迟到了二十分钟，冲进门的时候头发还在滴水：「对不起站长！楼下的电梯坏了，我从 18 楼跑下来的！」',
    options: [
      { label: '没事，先喘口气', result: '{rider}感激地点点头，那天一单都没超时。', emotion: 'happy', effects: { mood: 8 } },
      { label: '下不为例', result: '{rider}低着头去推车了。', emotion: 'sad', effects: { mood: -6, teamMood: 1 } },
    ],
  },
  {
    id: 'e_m_newspaper', trigger: 'morning', category: 'comedy', title: '上了报纸', speaker: 'laozhou', emotion: 'happy', when: { minDay: 6 }, once: true,
    text: '老周举着一份《临江晚报》冲进来：「看！第八版！『老街小站，二十分钟送到六楼』——这是不是你们？」',
    options: [
      { label: '剪下来贴墙上', result: '报纸贴在了派单屏旁边。那天的单子都多了一点。', emotion: 'happy', effects: { rep: 0.03, teamMood: 5 } },
      { label: '给每个人买一份', result: '大家都寄了一份回老家。', emotion: 'happy', effects: { money: -10, teamMood: 8 } },
    ],
  },
  {
    id: 'e_m_bike_check', trigger: 'morning', category: 'choice', title: '车检', speaker: 'rider', emotion: 'neutral',
    text: '{rider}蹲在电动车旁：「刹车片磨得差不多了，换一套 ¥25。不换也能骑，就是下雨天刹不太住。」',
    options: [
      { label: '换', result: '刹车灵了，{rider}在门口试了三次急停，很满意。', emotion: 'happy', effects: { money: -25, safety: 10 } },
      { label: '再撑几天', result: '「行吧。」{rider}拍了拍车座，「老伙计，坚持住。」', emotion: 'neutral', effects: { safety: -6 } },
    ],
  },

  // ======================= 收工 =======================
  {
    id: 'e_n_supper', trigger: 'night', category: 'warm', title: '宵夜', speaker: 'rider', emotion: 'happy',
    text: '收工了。{rider}提议：「站长，老街口的炒粉摊还开着，大家一起去？」几个人的肚子同时叫了一声。',
    options: [
      { label: '我请客', result: '六份炒粉，两瓶汽水。那天晚上大家笑得很大声。', emotion: 'happy', effects: { money: -40, teamMood: 8 } },
      { label: 'AA，走起', result: '大家凑钱吃了一顿，聊到很晚。', emotion: 'happy', effects: { teamMood: 4 } },
      { label: '太累了，回去睡', result: '大家各自散了。', emotion: 'neutral' },
    ],
  },
  {
    id: 'e_n_raise', trigger: 'night', category: 'choice', title: '想涨提成', speaker: 'rider', emotion: 'shy', when: { minDay: 4 },
    text: '{rider}犹豫了半天才开口：「站长，隔壁站每单给到 ¥5.5 了……我不是要走，就是问问。」',
    options: [
      { label: '每单涨 ¥0.5', result: '{rider}使劲点头。全站的提成都涨了，账上要紧一点了。', emotion: 'happy', effects: { teamMood: 4, rate: 0.5, flag: 'raise_asked' } },
      { label: '先发个 ¥30 红包', result: '「谢谢站长！」{rider}揣着红包回去了，可这事还没完。', emotion: 'shy', effects: { money: -30, mood: 10 } },
      { label: '说实话：现在给不起', result: '{rider}沉默了一会儿：「我懂。那等站里好起来。」', emotion: 'sad', effects: { mood: -5 } },
    ],
  },
  {
    id: 'e_n_bad_review', trigger: 'night', category: 'choice', title: '受了委屈', speaker: 'rider', emotion: 'sad',
    text: '{rider}一个人坐在门口，手机屏幕亮着。一条差评：「骑手态度差」。可那一单{rider}明明在雨里等了顾客十分钟。',
    options: [
      { label: '帮他申诉', result: '你把通话记录和照片都交了上去。第二天差评撤了。', emotion: 'happy', effects: { mood: 10, rep: 0.01 } },
      { label: '陪他坐一会儿', result: '你们在门口坐了很久，什么都没说。最后{rider}站起来：「明天还要早起。」', emotion: 'shy', effects: { mood: 6 } },
    ],
  },
  {
    id: 'e_n_birthday', trigger: 'night', category: 'warm', title: '生日', speaker: 'rider', emotion: 'surprised', once: true,
    text: '你在骑手信息里看到，今天是{rider}的生日。他自己好像忘了，正在给电动车充电。',
    options: [
      { label: '买个蛋糕，大家唱歌', result: '蜡烛点起来的时候，{rider}愣了好久，然后笑得像个孩子。', emotion: 'happy', effects: { money: -45, mood: 20, teamMood: 4 } },
      { label: '偷偷发个红包', result: '「生日快乐，明天放你半天假。」{rider}回了一个哭着笑的表情。', emotion: 'shy', effects: { money: -20, mood: 12 } },
    ],
  },
  {
    id: 'e_n_ranking', trigger: 'night', category: 'comedy', title: '单王榜', speaker: 'rider', emotion: 'happy', when: { minDay: 3 },
    text: '{rider}举着手机满站跑：「片区单王榜！我们站上榜了！第十七名！」——全片区一共二十个站。',
    options: [
      { label: '十七也是榜', result: '大家哈哈大笑。白板上多了一行字：「目标：第十六」。', emotion: 'happy', effects: { teamMood: 5 } },
      { label: '明天冲前十', result: '{rider}把袖子一撸：「冲！」——但也有人小声嘀咕：别太累了。', emotion: 'happy', effects: { teamMood: 2, rep: 0.01 } },
    ],
  },
  {
    id: 'e_n_homesick', trigger: 'night', category: 'warm', title: '想家', speaker: 'rider', emotion: 'sad',
    text: '{rider}在跟家里视频，声音压得很低：「嗯，吃了。嗯，不累。临江挺好的，下个月寄钱回去。」挂了电话，他揉了揉眼睛。',
    options: [
      { label: '递一碗糖水', result: '「桂姨店里打包的，还热着。」{rider}捧着碗，慢慢喝完了。', emotion: 'shy', effects: { money: -6, mood: 10 } },
      { label: '明天给他排轻松点', result: '你在派单本上记了一笔：明天少给他派远单。', emotion: 'neutral', effects: { mood: 5 } },
    ],
  },
  {
    id: 'e_n_laozhou_story', trigger: 'night', category: 'warm', title: '老周的故事', speaker: 'laozhou', emotion: 'neutral',
    text: '老周今天多喝了两杯：「我刚干这行的时候，骑的是自行车，送的是盒饭，一单五毛。那时候老街还没装路灯……」',
    options: [
      { label: '听他讲完', result: '他讲到半夜，讲到他怎么认识了老伴。走的时候，他拍了拍你的肩膀。', emotion: 'happy', effects: { teamMood: 4 } },
      { label: '送他回家', result: '你扶着老周穿过老街。他一路指着：这家以前是米铺，那家以前是照相馆。', emotion: 'happy', effects: { teamMood: 2, stamina: -3 } },
    ],
  },
  {
    id: 'e_n_charger', trigger: 'night', category: 'trouble', title: '充电插座', speaker: 'rider', emotion: 'angry',
    text: '站里只有四个充电插座，却有六辆车要充电。{rider}和另一个人为了最后一个插座争了起来。',
    options: [
      { label: '买个排插 ¥30', result: '问题解决了。两人互相给了个台阶，一起去吃了碗面。', emotion: 'happy', effects: { money: -30, teamMood: 3 } },
      { label: '排个充电值日表', result: '值日表贴在墙上，第二天就有人画了个小猪在上面。', emotion: 'neutral', effects: { teamMood: 1 } },
    ],
  },
];
