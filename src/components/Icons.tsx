/* Line icons in the Luma Nova icon-system style (sun, panel, bolt, leaf, home, battery…). */
type P = { className?: string };
const base = {
  viewBox: '0 0 48 48',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

export const IconSun = ({ className }: P) => (
  <svg {...base} className={className}>
    <circle cx="24" cy="24" r="8" />
    {Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return <line key={i} x1={24 + Math.cos(a) * 13} y1={24 + Math.sin(a) * 13} x2={24 + Math.cos(a) * 19} y2={24 + Math.sin(a) * 19} />;
    })}
  </svg>
);

export const IconHome = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M7 23 24 9l17 14" />
    <path d="M11 20v19h26V20" />
    <path d="m17 27 4-6h12l-4 6z" />
    <path d="M20 39v-6h8v6" />
  </svg>
);

export const IconFactory = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M6 40V22l10 6v-6l10 6v-6l10 6V10h6v30z" />
    <path d="M12 34h4M22 34h4M32 34h4" />
  </svg>
);

export const IconGrid = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M8 34 14 14h20l6 20z" />
    <path d="M11 24h26M24 14v20M18.5 14 16 34M29.5 14 32 34" />
    <path d="M24 34v6M18 40h12" />
  </svg>
);

export const IconBolt = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M27 5 11 27h12l-3 16 17-23H25z" />
  </svg>
);

export const IconLeaf = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M10 38C10 20 20 10 40 9c0 19-10 29-27 29" />
    <path d="M10 38 28 20" />
  </svg>
);

export const IconDrone = ({ className }: P) => (
  <svg {...base} className={className}>
    <rect x="18" y="20" width="12" height="8" rx="2" />
    <path d="M18 22H10M30 22h8M10 18v8M38 18v8M6 18h8M34 18h8" />
    <path d="M21 28l-3 6M27 28l3 6" />
  </svg>
);

export const IconRuler = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M8 34 34 8l6 6-26 26z" />
    <path d="m16 26 3 3M21 21l3 3M26 16l3 3" />
  </svg>
);

export const IconWrench = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M29 9a8 8 0 0 0-8 11L8 33l7 7 13-13a8 8 0 0 0 11-8l-5 5-5-1-1-5z" />
  </svg>
);

export const IconChart = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M8 40h32" />
    <path d="M10 32 19 22l7 6 12-14" />
    <path d="M32 14h6v6" />
  </svg>
);

export const IconBattery = ({ className }: P) => (
  <svg {...base} className={className}>
    <rect x="10" y="12" width="24" height="30" rx="3" />
    <path d="M18 8h8v4" />
    <path d="m24 19-5 9h6l-2 8" />
    <path d="M38 18v12" />
  </svg>
);

export const IconShield = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M24 6 9 12v10c0 10 6 17 15 20 9-3 15-10 15-20V12z" />
    <path d="m17 24 5 5 9-10" />
  </svg>
);
