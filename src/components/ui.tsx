import { Fragment, ReactNode } from 'react';
import { haptic } from '../hooks/haptic';

/* ---------- Brand logo (artwork exported from the official logo PDF) ----------
   light: full colour for white backgrounds
   dark:  colour mark + white wordmark for navy / photo backgrounds
   blue:  double-tone (white L) + white wordmark for brand-blue backgrounds */
export function Logo({ tone = 'light' }: { tone?: 'light' | 'dark' | 'blue' }) {
  const mark = tone === 'blue' ? '/images/ln-mark-white.png' : '/images/ln-mark.png';
  const word = tone === 'light' ? '/images/ln-wordmark.png' : '/images/ln-wordmark-white.png';
  if (tone !== 'dark')
    return (
      <span className="logo">
        <img src={mark} alt="" className="logo__mark" width={239} height={246} />
        <img src={word} alt="Luma Nova Solar Energy" className="logo__word" width={981} height={178} />
      </span>
    );
  // dark: on small screens swap to the double-tone mark (white L reads on navy) and the name-only
  // wordmark, since the "SOLAR ENERGY" line becomes an unreadable smudge at nav size
  return (
    <span className="logo logo--responsive">
      <img src={mark} alt="" className="logo__mark logo__lg" width={239} height={246} />
      <img src="/images/ln-mark-white.png" alt="" className="logo__mark logo__sm" width={239} height={246} />
      <span className="logo__lockup logo__lg">
        <img src="/images/ln-name-white.png" alt="Luma Nova" className="logo__name" width={981} height={106} />
        {/* live text instead of the artwork's hairline subline, spread to the name's exact width */}
        <span className="logo__sub" aria-label="Solar Energy">
          {'SOLAR ENERGY'.split('').map((c, i) => (
            <span key={i} aria-hidden="true">{c === ' ' ? '\u00a0' : c}</span>
          ))}
        </span>
      </span>
      <img src="/images/ln-name-white.png" alt="Luma Nova" className="logo__name logo__sm" width={981} height={106} />
    </span>
  );
}

/* ---------- Words split for masked reveals ---------- */
export function SplitWords({ text, className = '' }: { text: string; className?: string }) {
  return (
    <>
      {text.split(' ').map((w, i, arr) => (
        <Fragment key={i}>
          <span className={`sw ${className}`}>
            <span className="sw__i">{w}</span>
          </span>
          {i < arr.length - 1 && ' '}
        </Fragment>
      ))}
    </>
  );
}

/* ---------- Brand button ----------
   Cut top-right corner echoes the panel stroke of the LN mark. Hover: a charge-fill sweep,
   a rolling label and an arrow swap inside its own cell. */
type BtnProps = {
  label: string;
  variant?: 'sun' | 'ghost';
  size?: 'sm';
  block?: boolean;
  loading?: boolean;
  href?: string;
  type?: 'button' | 'submit';
  disabled?: boolean;
  tabIndex?: number;
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
};

export function Btn({ label, variant = 'sun', size, block, loading, href, type = 'button', className = '', onClick, ...rest }: BtnProps) {
  const handleClick = (e: React.MouseEvent<HTMLElement>) => {
    haptic();
    onClick?.(e);
  };
  const cls = ['btn', `btn--${variant}`, size === 'sm' && 'btn--sm', block && 'btn--block', className]
    .filter(Boolean)
    .join(' ');
  const inner = (
    <>
      <span className="btn__label">
        <span className="btn__roll">
          <span data-text={label}>{label}</span>
        </span>
      </span>
      <span className="btn__icon" aria-hidden="true">
        {loading ? (
          <span className="spinner" />
        ) : (
          <>
            <Arrow className="btn__arrow" />
            <Arrow className="btn__arrow btn__arrow--in" />
          </>
        )}
      </span>
    </>
  );
  if (href)
    return (
      <a href={href} className={cls} onClick={handleClick} tabIndex={rest.tabIndex}>
        {inner}
      </a>
    );
  return (
    <button type={type} className={cls} onClick={handleClick} {...rest}>
      {inner}
    </button>
  );
}

/* ---------- Section label: ( 01 ) Title ---------- */
export function SectionTag({ index, children, light = false }: { index: string; children: ReactNode; light?: boolean }) {
  return (
    <p className={`section-tag ${light ? 'section-tag--light' : ''}`}>
      <span className="section-tag__idx">( {index} )</span>
      <span className="section-tag__dot" />
      {children}
    </p>
  );
}

/* ---------- Logo-style sunburst (SVG) ---------- */
const BURST_TONES = {
  sun: ['#FFEC3D', '#FFF59C'],
  blue: ['#046CC0', '#80B4DE'],
  white: ['#FFFFFF', '#CCE1F2'],
} as const;

export function Sunburst({
  className = '',
  rays = 32,
  tone = 'sun',
}: {
  className?: string;
  rays?: number;
  tone?: keyof typeof BURST_TONES;
}) {
  const [c1, c2] = BURST_TONES[tone];
  const gid = `sb-${tone}`;
  const items = Array.from({ length: rays }, (_, i) => {
    const a = (i / rays) * 360;
    const long = i % 2 === 0;
    return (
      <polygon
        key={i}
        points={`-${long ? 2.4 : 1.6},0 ${long ? 2.4 : 1.6},0 0,-${long ? 96 : 70}`}
        transform={`rotate(${a}) translate(0 -30)`}
      />
    );
  });
  return (
    <svg className={className} viewBox="-130 -130 260 260" aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="-1">
          <stop offset="0" stopColor={c1} />
          <stop offset="1" stopColor={c2} />
        </linearGradient>
      </defs>
      <g fill={`url(#${gid})`}>{items}</g>
    </svg>
  );
}

/* ---------- Arrow ---------- */
export const Arrow = ({ className = '' }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
