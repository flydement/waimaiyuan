import { useState } from 'react';
import type { GameState } from '../engine/types';
import { RENT, SEASON_DAYS, WEATHER, WEEKDAYS } from '../engine/data';
import { ENDING, portraitOf } from '../engine/game';
import { Portrait } from '../render/Portrait';
import { PhotoPortrait } from '../render/PhotoPortrait';

const TIPS = [
  '点订单，再点推荐骑手就能派出。想自己挑人，先点骑手再点订单。',
  '同一家店、同一个方向的单，派给同一个人，顺路又省电。',
  '订单卡上的时间条变红，说明快没人接了，平台会转走。',
  '翠湖苑里面是步道，电动车进不去，只能推着走。',
  '金融街午高峰电梯要排队，晚上反而好送。',
  '大学城白天单少，晚上下课一窝蜂。',
  '新村的门牌难找，熟门熟路的人送得快。',
  '心情低的骑手可能会走。提成、休息角和热饭都能帮上忙。',
  '头盔能让事故少一半。安全分不加钱，但出事要花钱。',
  '电量低于两成，骑手会自己去换电柜。',
  '人手不够时打开自动派单。空格暂停，1 / 2 / 3 切换速度。',
];

export function Title({ hasSave, onNew, onContinue }: { hasSave: boolean; onNew: (name: string, look: 'a' | 'b') => void; onContinue: () => void }) {
  const [name, setName] = useState('阿远');
  const [look, setLook] = useState<'a' | 'b'>('a');
  return (
    <div className="title-card hand">
      <div className="kicker">临江市 · 老街配送站</div>
      <h1><span>外卖员</span></h1>
      <div className="sub">临江市的七日慢行。半写实的街巷里，把一单热饭完整送到门口。</div>
      <div className="looks">
        {(['a', 'b'] as const).map((k) => (
          <button key={k} className={`look ${look === k ? 'sel' : ''}`} onClick={() => setLook(k)} aria-pressed={look === k} aria-label={k === 'a' ? '短发形象' : '马尾形象'}>
            <PhotoPortrait id={k === 'a' ? 'player_a' : 'player_b'} name={k === 'a' ? '短发骑手' : '马尾骑手'} size={118} />
            <span>{k === 'a' ? '短发' : '马尾'}</span>
          </button>
        ))}
      </div>
      <label className="name-field">站长叫 <input value={name} maxLength={6} onChange={(e) => setName(e.target.value)} aria-label="站长名字" /></label>
      <div className="row">
        <button className="px-btn big" onClick={() => onNew(name, look)}>接手配送站</button>
        {hasSave && <button className="px-btn big ghost" onClick={onContinue}>继续上次</button>}
      </div>
      <div className="credit">不赶倒计时。看街景、进店里、穿过小区，把热饭交到对方手里。</div>
    </div>
  );
}

export function Morning({ s, onStart }: { s: GameState; onStart: () => void }) {
  const w = WEATHER[s.weather];
  const wk = Math.ceil(s.day / 7);
  const left = wk * 7 - s.day;
  return (
    <div className="veil">
      <div className="sheet hand">
        <div className="date">第 {s.day} / {SEASON_DAYS} 天 · {WEEKDAYS[(s.day - 1) % 7]} · 早上 9:40</div>
        <h2>{s.day === 1 ? '第一天上班' : left === 0 ? '今天要交房租' : '新的一天'}</h2>
        <div className="weather"><span className="ic" aria-hidden>{w.icon}</span><div><b>{w.name}</b><div className="weather-desc">{w.desc}</div></div></div>
        <div className="cols">
          <div className="stat"><div className="k">站里的钱</div><div className="v">¥{Math.round(s.money)}</div></div>
          <div className="stat"><div className="k">口碑</div><div className="v">★ {s.rep.toFixed(2)}</div></div>
          <div className="stat"><div className="k">{left === 0 ? '今晚交房租' : `${left} 天后交房租`}</div><div className={`v ${s.money < RENT[wk] ? 'neg' : ''}`}>¥{RENT[wk]}</div></div>
          <div className="stat"><div className="k">每单提成</div><div className="v">¥{s.pieceRate}</div></div>
        </div>
        <div className="team-strip">
          {s.riders.map((r) => (
            <div className="p" key={r.id}>
              <div className="face"><Portrait spec={portraitOf(s, r.lookId)} emotion={r.injured ? 'sad' : r.mood > 70 ? 'happy' : r.mood < 30 ? 'sad' : 'neutral'} size={64} seed={r.name.length} lite /></div>
              {r.name}<div className="duty">{r.injured ? '养伤' : r.resting ? '休息' : r.traits.includes('student') ? '晚班' : '出勤'}</div>
            </div>
          ))}
        </div>
        <p className="note">今日提示 · {TIPS[(s.day * 3 + s.seed) % TIPS.length]}</p>
        <div className="actions"><button className="px-btn big" autoFocus onClick={onStart}>开工 · 午高峰 10:30</button></div>
      </div>
    </div>
  );
}

export function Break({ s, onStart }: { s: GameState; onStart: () => void }) {
  const st = s.stats;
  return (
    <div className="veil">
      <div className="sheet hand alt">
        <div className="date">第 {s.day} 天 · 下午 14:00</div>
        <h2>午高峰结束</h2>
        <p className="note">大家回到站里，扒拉了两口饭。{st.late > 3 ? '超时的单有点多，晚上派单要再顺一点。' : st.expired > 2 ? '有几单没人接，被平台转走了。人手可能不太够。' : '中午送得挺顺。'}</p>
        <div className="cols">
          <div className="stat"><div className="k">送达</div><div className="v">{st.done}</div></div>
          <div className="stat"><div className="k">超时</div><div className={`v ${st.late ? 'neg' : ''}`}>{st.late}</div></div>
          <div className="stat"><div className="k">没人接</div><div className={`v ${st.expired ? 'neg' : ''}`}>{st.expired}</div></div>
          <div className="stat"><div className="k">配送费 + 小费</div><div className="v pos">¥{Math.round(st.income + st.tips)}</div></div>
        </div>
        <div className="actions"><button className="px-btn big" autoFocus onClick={onStart}>开工 · 晚高峰 16:30</button></div>
      </div>
    </div>
  );
}

export function Ending({ s, onAgain }: { s: GameState; onAgain: () => void }) {
  const e = ENDING[s.ending ?? 'home'];
  const me = s.riders.find((r) => r.isPlayer);
  return (
    <div className="veil">
      <div className="sheet hand ending">
        <div className="date">结局 · 第 {s.day} 天</div>
        {me && <div className="ending-face"><Portrait spec={portraitOf(s, me.lookId)} emotion={['offline', 'broke'].includes(e.id) ? 'sad' : 'happy'} size={150} /></div>}
        <h2>{e.title}</h2>
        <p className="txt">{e.text}</p>
        <div className="cols">
          <div className="stat"><div className="k">一共送了</div><div className="v">{s.totalDone} 单</div></div>
          <div className="stat"><div className="k">最后的钱</div><div className="v">¥{Math.round(s.money)}</div></div>
          <div className="stat"><div className="k">口碑</div><div className="v">★ {s.rep.toFixed(2)}</div></div>
          <div className="stat"><div className="k">队伍</div><div className="v">{s.riders.length} 人</div></div>
          <div className="stat"><div className="k">片区</div><div className="v">{s.districts.length} / 5</div></div>
          <div className="stat"><div className="k">事故</div><div className="v">{s.accidents}</div></div>
        </div>
        <div className="actions center"><button className="px-btn big" onClick={onAgain}>再接手一次</button></div>
      </div>
    </div>
  );
}
