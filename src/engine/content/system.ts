import type { EventCard } from '../types';

/** 系统剧情卡：开场、交租、事故、有人要走、台风、结局前 */
export const SYSTEM: Record<string, EventCard> = {
  sys_intro: {
    id: 'sys_intro', trigger: 'morning', category: 'warm', title: '钥匙交给你', speaker: 'laozhou', emotion: 'happy',
    text: '老周把一串钥匙拍在桌上：「{player}，老街这个站以后归你管了。三周交三次房租，交得上就是你的。」他指了指墙上的屏幕：「订单来了先点一下，再点推荐的人。想自己挑，就先点骑手。」',
    options: [
      { label: '我会好好干', result: '老周点点头，给你倒了杯茶：「先跟小满一起跑，别急着招人。」', emotion: 'happy', effects: { teamMood: 3 } },
      { label: '房租多少来着？', result: '「第一周 700，第二周 1300，第三周 1900。」老周笑了，「怕了？怕就对了。」', emotion: 'neutral' },
    ],
  },
  sys_accident: {
    id: 'sys_accident', trigger: 'road', category: 'trouble', title: '路上摔了', speaker: 'rider', emotion: 'sad',
    text: '电话那头是{rider}，声音有点抖：「站长，我……拐弯的时候滑了一下。人没事，膝盖蹭破了，车把歪了。餐撒了一份。」诊所花了 ¥120，今天先别跑了。',
    options: [
      { label: '人没事就好，回去歇着', result: '{rider}松了口气：「明天我就回来。」', emotion: 'shy', effects: { mood: 6 } },
      { label: '买个好头盔吧', result: '「嗯……我以后慢一点。」你在本子上记下：给大家配头盔。', emotion: 'sad', effects: { safety: 10 } },
    ],
  },
  sys_rent: {
    id: 'sys_rent', trigger: 'night', category: 'warm', title: '收租', speaker: 'fangdong', emotion: 'happy',
    text: '何姨拎着一袋荔枝进门，看了看账本：「这周的房租收到了啊。年轻人做生意，难得准时。」',
    options: [
      { label: '何姨吃宵夜不？', result: '何姨摆摆手，还是把荔枝留下了：「下周涨一点哦，别怪我。」', emotion: 'happy', effects: { teamMood: 4 } },
      { label: '下周能便宜点吗', result: '「便宜？隔壁奶茶店抢着要这个铺面呢。」她笑着走了。', emotion: 'neutral' },
    ],
  },
  sys_rent_last: {
    id: 'sys_rent_last', trigger: 'night', category: 'warm', title: '最后一笔租', speaker: 'fangdong', emotion: 'happy',
    text: '第三笔房租交上了。何姨把收据折好塞进口袋，看着墙上一排头盔：「这个站，你算是撑起来了。」',
    options: [{ label: '谢谢何姨', result: '何姨走到门口又回头：「明年的租约，我等你来签。」', emotion: 'happy' }],
  },
  sys_broke: {
    id: 'sys_broke', trigger: 'night', category: 'trouble', title: '交不上', speaker: 'fangdong', emotion: 'sad',
    text: '何姨看着账本，没说话。账上的钱不够这周的房租。',
    options: [{ label: '对不起，何姨', result: '「做生意嘛，有起有落。」她把钥匙收了回去。', emotion: 'sad' }],
  },
  sys_offline: {
    id: 'sys_offline', trigger: 'night', category: 'trouble', title: '平台通知', speaker: 'kefu', emotion: 'sad',
    text: '「您好，您的配送站连续三天口碑低于 4.0，按规则暂停接单。」客服的声音还是那么温柔。',
    options: [{ label: '我明白了', result: '屏幕暗了下去。', emotion: 'sad' }],
  },
  sys_quit: {
    id: 'sys_quit', trigger: 'night', category: 'choice', title: '想走了', speaker: 'rider', emotion: 'sad',
    text: '收工后，{rider}把头盔放在桌上，半天才开口：「站长，我想……换个站跑了。最近太累，钱也不多。」',
    options: [
      { label: '包个 ¥80 红包，谈谈', result: '你们聊到很晚。{rider}最后把头盔又拿了回去：「那我再试试。」', emotion: 'shy', effects: { money: -80, mood: 32 }, requires: { money: 80 } },
      { label: '好，祝你顺利', result: '{rider}冲大家点点头，推着车走了。站里一下子空了一块。', emotion: 'sad', effects: { teamMood: -5 } },
    ],
  },
  sys_typhoon: {
    id: 'sys_typhoon', trigger: 'morning', category: 'choice', title: '台风预警', speaker: 'kefu', emotion: 'neutral',
    text: '「台风「白鹭」今天下午登陆，平台建议骑手注意安全，可自愿接单。」窗外的招牌已经在晃了。',
    options: [
      { label: '今天谁想歇就歇', result: '大家都松了口气。你说：单子少跑点，人要齐齐整整。', emotion: 'happy', effects: { teamMood: 8 } },
      { label: '每单补贴 ¥1', result: '你在群里发了通知。补贴从站里出，大家跑得更有劲了。', emotion: 'neutral', effects: { money: -30, teamMood: 4 } },
    ],
  },
};
