import { portraitUrl } from '../assets';

const TONE: Record<string, string> = {
  merchant: '#8a5a32',
  customer: '#6b4a3a',
  regular: '#5c4a62',
  rider: '#3f5872',
};

export function PhotoPortrait({
  id, name, role, size = 120, tone = 'customer', className, variant = 'card',
}: {
  id: string;
  name: string;
  role?: string;
  size?: number;
  tone?: keyof typeof TONE | string;
  className?: string;
  variant?: 'card' | 'stage' | 'avatar';
}) {
  const src = portraitUrl(id);
  const h = Math.round(size * 4 / 3);
  const cls = `photo ${variant === 'stage' ? 'stage-photo' : ''} ${variant === 'avatar' ? 'avatar-photo' : ''} ${className ?? ''}`.trim();
  if (src) {
    if (variant === 'stage') {
      return <img className={cls} src={src} alt={name} />;
    }
    if (variant === 'avatar') {
      return (
        <img
          className={cls}
          src={src}
          alt={name}
          width={size}
          height={size}
          style={{ width: size, height: size }}
        />
      );
    }
    return (
      <img
        className={cls}
        src={src}
        alt={name}
        width={size}
        height={h}
        style={{ width: size, height: h }}
      />
    );
  }
  const bg = TONE[tone] ?? '#8a6244';
  return (
    <div className={`photo fallback ${className ?? ''}`} style={{ width: size, height: variant === 'avatar' ? size : h, boxShadow: `inset 0 0 0 1px ${bg}55` }} role="img" aria-label={name}>
      <span>{name.slice(0, 1)}</span>
      {role && size >= 100 && variant !== 'avatar' && <em>{role}</em>}
    </div>
  );
}
