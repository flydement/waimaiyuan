import type { EventCard, EventOption } from '../types';

/** 常客小传：每人 3 段，送到门口时按天数解锁 */
const S = (id: string, stage: number, minDay: number, title: string, text: string, emotion: EventCard['emotion'], options: EventOption[]): EventCard => ({
  id: `s_${id}_${stage}`, trigger: 'deliver', category: stage === 3 ? 'warm' : 'choice', title, speaker: id, emotion, text, options, once: true, when: { minDay },
});

export const STORIES: Record<string, EventCard[]> = {
  r_coder: [
    S('r_coder', 1, 1, '凌晨的冰美式', '临江国际中心 27 楼，整层只有一个工位亮着。林一凡顶着黑眼圈接过冰美式：「谢谢……今晚上线，第四杯了。」', 'sad', [
      { label: '提醒他别喝太多', result: '他愣了一下，笑了：「我妈也这么说。」五星。', emotion: 'shy', effects: { affinity: 1, rep: 0.01 } },
      { label: '祝上线顺利', result: '「借你吉言！」他敲下回车键的声音在空楼层里回响。', emotion: 'happy', effects: { affinity: 1 } },
    ]),
    S('r_coder', 2, 6, '换成了热牛奶', '这回的订单不是冰美式，是一杯热牛奶。备注：「骑手大哥上次说得对，我在戒咖啡。」他今天居然八点就要下班了。', 'happy', [
      { label: '夸他一句', result: '「坚持三天了！」他举起牛奶，像举着一个奖杯。', emotion: 'happy', effects: { affinity: 2, rep: 0.01 } },
      { label: '问问项目上线了没', result: '「上了！还拿了个奖。」他说话的样子，比上次精神多了。', emotion: 'happy', effects: { affinity: 1, mood: 4 } },
    ]),
    S('r_coder', 3, 12, '一张小卡片', '袋子里多了一张卡片，是他留给骑手的：「谢谢你们半夜还在送。我写了个小程序，能把顺路单排得更好，送你们站试试？」', 'happy', [
      { label: '收下，谢谢', result: '他发来一个链接。站里的派单屏亮了一下，口碑也跟着亮了。', emotion: 'happy', effects: { affinity: 3, rep: 0.04 } },
      { label: '请他来站里吃宵夜', result: '那天晚上他来了，跟大家吃炒粉吃到十一点，说这是他来临江最开心的一晚。', emotion: 'happy', effects: { affinity: 3, teamMood: 6 } },
    ]),
  ],
  r_mom: [
    S('r_mom', 1, 2, '一手抱娃', '苏晴一手抱着哭闹的孩子，一手接过芋泥卷，下巴夹着手机还在开会：「对……方案我晚上发……宝宝不哭……」', 'sad', [
      { label: '帮她把袋子放进门', result: '她用口型说了声「谢谢」，孩子盯着{rider}的头盔，不哭了。', emotion: 'shy', effects: { affinity: 1, rep: 0.01 } },
      { label: '冲孩子做个鬼脸', result: '孩子「咯咯」笑出了声。苏晴松了一口气。', emotion: 'happy', effects: { affinity: 1, delay: 1 } },
    ]),
    S('r_mom', 2, 7, '会说话了', '这次开门的是孩子，扶着门框，奶声奶气地喊了一声：「头——盔！」苏晴在后面笑：「他第一个会说的词，是头盔。」', 'happy', [
      { label: '把头盔给他摸摸', result: '孩子摸着头盔，严肃得像在检查装备。', emotion: 'happy', effects: { affinity: 2, mood: 6 } },
      { label: '「下次教你说外卖」', result: '苏晴笑弯了腰：「别，他会天天喊着要。」', emotion: 'happy', effects: { affinity: 1, rep: 0.01 } },
    ]),
    S('r_mom', 3, 13, '复工', '苏晴穿着西装，孩子被外婆抱着。「我明天回公司上班了。这一年多，最常见的大人就是你们。」她递过来一盒切好的水果。', 'shy', [
      { label: '祝她工作顺利', result: '「以后我在写字楼点单，也要点你们站的！」', emotion: 'happy', effects: { affinity: 3, rep: 0.03 } },
      { label: '跟孩子说再见', result: '孩子挥着小手：「头盔！拜拜！」{rider}在电梯里笑了很久。', emotion: 'happy', effects: { affinity: 3, mood: 10 } },
    ]),
  ],
  r_granny: [
    S('r_granny', 1, 1, '六楼的粥', '长寿里 7 号，六楼，没电梯。梁婆婆开门时还系着围裙：「后生仔，辛苦你爬上来。我一个人，煮粥煮不好，干脆点。」', 'neutral', [
      { label: '「婆婆，下次我还来」', result: '婆婆笑了，把一颗糖塞进{rider}手里。', emotion: 'happy', effects: { affinity: 1 } },
      { label: '帮她把垃圾带下楼', result: '「哎呀，这怎么好意思……」婆婆一直送到楼梯口。', emotion: 'shy', effects: { affinity: 2, stamina: -3 } },
    ]),
    S('r_granny', 2, 6, '灯泡坏了', '楼道里黑漆漆的。婆婆说：「灯坏了一个礼拜，物业说要等。我眼睛不好，晚上不敢出门。」', 'sad', [
      { label: '买个灯泡换上', result: '{rider}站在凳子上拧好了灯泡。楼道一下子亮了，婆婆眼睛也亮了。', emotion: 'happy', effects: { affinity: 2, money: -8, delay: 4 } },
      { label: '帮她打电话催物业', result: '物业说明天来。婆婆说：「有人帮我说一声，就好多了。」', emotion: 'shy', effects: { affinity: 1, delay: 2 } },
    ]),
    S('r_granny', 3, 12, '一锅粥', '这次婆婆没点粥。订单是一份烧鹅，备注：「骑手不用上楼，我下来。」她站在楼下，手里提着一个保温桶：「我煮的粥，给你们站的。」', 'happy', [
      { label: '双手接过', result: '那天站里每个人都喝到了婆婆的瑶柱粥。比哪家店的都香。', emotion: 'happy', effects: { affinity: 3, teamMood: 8 } },
      { label: '扶婆婆回去', result: '婆婆说：「我腿脚好多了，你们爬楼爬得我都不好意思了。」', emotion: 'happy', effects: { affinity: 3, rep: 0.02 } },
    ]),
  ],
  r_guard: [
    S('r_guard', 1, 2, '嘴硬的老张', '保安老张拦在门口：「登记！」登记完，他偷偷往{rider}兜里塞了一包纸巾：「下雨了还这么跑，傻不傻。」', 'angry', [
      { label: '「谢谢张叔」', result: '「谁是你叔！快去快去。」老张转过身，嘴角翘了一下。', emotion: 'shy', effects: { affinity: 1 } },
      { label: '回他一瓶水', result: '老张推了两下，还是收了：「就这一次啊。」', emotion: 'shy', effects: { affinity: 2, money: -2 } },
    ]),
    S('r_guard', 2, 7, '老张的猪脚饭', '老张自己也点了外卖。他坐在岗亭里吃猪脚饭，一边吃一边说：「我儿子也送外卖，在北方。冬天冷，零下十几度。」', 'sad', [
      { label: '陪他聊两句', result: '老张聊了他儿子小时候的事。说完，他摆摆手：「走吧，别耽误你送单。」', emotion: 'shy', effects: { affinity: 2, delay: 2 } },
      { label: '「他一定很能干」', result: '「能干个屁，跟他爹一样犟。」老张笑着，眼睛有点红。', emotion: 'happy', effects: { affinity: 1 } },
    ]),
    S('r_guard', 3, 13, '通行证', '老张递过来一张塑封的卡片：「物业新规，熟悉的骑手发通行证，不用每次登记。我第一个就报了你们站。」', 'happy', [
      { label: '「张叔够意思」', result: '「少来！」老张把帽子压低，「以后进门别忘了戴头盔。」', emotion: 'shy', effects: { affinity: 3, rep: 0.03 } },
      { label: '给他儿子带句话', result: '老张愣了一下，拿出手机：「你说，我录下来发给他。」', emotion: 'happy', effects: { affinity: 3, teamMood: 5 } },
    ]),
  ],
  r_front: [
    S('r_front', 1, 3, '前台的沙拉', '江滨金融大厦一楼，前台小周在电话、访客登记和快递之间连轴转。她的鸡胸沙拉在台面上放了二十分钟，一口没动。', 'sad', [
      { label: '提醒她先吃两口', result: '「哦对……」她看了一眼沙拉，又接起了电话，但冲你比了个谢谢。', emotion: 'shy', effects: { affinity: 1 } },
      { label: '帮她把快递码整齐', result: '小周惊讶地抬头：「你也太好了吧。」以后她都让你们站的骑手直接上楼。', emotion: 'happy', effects: { affinity: 2, delay: 2 } },
    ]),
    S('r_front', 2, 8, '考证', '小周的台面下压着一本《人力资源管理》，书页画得密密麻麻。「下个月考试，」她小声说，「考过了就不坐前台了。」', 'shy', [
      { label: '「一定能过」', result: '她握了握拳头：「借你吉言！」', emotion: 'happy', effects: { affinity: 2 } },
      { label: '送她一杯奶茶', result: '「熬夜神器！」她把奶茶放在书旁边，又翻了一页。', emotion: 'happy', effects: { affinity: 2, money: -12 } },
    ]),
    S('r_front', 3, 14, '新工牌', '前台换了个新面孔。小周从电梯里走出来，胸前挂着新工牌：人力资源部。「我考过了！以后楼里招骑手专用通道，我来管。」', 'happy', [
      { label: '恭喜她', result: '「第一件事，就是给你们开了个快速通道。」写字楼的电梯，从此不用排那么久了。', emotion: 'happy', effects: { affinity: 3, rep: 0.04 } },
      { label: '请她喝庆功奶茶', result: '她笑着说：「应该我请你们！」最后奶茶请了全站。', emotion: 'happy', effects: { affinity: 3, teamMood: 6 } },
    ]),
  ],
  r_huang: [
    S('r_huang', 1, 4, '离不开店', '新村小卖部的黄叔守着店，一步也离不开：「整条巷子就我这一家，我一走，谁家孩子要买作业本就没地方了。」所以他点外卖。', 'neutral', [
      { label: '问他新村的门牌', result: '黄叔掏出一张手画的地图：「拿去，比导航准。」', emotion: 'happy', effects: { affinity: 2 } },
      { label: '顺手买瓶水', result: '「不收你钱！」黄叔把水塞过来，「你们送单的，在我这喝水免费。」', emotion: 'happy', effects: { affinity: 1, stamina: 5 } },
    ]),
    S('r_huang', 2, 9, '老花镜', '黄叔眯着眼看手机：「这个外卖软件，字太小了，我老是点错。上次点了十份炒粉，退都退不了。」', 'sad', [
      { label: '帮他把字调大', result: '黄叔看着放大的字，像发现了新大陆：「早知道就好了！」', emotion: 'happy', effects: { affinity: 2, delay: 2 } },
      { label: '「十份炒粉后来呢？」', result: '「分给巷子里的人吃了呗。」黄叔哈哈大笑，「那天整条巷子都在夸我。」', emotion: 'happy', effects: { affinity: 1, mood: 5 } },
    ]),
    S('r_huang', 3, 15, '代收点', '小卖部门口挂了个新牌子：「骑手歇脚点 · 外卖代收」。黄叔说：「巷子太绕，以后找不到门牌的，放我这，我帮你喊人。」', 'happy', [
      { label: '谢谢黄叔', result: '新村的单从此好送了一大截。黄叔说，就当给巷子做点事。', emotion: 'happy', effects: { affinity: 3, rep: 0.03 } },
      { label: '给他送面锦旗', result: '锦旗挂在了香烟柜上方：「新村活地图」。黄叔逢人就指给人看。', emotion: 'happy', effects: { affinity: 3, money: -30, teamMood: 6 } },
    ]),
  ],
  r_worker: [
    S('r_worker', 1, 2, '同一份猪脚饭', '老韩每天点同一份猪脚饭，加一个卤蛋。他蹲在握手楼下吃，安全帽放在膝盖上：「便宜，顶饱，吃了三年。」', 'neutral', [
      { label: '「下次让老板多给点汁」', result: '老韩笑了：「你懂行。」', emotion: 'happy', effects: { affinity: 1 } },
      { label: '蹲下陪他歇一分钟', result: '两个人蹲在楼下，看着巷子里的晾衣绳。谁也没说话，但挺舒服。', emotion: 'happy', effects: { affinity: 2, stamina: 3 } },
    ]),
    S('r_worker', 2, 8, '工地上', '老韩今天点了两份。「工友中暑了，」他把一份递给旁边的年轻人，「吃点热的。」那个年轻人脸色还有点白。', 'sad', [
      { label: '送他们两瓶冰水', result: '年轻人接过水，憋了半天说：「谢谢哥。」', emotion: 'shy', effects: { affinity: 2, money: -4 } },
      { label: '提醒他们找阴凉处', result: '老韩点点头：「下午不开工了，老板也怕。」', emotion: 'neutral', effects: { affinity: 1 } },
    ]),
    S('r_worker', 3, 14, '换了一份', '这次的订单不是猪脚饭，是一份清蒸鱼。老韩笑着说：「楼盖完了。我们盖的那栋，就在江对面，亮灯的那栋。今天吃点好的。」', 'happy', [
      { label: '一起看看那栋楼', result: '你们站在巷口，远远看着江对面一栋楼的灯一层一层亮起来。', emotion: 'happy', effects: { affinity: 3, mood: 12 } },
      { label: '「下栋楼也点我们」', result: '老韩大笑：「下栋楼在新区，你们站开过去吧！」', emotion: 'happy', effects: { affinity: 3, rep: 0.02 } },
    ]),
  ],
  r_tenant: [
    S('r_tenant', 1, 2, '又写错了', '小米的地址又写错了，这次写成了「西二巷 11 号之二」，而西二巷根本没有之二。她穿着睡衣跑下楼：「对不起对不起！我刚搬来！」', 'shy', [
      { label: '帮她改好默认地址', result: '{rider}帮她在软件里存好地址：「西二巷 11 号，三楼，蓝门」。', emotion: 'happy', effects: { affinity: 2, delay: 2 } },
      { label: '「没事，我找得到」', result: '小米感激地点头，然后发现自己拖鞋穿反了。', emotion: 'shy', effects: { affinity: 1 } },
    ]),
    S('r_tenant', 2, 7, '面试', '小米这次没穿睡衣，穿着一身新买的衬衫，手里拿着简历：「今天下午面试！吃完麻辣烫我就出发……会不会有味道？」', 'surprised', [
      { label: '「带颗薄荷糖」', result: '{rider}从兜里掏出一颗糖。小米握着糖，像握着护身符。', emotion: 'happy', effects: { affinity: 2 } },
      { label: '「先面试，回来再吃」', result: '小米把麻辣烫放进冰箱：「对！奖励留到后面！」', emotion: 'happy', effects: { affinity: 1, mood: 3 } },
    ]),
    S('r_tenant', 3, 13, '新地址', '订单地址第一次写对了——但不是西二巷，是金融街一栋写字楼。备注：「我入职啦！以后在这里点单，这次地址绝对没写错！」', 'happy', [
      { label: '恭喜她', result: '小米在大堂里冲{rider}挥手，工牌在胸前晃来晃去。', emotion: 'happy', effects: { affinity: 3, rep: 0.03 } },
      { label: '检查一下地址', result: '{rider}认真看了看：「……真的写对了。」两个人笑出了声。', emotion: 'happy', effects: { affinity: 3, mood: 8 } },
    ]),
  ],
  r_student: [
    S('r_student', 1, 6, '图书馆门口', '陈可可从图书馆跑出来接奶茶，手上还拿着荧光笔：「考研倒计时 89 天……我只有喝奶茶的时候不焦虑。」', 'sad', [
      { label: '「少糖，多睡觉」', result: '她认真记在了奶茶杯上：「少糖，多睡觉」。', emotion: 'shy', effects: { affinity: 1 } },
      { label: '「加油！」', result: '她握着奶茶，跑回去的时候脚步轻了一点。', emotion: 'happy', effects: { affinity: 1, rep: 0.01 } },
    ]),
    S('r_student', 2, 10, '下雨天', '下雨了，陈可可站在图书馆门口，伞被同学借走了。她的奶茶到了，人却走不了——宿舍在校园另一头。', 'sad', [
      { label: '把雨衣借给她', result: '{rider}把备用雨衣给了她：「明天放宿管阿姨那就行。」', emotion: 'shy', effects: { affinity: 2, mood: -2 } },
      { label: '帮她问问有没有同学顺路', result: '她在群里一问，真有人来接。她回头冲{rider}比了个心。', emotion: 'happy', effects: { affinity: 1, delay: 2 } },
    ]),
    S('r_student', 3, 16, '考完了', '订单备注：「考完了！！这杯是请骑手的！」袋子里两杯四季春，一杯写着她的名字，一杯写着「辛苦啦」。', 'happy', [
      { label: '和她一起干杯', result: '两人在图书馆门口碰了一下杯子。她说不管结果怎样，这三个月没白过。', emotion: 'happy', effects: { affinity: 3, mood: 12 } },
      { label: '带回站里', result: '那杯「辛苦啦」放在站里的派单屏旁边，一直没人舍得喝。', emotion: 'happy', effects: { affinity: 3, teamMood: 5 } },
    ]),
  ],
  r_teacher: [
    S('r_teacher', 1, 3, '何老师的字', '何老师开门时还戴着袖套，桌上铺着宣纸。他看了一眼{rider}的工牌：「你这个名字起得好，谁起的？」', 'happy', [
      { label: '「我爷爷起的」', result: '何老师点头：「有学问的人。」他顺手写了这个名字，送给了{rider}。', emotion: 'happy', effects: { affinity: 2, mood: 6, delay: 2 } },
      { label: '「老师您写的什么？」', result: '「春联，给街坊写的，提前练练。」他写的字，像他说话一样慢慢的。', emotion: 'happy', effects: { affinity: 1 } },
    ]),
    S('r_teacher', 2, 9, '老学生', '何老师说：「以前我教过的学生，有个也在送外卖。他上学时作文写得最好。你们站有没有一个……」他说了个名字，你们站没有这个人。', 'sad', [
      { label: '帮他在骑手群里问问', result: '群里有人认识！说那人在新区跑单，过得挺好。何老师听了很久没说话。', emotion: 'shy', effects: { affinity: 2, delay: 2 } },
      { label: '「他一定还记得您」', result: '何老师笑了笑：「作文写得好的孩子，都记性好。」', emotion: 'shy', effects: { affinity: 1 } },
    ]),
    S('r_teacher', 3, 15, '一副对联', '何老师递过来一卷红纸：「给你们站写的。」展开一看，上联「风里雨里一碗热饭」，下联「楼上楼下万家灯火」，横批「准时」。', 'happy', [
      { label: '贴在站门口', result: '对联贴上那天，好几个路过的人停下来拍照。', emotion: 'happy', effects: { affinity: 3, rep: 0.04 } },
      { label: '请他来站里喝茶', result: '何老师和老周一见如故，一下午聊了半辈子。', emotion: 'happy', effects: { affinity: 3, teamMood: 6 } },
    ]),
  ],
  r_kid: [
    S('r_kid', 1, 3, '自己点外卖', '豆豆踮着脚开门，个子刚到门把手：「爸爸妈妈上夜班，我自己点的！我会用手机！」他身后的电视里放着动画片。', 'happy', [
      { label: '提醒他锁好门', result: '「知道！」豆豆把门锁转了两圈，隔着门喊：「谢谢叔叔！」', emotion: 'happy', effects: { affinity: 2 } },
      { label: '打电话给他家长', result: '豆豆妈妈在电话里连声说谢谢：「我这就让奶奶过去看看。」', emotion: 'shy', effects: { affinity: 1, delay: 2, rep: 0.01 } },
    ]),
    S('r_kid', 2, 8, '一张画', '豆豆把一张画贴在门上，等着{rider}来。画上是一个戴黄头盔的人，骑着一辆比房子还大的电动车，后面写着：「最快的叔叔」。', 'happy', [
      { label: '收下这张画', result: '画被{rider}小心地折好，放进了保温箱的夹层。', emotion: 'happy', effects: { affinity: 2, mood: 10 } },
      { label: '在画上签个名', result: '豆豆捧着签了名的画，高兴得在门口跳了三下。', emotion: 'happy', effects: { affinity: 2 } },
    ]),
    S('r_kid', 3, 14, '妈妈来了', '这次开门的是豆豆妈妈，穿着工厂的制服，眼睛有点红：「我调到白班了。豆豆总说外卖叔叔提醒他锁门……谢谢你们。」豆豆从她身后探出头。', 'shy', [
      { label: '「豆豆很懂事」', result: '豆豆妈妈摸着孩子的头，给了你们站一个长长的好评。', emotion: 'happy', effects: { affinity: 3, rep: 0.04 } },
      { label: '跟豆豆击个掌', result: '「啪！」豆豆说：「以后我也要当最快的叔叔！」妈妈笑着说：「先把作业写了。」', emotion: 'happy', effects: { affinity: 3, mood: 12 } },
    ]),
  ],
  r_singer: [
    S('r_singer', 1, 6, '夜市的歌', '阿杰在夜市尽头的小台子上唱歌，面前的吉他盒里零零散散几张钞票。他一边接炸串一边说：「唱完这首就吃，你听听？」', 'happy', [
      { label: '听完再走', result: '一首老歌，唱得很认真。{rider}在吉他盒里放了 ¥2。', emotion: 'happy', effects: { affinity: 2, money: -2, delay: 3 } },
      { label: '「下次一定听」', result: '阿杰笑着冲你挥了挥琴拨。', emotion: 'neutral', effects: { affinity: 1 } },
    ]),
    S('r_singer', 2, 10, '断了根弦', '阿杰的吉他断了一根弦，他坐在台子边上发呆：「一根弦 ¥15，今天一共才挣了 ¥20。」炸串在旁边慢慢凉了。', 'sad', [
      { label: '先吃饭，饭要趁热', result: '阿杰吃了两口，又笑了：「五根弦也能唱。」他真用五根弦唱完了一晚上。', emotion: 'happy', effects: { affinity: 2 } },
      { label: '帮他买根弦', result: '「这……」阿杰接过琴弦，半天说了句：「下次给你们站写首歌。」', emotion: 'shy', effects: { affinity: 3, money: -15 } },
    ]),
    S('r_singer', 3, 17, '一首歌', '夜市里围了一圈人。阿杰看见{rider}来了，冲台下说：「这首歌，写给每天给我送饭的人。」歌名叫《还热着》。', 'happy', [
      { label: '站在人群里听完', result: '唱到「风里雨里你敲门」的时候，好几个骑手停下了车。', emotion: 'happy', effects: { affinity: 3, teamMood: 8 } },
      { label: '录下来发到站里群', result: '那段视频被转了上万次。好多人在评论里问：这是哪个站？', emotion: 'happy', effects: { affinity: 3, rep: 0.05 } },
    ]),
  ],
};
