// 8-bit 小音效：WebAudio 方波，无素材文件
let ctx: AudioContext | null = null;
let muted = false;
try { muted = localStorage.getItem('waimaiyuan.mute') === '1'; } catch { /* 无痕模式读不到就算了 */ }

export function isMuted() { return muted; }
export function setMuted(m: boolean) {
  muted = m;
  try { localStorage.setItem('waimaiyuan.mute', m ? '1' : '0'); } catch { /* 存不下就算了 */ }
}

function tone(freq: number, at: number, dur: number, type: OscillatorType = 'square', vol = 0.06) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, ctx.currentTime + at);
  g.gain.setValueAtTime(vol, ctx.currentTime + at);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + dur);
  o.connect(g).connect(ctx.destination);
  o.start(ctx.currentTime + at);
  o.stop(ctx.currentTime + at + dur + 0.02);
}

export type Sfx = 'order' | 'coin' | 'late' | 'pop' | 'click' | 'day';
export function sfx(kind: Sfx) {
  if (muted) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
  } catch { return; }
  switch (kind) {
    case 'order': tone(988, 0, 0.08); tone(1319, 0.08, 0.12); break;
    case 'coin': tone(1047, 0, 0.06, 'square', 0.045); tone(1568, 0.06, 0.14, 'square', 0.045); break;
    case 'late': tone(220, 0, 0.12, 'sawtooth', 0.04); tone(175, 0.12, 0.18, 'sawtooth', 0.04); break;
    case 'pop': tone(660, 0, 0.05, 'triangle', 0.08); tone(880, 0.05, 0.09, 'triangle', 0.08); break;
    case 'click': tone(1200, 0, 0.03, 'square', 0.03); break;
    case 'day': [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.14, 'square', 0.05)); break;
  }
}
