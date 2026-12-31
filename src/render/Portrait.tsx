// 手绘立绘：SVG 拼部件 + 抖动滤镜，做出铅笔线 + 水彩的感觉。
import { memo, useId, type JSX } from 'react';
import type { Emotion, PortraitSpec } from '../engine/types';
import { shade } from './pixel';

const INK = '#2B2420';

interface Props { spec: PortraitSpec; emotion?: Emotion; size?: number; seed?: number; className?: string; title?: string; lite?: boolean }

function PortraitImpl({ spec, emotion = 'neutral', size = 120, seed = 3, className, title, lite }: Props) {
  const uid = useId().replace(/:/g, '');
  const fSketch = `sk${uid}`, fWash = `wa${uid}`, fPaper = `pa${uid}`, clip = `cl${uid}`;
  const kid = spec.age === 'kid';
  const old = spec.age === 'old';
  const cx = 60;
  const cy = kid ? 66 : 60;
  const [rx, ry] = spec.face === 'round' ? [26, 26] : spec.face === 'long' ? [22, 30] : spec.face === 'square' ? [25, 27] : [24, 28];
  const RX = kid ? rx + 2 : rx, RY = kid ? ry - 1 : ry;
  const skinSh = shade(spec.skin, -0.14);
  const hair = spec.hairColor;
  const hairSh = shade(hair, -0.3);
  const top = cy - RY;
  const hat = spec.hat;

  const facePath = spec.face === 'square'
    ? `M${cx - RX} ${cy - RY + 10} Q${cx - RX} ${top} ${cx - RX + 10} ${top} L${cx + RX - 10} ${top} Q${cx + RX} ${top} ${cx + RX} ${cy - RY + 10} L${cx + RX} ${cy + 6} Q${cx + RX - 2} ${cy + RY} ${cx} ${cy + RY + 1} Q${cx - RX + 2} ${cy + RY} ${cx - RX} ${cy + 6} Z`
    : `M${cx - RX} ${cy} C${cx - RX} ${cy - RY * 1.32} ${cx + RX} ${cy - RY * 1.32} ${cx + RX} ${cy} C${cx + RX} ${cy + RY * 0.78} ${cx + RX * 0.42} ${cy + RY * 1.04} ${cx} ${cy + RY * 1.04} C${cx - RX * 0.42} ${cy + RY * 1.04} ${cx - RX} ${cy + RY * 0.78} ${cx - RX} ${cy} Z`;

  const eyeY = cy + 2;
  const eyeDX = RX * 0.42;
  const browY = eyeY - 9;

  return (
    <svg viewBox="0 0 120 140" width={size} height={size * 140 / 120} className={className} role="img" aria-label={title}>
      <defs>
        <filter id={fSketch} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed={seed} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id={fWash} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="3" seed={seed + 7} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G" result="d" />
          <feGaussianBlur in="d" stdDeviation="0.5" />
        </filter>
        <filter id={fPaper}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed={seed} result="g" />
          <feColorMatrix in="g" type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.28  0 0 0 0 0.2  0 0 0 0.22 0" result="gc" />
          <feComposite in="gc" in2="SourceGraphic" operator="in" result="t" />
          <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="t" /></feMerge>
        </filter>
        <clipPath id={clip}><rect x="0" y="0" width="120" height="140" rx="6" /></clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        {/* 水彩底 */}
        <g filter={lite ? undefined : `url(#${fWash})`} opacity="0.95">
          <ellipse cx="60" cy="74" rx="52" ry="58" fill={spec.bg} />
          <ellipse cx="38" cy="44" rx="20" ry="16" fill={shade(spec.bg, -0.06)} opacity="0.7" />
          <ellipse cx="88" cy="104" rx="22" ry="18" fill={shade(spec.bg, -0.08)} opacity="0.6" />
        </g>

        {/* 后发 */}
        <g filter={lite ? undefined : `url(#${fWash})`}>{backHair(spec.hair, hat, cx, cy, RX, RY, hair)}</g>

        {/* 身体 */}
        <g filter={lite ? undefined : `url(#${fSketch})`}>
          {body(spec, cx, cy, RY, kid)}
          <rect x={cx - 8} y={cy + RY - 4} width="16" height="16" fill={skinSh} stroke={INK} strokeWidth="2" />
          {/* 耳朵 */}
          <ellipse cx={cx - RX - 1} cy={eyeY + 3} rx="4.5" ry="6.5" fill={spec.skin} stroke={INK} strokeWidth="2" />
          <ellipse cx={cx + RX + 1} cy={eyeY + 3} rx="4.5" ry="6.5" fill={spec.skin} stroke={INK} strokeWidth="2" />
          {/* 脸 */}
          <path d={facePath} fill={spec.skin} stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />
          <path d={`M${cx + RX * 0.55} ${cy - RY * 0.2} Q${cx + RX * 0.95} ${cy + RY * 0.3} ${cx + RX * 0.4} ${cy + RY * 0.92}`} fill="none" stroke={skinSh} strokeWidth="5" opacity="0.45" strokeLinecap="round" />
        </g>
        {/* 腮红 */}
        <g opacity={emotion === 'shy' ? 0.7 : emotion === 'happy' ? 0.45 : 0.3}>
          <ellipse cx={cx - eyeDX - 3} cy={eyeY + 9} rx="5.5" ry="3" fill="#E8818A" />
          <ellipse cx={cx + eyeDX + 3} cy={eyeY + 9} rx="5.5" ry="3" fill="#E8818A" />
          {emotion === 'shy' && <g stroke="#C9575F" strokeWidth="1" strokeLinecap="round">{[-1, 0, 1].map((k) => <line key={k} x1={cx - eyeDX - 6 + k * 3} y1={eyeY + 11} x2={cx - eyeDX - 4 + k * 3} y2={eyeY + 7} />)}</g>}
        </g>

        {/* 五官 */}
        <g filter={lite ? undefined : `url(#${fSketch})`} stroke={INK} strokeLinecap="round" strokeLinejoin="round" fill="none">
          {eyes(spec, emotion, cx, eyeY, eyeDX)}
          {brows(emotion, cx, browY, eyeDX, shade(hair === '#E4E0D8' ? '#9A9590' : hair, -0.2), old)}
          <path d={`M${cx + 1} ${eyeY + 4} q-3 5 0 6`} strokeWidth="1.6" />
          {mouth(emotion, cx, cy + RY * 0.55)}
          {extras(spec, cx, cy, RX, RY, eyeY, eyeDX)}
          {spec.glasses && glasses(cx, eyeY, eyeDX)}
        </g>

        {/* 前发 / 帽子 */}
        <g filter={lite ? undefined : `url(#${fSketch})`}>
          {!hat || hat === 'band' ? frontHair(spec.hair, cx, cy, RX, RY, hair, hairSh) : null}
          {hat && hatShape(hat, spec.hatColor ?? '#F2B63D', cx, top, RX, RY, hair, hairSh, spec.hair)}
        </g>

        {/* 铅笔排线（阴影） */}
        <g stroke={INK} strokeWidth="0.8" opacity="0.22" strokeLinecap="round">
          {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={86 + i * 4} y1={112} x2={96 + i * 4} y2={100} />)}
          {[0, 1, 2].map((i) => <line key={`h${i}`} x1={cx + RX - 6 + i * 3} y1={cy + RY * 0.5} x2={cx + RX - 1 + i * 3} y2={cy + RY * 0.2} />)}
        </g>
        {!lite && <rect x="0" y="0" width="120" height="140" fill="#F3EAD7" opacity="0.001" filter={`url(#${fPaper})`} />}
      </g>
    </svg>
  );
}

export const Portrait = memo(PortraitImpl);

// ---------------- 部件 ----------------
function body(spec: PortraitSpec, cx: number, cy: number, RY: number, kid: boolean) {
  const y0 = cy + RY + 6;
  const sw = kid ? 34 : 42;
  const col = spec.outfitColor;
  const dark = shade(col, -0.25);
  const shoulder = `M${cx - sw - 14} 142 C${cx - sw - 10} ${y0 + 14} ${cx - sw + 4} ${y0 + 2} ${cx - 12} ${y0} L${cx + 12} ${y0} C${cx + sw - 4} ${y0 + 2} ${cx + sw + 10} ${y0 + 14} ${cx + sw + 14} 142 Z`;
  const parts: JSX.Element[] = [<path key="b" d={shoulder} fill={col} stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />];
  const S = (k: string, d: string, fill = 'none', w = 2) => parts.push(<path key={k} d={d} fill={fill} stroke={INK} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />);
  switch (spec.outfit) {
    case 'rider':
      S('collar', `M${cx - 14} ${y0} L${cx - 6} ${y0 + 12} L${cx} ${y0 + 4} L${cx + 6} ${y0 + 12} L${cx + 14} ${y0}`, dark);
      parts.push(<rect key="stripe" x={cx - sw + 2} y={y0 + 22} width={sw * 2 - 4} height="5" fill="#E8E6E0" stroke={INK} strokeWidth="1.5" />);
      parts.push(<circle key="logo" cx={cx + 18} cy={y0 + 14} r="4" fill="#FFF4D6" stroke={INK} strokeWidth="1.4" />);
      S('zip', `M${cx} ${y0 + 6} L${cx} 142`, 'none', 1.5);
      break;
    case 'shirt':
      S('collar', `M${cx - 13} ${y0} L${cx - 4} ${y0 + 10} L${cx} ${y0 + 3} L${cx + 4} ${y0 + 10} L${cx + 13} ${y0}`, '#FBF7EE');
      [16, 24, 32].forEach((d, i) => parts.push(<circle key={`btn${i}`} cx={cx} cy={y0 + d} r="1.4" fill={INK} />));
      break;
    case 'apron':
      S('under', `M${cx - 14} ${y0} Q${cx} ${y0 + 10} ${cx + 14} ${y0}`, '#F6F0E2');
      S('apron', `M${cx - 20} ${y0 + 12} L${cx + 20} ${y0 + 12} L${cx + 24} 142 L${cx - 24} 142 Z`, shade(col, 0.15));
      S('strap1', `M${cx - 20} ${y0 + 12} L${cx - 14} ${y0}`, 'none', 1.6);
      S('strap2', `M${cx + 20} ${y0 + 12} L${cx + 14} ${y0}`, 'none', 1.6);
      S('pocket', `M${cx - 9} ${y0 + 22} h18 v8 h-18 Z`, shade(col, 0.3), 1.4);
      break;
    case 'uniform':
      S('collar', `M${cx - 13} ${y0} L${cx - 5} ${y0 + 11} L${cx} ${y0 + 4} L${cx + 5} ${y0 + 11} L${cx + 13} ${y0}`, dark);
      S('ep1', `M${cx - sw + 6} ${y0 + 6} l14 -3 l1 5 l-14 3 Z`, '#E9D58A', 1.4);
      S('ep2', `M${cx + sw - 6} ${y0 + 6} l-14 -3 l-1 5 l14 3 Z`, '#E9D58A', 1.4);
      parts.push(<path key="badge" d={`M${cx - 20} ${y0 + 16} l5 -3 l5 3 l-1 6 l-4 2 l-4 -2 Z`} fill="#E9D58A" stroke={INK} strokeWidth="1.3" />);
      break;
    case 'hoodie':
      S('hood', `M${cx - 22} ${y0 + 2} Q${cx} ${y0 + 16} ${cx + 22} ${y0 + 2}`, dark);
      S('s1', `M${cx - 6} ${y0 + 10} l-1 14`, 'none', 1.4);
      S('s2', `M${cx + 6} ${y0 + 10} l1 14`, 'none', 1.4);
      S('pocket', `M${cx - 16} 132 q16 -8 32 0`, 'none', 1.6);
      break;
    case 'suit':
      S('shirt', `M${cx - 12} ${y0} L${cx} ${y0 + 26} L${cx + 12} ${y0} Z`, '#F8F4EC');
      S('tie', `M${cx - 3} ${y0 + 4} L${cx + 3} ${y0 + 4} L${cx + 4} ${y0 + 20} L${cx} ${y0 + 25} L${cx - 4} ${y0 + 20} Z`, '#B8432F', 1.4);
      S('lap1', `M${cx - 12} ${y0} L${cx - 4} ${y0 + 30}`, 'none', 1.8);
      S('lap2', `M${cx + 12} ${y0} L${cx + 4} ${y0 + 30}`, 'none', 1.8);
      break;
    case 'tee':
      S('neck', `M${cx - 13} ${y0} Q${cx} ${y0 + 10} ${cx + 13} ${y0}`, shade(col, -0.1));
      break;
    case 'cardigan':
      S('under', `M${cx - 12} ${y0} L${cx} ${y0 + 20} L${cx + 12} ${y0} Z`, '#F3EBDD');
      S('edge1', `M${cx - 12} ${y0} L${cx - 2} 142`, 'none', 1.8);
      S('edge2', `M${cx + 12} ${y0} L${cx + 2} 142`, 'none', 1.8);
      [26, 34].forEach((d, i) => parts.push(<circle key={`b${i}`} cx={cx - 4} cy={y0 + d} r="1.6" fill="#FFF4D6" stroke={INK} strokeWidth="1" />));
      break;
    case 'pajama':
      S('collar', `M${cx - 14} ${y0} L${cx - 3} ${y0 + 12} L${cx + 3} ${y0 + 12} L${cx + 14} ${y0}`, shade(col, 0.25));
      for (let i = 0; i < 6; i++) parts.push(<circle key={`d${i}`} cx={cx - 30 + i * 12} cy={y0 + 24 + (i % 2) * 8} r="2" fill="#FFF8EE" opacity="0.85" />);
      break;
  }
  return parts;
}

function backHair(h: PortraitSpec['hair'], hat: PortraitSpec['hat'], cx: number, cy: number, RX: number, RY: number, c: string) {
  const s = { fill: c, stroke: INK, strokeWidth: 2.1, strokeLinejoin: 'round' as const };
  if (h === 'long') return <path {...s} d={`M${cx - RX - 4} ${cy - 6} C${cx - RX - 8} ${cy + 30} ${cx - RX - 6} ${cy + 52} ${cx - RX + 6} ${cy + 58} L${cx + RX - 6} ${cy + 58} C${cx + RX + 6} ${cy + 52} ${cx + RX + 8} ${cy + 30} ${cx + RX + 4} ${cy - 6} Z`} />;
  if (h === 'bob') return <path {...s} d={`M${cx - RX - 5} ${cy - 8} C${cx - RX - 7} ${cy + 14} ${cx - RX - 3} ${cy + 24} ${cx - RX + 6} ${cy + 26} L${cx + RX - 6} ${cy + 26} C${cx + RX + 3} ${cy + 24} ${cx + RX + 7} ${cy + 14} ${cx + RX + 5} ${cy - 8} Z`} />;
  if (h === 'ponytail' && hat !== 'chef') return <path {...s} d={`M${cx + RX - 6} ${cy - RY + 6} C${cx + RX + 22} ${cy - RY + 2} ${cx + RX + 18} ${cy + 26} ${cx + RX + 8} ${cy + 36} C${cx + RX + 6} ${cy + 20} ${cx + RX + 2} ${cy} ${cx + RX - 6} ${cy - RY + 14} Z`} />;
  if (h === 'twin') return <g>
    <path {...s} d={`M${cx - RX - 2} ${cy - 6} C${cx - RX - 18} ${cy + 2} ${cx - RX - 16} ${cy + 26} ${cx - RX - 8} ${cy + 34} C${cx - RX - 6} ${cy + 18} ${cx - RX} ${cy + 8} ${cx - RX + 2} ${cy + 2} Z`} />
    <path {...s} d={`M${cx + RX + 2} ${cy - 6} C${cx + RX + 18} ${cy + 2} ${cx + RX + 16} ${cy + 26} ${cx + RX + 8} ${cy + 34} C${cx + RX + 6} ${cy + 18} ${cx + RX} ${cy + 8} ${cx + RX - 2} ${cy + 2} Z`} />
  </g>;
  if (h === 'bun' && !hat) return <circle {...s} cx={cx + 4} cy={cy - RY - 8} r="11" />;
  return null;
}

function frontHair(h: PortraitSpec['hair'], cx: number, cy: number, RX: number, RY: number, c: string, dark: string) {
  const top = cy - RY;
  const s = { fill: c, stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round' as const };
  const shine = <path d={`M${cx - RX * 0.5} ${top + 6} q8 -4 16 -2`} stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="2.5" fill="none" strokeLinecap="round" />;
  const cap = (fringe: string) => <g><path {...s} d={`M${cx - RX - 3} ${cy + 2} C${cx - RX - 6} ${top - 14} ${cx + RX + 6} ${top - 14} ${cx + RX + 3} ${cy + 2} ${fringe} Z`} />{shine}</g>;
  switch (h) {
    case 'short':
      return cap(`L${cx + RX - 2} ${top + 10} L${cx + RX * 0.5} ${top + 6} L${cx + RX * 0.2} ${top + 12} L${cx - RX * 0.15} ${top + 6} L${cx - RX * 0.5} ${top + 11} L${cx - RX + 2} ${top + 8}`);
    case 'buzz':
      return <g><path {...s} fill={c} fillOpacity="0.85" d={`M${cx - RX} ${cy - 4} C${cx - RX - 2} ${top - 10} ${cx + RX + 2} ${top - 10} ${cx + RX} ${cy - 4} C${cx + RX - 4} ${top + 6} ${cx - RX + 4} ${top + 6} ${cx - RX} ${cy - 4} Z`} />
        {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={cx - RX * 0.7 + (i % 6) * RX * 0.28} cy={top + 1 + Math.floor(i / 6) * 4} r="0.8" fill={dark} />)}</g>;
    case 'bob':
      return cap(`L${cx + RX + 2} ${cy - 2} L${cx + RX - 4} ${top + 14} L${cx - RX + 4} ${top + 14} L${cx - RX - 2} ${cy - 2}`);
    case 'long':
    case 'ponytail':
    case 'twin':
      return cap(`L${cx + RX} ${cy - 6} C${cx + RX * 0.4} ${top + 4} ${cx - RX * 0.2} ${top + 14} ${cx - RX + 1} ${top + 18}`);
    case 'bun':
      return cap(`L${cx + RX} ${cy - 8} C${cx + RX * 0.3} ${top + 4} ${cx - RX * 0.3} ${top + 4} ${cx - RX} ${cy - 8}`);
    case 'bald':
      return <g>
        <path d={`M${cx - RX - 1} ${cy - 2} q-1 -10 4 -14`} stroke={INK} strokeWidth="2" fill={c} />
        <path d={`M${cx + RX + 1} ${cy - 2} q1 -10 -4 -14`} stroke={INK} strokeWidth="2" fill={c} />
        <ellipse cx={cx - 8} cy={top + 8} rx="7" ry="3" fill="#FFFFFF" opacity="0.4" />
      </g>;
    case 'curly': {
      let d = `M${cx - RX - 4} ${cy}`;
      const n = 9;
      for (let i = 0; i <= n; i++) {
        const a = Math.PI + (Math.PI * i) / n;
        const x = cx + Math.cos(a) * (RX + 6), y = cy - 4 + Math.sin(a) * (RY + 8);
        d += ` Q${x + Math.cos(a) * 6} ${y + Math.sin(a) * 6} ${x} ${y}`;
      }
      d += ` L${cx + RX - 2} ${top + 12} Q${cx} ${top + 4} ${cx - RX + 2} ${top + 12} Z`;
      return <g><path {...s} d={d} />{shine}</g>;
    }
    case 'side':
      return cap(`L${cx + RX + 1} ${cy - 4} C${cx + RX * 0.6} ${top + 6} ${cx - RX * 0.2} ${top + 2} ${cx - RX * 0.4} ${top + 12} C${cx - RX * 0.6} ${top + 6} ${cx - RX} ${top + 10} ${cx - RX - 1} ${cy - 4}`);
  }
}

function hatShape(h: NonNullable<PortraitSpec['hat']>, c: string, cx: number, top: number, RX: number, RY: number, hair: string, hairSh: string, hs: PortraitSpec["hair"]) {
  void RY;
  const s = { stroke: INK, strokeWidth: 2.3, strokeLinejoin: 'round' as const };
  const fringe = hs !== 'bald' && hs !== 'buzz' ? <path d={`M${cx - RX + 2} ${top + 16} q${RX * 0.5} -6 ${RX} 2 q${RX * 0.5} -6 ${RX - 2} -2`} fill={hair} stroke={INK} strokeWidth="1.8" /> : null;
  switch (h) {
    case 'helmet':
      return <g>
        {fringe}
        <path {...s} fill={c} d={`M${cx - RX - 7} ${top + 18} C${cx - RX - 8} ${top - 18} ${cx + RX + 8} ${top - 18} ${cx + RX + 7} ${top + 18} Z`} />
        <path d={`M${cx - RX * 0.7} ${top - 2} q${RX * 0.5} -8 ${RX * 1.1} -6`} stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path {...s} fill={shade(c, -0.25)} d={`M${cx - RX - 8} ${top + 16} L${cx + RX + 8} ${top + 16} L${cx + RX + 6} ${top + 21} L${cx - RX - 6} ${top + 21} Z`} />
        <path d={`M${cx} ${top - 9} L${cx} ${top + 15}`} stroke={shade(c, -0.3)} strokeWidth="2" />
        <path d={`M${cx - RX - 4} ${top + 21} q2 22 10 28`} stroke={INK} strokeWidth="1.6" fill="none" />
      </g>;
    case 'chef':
      return <g>
        {fringe}
        <path {...s} fill="#FBF8F2" d={`M${cx - RX + 2} ${top + 12} L${cx - RX + 4} ${top - 4} C${cx - RX - 10} ${top - 12} ${cx - RX + 2} ${top - 32} ${cx - 6} ${top - 24} C${cx - 2} ${top - 38} ${cx + 16} ${top - 34} ${cx + 12} ${top - 22} C${cx + RX + 8} ${top - 28} ${cx + RX + 10} ${top - 8} ${cx + RX - 4} ${top - 4} L${cx + RX - 2} ${top + 12} Z`} />
        <path d={`M${cx - RX + 3} ${top + 4} L${cx + RX - 3} ${top + 4}`} stroke={INK} strokeWidth="1.4" />
      </g>;
    case 'cap':
    case 'guard':
      return <g>
        {fringe}
        <path {...s} fill={c} d={`M${cx - RX - 2} ${top + 12} C${cx - RX - 2} ${top - 12} ${cx + RX + 2} ${top - 12} ${cx + RX + 2} ${top + 12} Z`} />
        <path {...s} fill={shade(c, -0.3)} d={`M${cx - RX - 4} ${top + 12} Q${cx} ${top + 20} ${cx + RX + 6} ${top + 12} L${cx + RX + 2} ${top + 9} L${cx - RX - 2} ${top + 9} Z`} />
        {h === 'guard' && <path d={`M${cx - 4} ${top - 2} l4 -4 l4 4 l-4 5 Z`} fill="#E9D58A" stroke={INK} strokeWidth="1.3" />}
        {h === 'cap' && <path d={`M${cx - RX} ${top + 5} L${cx + RX} ${top + 5}`} stroke={INK} strokeWidth="1.2" />}
      </g>;
    case 'band':
      return <path {...s} fill={c} d={`M${cx - RX - 1} ${top + 12} Q${cx} ${top + 4} ${cx + RX + 1} ${top + 12} L${cx + RX + 1} ${top + 18} Q${cx} ${top + 10} ${cx - RX - 1} ${top + 18} Z`} />;
    case 'straw':
      return <g>
        <ellipse {...s} cx={cx} cy={top + 6} rx={RX + 16} ry="7" fill="#E6C77A" />
        <path {...s} fill="#E6C77A" d={`M${cx - RX + 2} ${top + 6} C${cx - RX + 2} ${top - 16} ${cx + RX - 2} ${top - 16} ${cx + RX - 2} ${top + 6} Z`} />
        <path d={`M${cx - RX + 2} ${top + 1} L${cx + RX - 2} ${top + 1}`} stroke="#B8432F" strokeWidth="3" />
      </g>;
  }
  void hairSh;
}

function eyes(spec: PortraitSpec, e: Emotion, cx: number, y: number, dx: number) {
  const L = cx - dx, R = cx + dx;
  if (e === 'happy') return <g strokeWidth="2.2">{[L, R].map((x) => <path key={x} d={`M${x - 4} ${y + 1} q4 -6 8 0`} />)}</g>;
  if (e === 'shy') return <g strokeWidth="2">{[L, R].map((x) => <path key={x} d={`M${x - 4} ${y} q4 4 8 0`} />)}</g>;
  if (e === 'surprised') return <g>{[L, R].map((x) => <g key={x}><circle cx={x} cy={y} r="4.4" fill="#FFFFFF" strokeWidth="1.8" /><circle cx={x} cy={y} r="1.8" fill={INK} stroke="none" /></g>)}</g>;
  const style = spec.eyes;
  if (style === 'line') return <g strokeWidth="2.2">{[L, R].map((x) => <path key={x} d={`M${x - 4} ${y} q4 ${e === 'sad' ? 2 : -2} 8 0`} />)}{e === 'angry' && [L, R].map((x) => <circle key={`d${x}`} cx={x} cy={y + 1} r="1" fill={INK} />)}</g>;
  if (style === 'sleepy') return <g>{[L, R].map((x) => <g key={x}><path d={`M${x - 4.5} ${y - 1} L${x + 4.5} ${y - 1}`} strokeWidth="2.2" /><path d={`M${x - 3} ${y - 1} q3 4 6 0`} fill={INK} strokeWidth="1" /></g>)}</g>;
  const r = style === 'round' ? 3.6 : 2.6;
  return <g>{[L, R].map((x) => <g key={x}>
    <circle cx={x} cy={y} r={r} fill={INK} stroke="none" />
    <circle cx={x + 1} cy={y - 1} r={r * 0.35} fill="#FFFFFF" stroke="none" />
    {e === 'sad' && <path d={`M${x - 3} ${y + 5} q1 3 0 4`} stroke="#6FA3C8" strokeWidth="1.6" />}
  </g>)}</g>;
}

function brows(e: Emotion, cx: number, y: number, dx: number, c: string, old: boolean) {
  const L = cx - dx, R = cx + dx;
  const w = old ? 3.2 : 2.6;
  const g = (d1: string, d2: string) => <g stroke={c} strokeWidth={w}><path d={d1} /><path d={d2} /></g>;
  switch (e) {
    case 'angry': return g(`M${L - 5} ${y - 1} L${L + 4} ${y + 3}`, `M${R + 5} ${y - 1} L${R - 4} ${y + 3}`);
    case 'sad': return g(`M${L - 5} ${y + 2} L${L + 4} ${y - 2}`, `M${R + 5} ${y + 2} L${R - 4} ${y - 2}`);
    case 'surprised': return g(`M${L - 5} ${y - 3} q5 -4 9 0`, `M${R - 4} ${y - 3} q5 -4 9 0`);
    case 'shy': return g(`M${L - 4} ${y + 1} q4 -2 8 0`, `M${R - 4} ${y + 1} q4 -2 8 0`);
    default: return g(`M${L - 5} ${y} q5 -3 9 0`, `M${R - 4} ${y} q5 -3 9 0`);
  }
}

function mouth(e: Emotion, cx: number, y: number) {
  switch (e) {
    case 'happy': return <g><path d={`M${cx - 8} ${y - 2} Q${cx} ${y + 10} ${cx + 8} ${y - 2} Z`} fill="#9C3B3B" strokeWidth="2" /><path d={`M${cx - 4} ${y + 3} q4 3 8 0`} fill="#E27A7A" stroke="none" /></g>;
    case 'sad': return <path d={`M${cx - 6} ${y + 3} Q${cx} ${y - 3} ${cx + 6} ${y + 3}`} strokeWidth="2.2" />;
    case 'surprised': return <ellipse cx={cx} cy={y + 1} rx="3.6" ry="4.6" fill="#9C3B3B" strokeWidth="2" />;
    case 'angry': return <path d={`M${cx - 7} ${y + 2} L${cx - 3} ${y} L${cx} ${y + 2} L${cx + 3} ${y} L${cx + 7} ${y + 2}`} strokeWidth="2.2" />;
    case 'shy': return <path d={`M${cx - 5} ${y + 1} q2.5 -2 5 0 q2.5 2 5 0`} strokeWidth="2" />;
    default: return <path d={`M${cx - 6} ${y} Q${cx} ${y + 4} ${cx + 6} ${y}`} strokeWidth="2.2" />;
  }
}

function glasses(cx: number, y: number, dx: number) {
  return <g strokeWidth="1.8" fill="#FFFFFF" fillOpacity="0.15">
    <circle cx={cx - dx} cy={y} r="7" /><circle cx={cx + dx} cy={y} r="7" />
    <path d={`M${cx - dx + 7} ${y - 1} q${dx - 7} -3 ${(dx - 7) * 2} 0`} fill="none" />
  </g>;
}

function extras(spec: PortraitSpec, cx: number, cy: number, RX: number, RY: number, eyeY: number, dx: number) {
  void RY;
  const out: JSX.Element[] = [];
  for (const x of spec.extras ?? []) {
    switch (x) {
      case 'beard': out.push(<path key="beard" d={`M${cx - RX * 0.75} ${cy + RY * 0.35} Q${cx - RX * 0.5} ${cy + RY * 1.25} ${cx} ${cy + RY * 1.2} Q${cx + RX * 0.5} ${cy + RY * 1.25} ${cx + RX * 0.75} ${cy + RY * 0.35} Q${cx} ${cy + RY * 0.75} ${cx - RX * 0.75} ${cy + RY * 0.35} Z`} fill={spec.hairColor} fillOpacity="0.85" strokeWidth="1.8" />); break;
      case 'stubble': for (let i = 0; i < 14; i++) out.push(<circle key={`st${i}`} cx={cx - 12 + (i % 7) * 4} cy={cy + RY * 0.7 + Math.floor(i / 7) * 4} r="0.7" fill={INK} stroke="none" opacity="0.55" />); break;
      case 'wrinkles':
        out.push(<path key="w1" d={`M${cx - dx - 9} ${eyeY - 1} l-3 -2 M${cx - dx - 9} ${eyeY + 2} l-3 1 M${cx + dx + 9} ${eyeY - 1} l3 -2 M${cx + dx + 9} ${eyeY + 2} l3 1`} strokeWidth="1.2" opacity="0.7" />);
        out.push(<path key="w2" d={`M${cx - 8} ${cy - RY + 10} q8 -2 16 0`} strokeWidth="1.1" opacity="0.5" />);
        out.push(<path key="w3" d={`M${cx - 10} ${cy + RY * 0.45} q-2 4 0 7 M${cx + 10} ${cy + RY * 0.45} q2 4 0 7`} strokeWidth="1.2" opacity="0.55" />);
        break;
      case 'mole': out.push(<circle key="mole" cx={cx + dx + 4} cy={eyeY + 12} r="1.3" fill={INK} stroke="none" />); break;
      case 'freckles': for (let i = 0; i < 6; i++) out.push(<circle key={`f${i}`} cx={(i < 3 ? cx - dx - 4 : cx + dx - 2) + (i % 3) * 3} cy={eyeY + 7 + (i % 2) * 2} r="0.9" fill="#A8664A" stroke="none" />); break;
      case 'earring': out.push(<circle key="ear" cx={cx - RX - 1} cy={eyeY + 11} r="2.2" fill="#F2C94C" strokeWidth="1.2" />); break;
      case 'bandage': out.push(<g key="band" transform={`rotate(-20 ${cx + dx + 4} ${eyeY + 9})`}><rect x={cx + dx - 2} y={eyeY + 7} width="12" height="5" rx="2" fill="#F2D3B0" strokeWidth="1.2" /><path d={`M${cx + dx + 3} ${eyeY + 8} v3 M${cx + dx + 5} ${eyeY + 8} v3`} strokeWidth="0.8" /></g>); break;
      case 'sweat': out.push(<path key="sw" d={`M${cx + RX - 4} ${cy - RY * 0.5} q-3 5 0 7 q3 -2 0 -7`} fill="#9CD3EE" strokeWidth="1.3" />); break;
    }
  }
  return out;
}
