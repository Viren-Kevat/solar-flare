import { useEffect, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { SectionTag, SplitWords, Btn } from './ui';
import { IconLeaf, IconChart, IconBolt, IconShield } from './Icons';
import { scrollToTarget } from '../hooks/useSmoothScroll';
import { haptic } from '../hooks/haptic';

type Mode = 'home' | 'business';

const CFG = {
  home: { tariff: 7.5, costPerKw: 55000, min: 1000, max: 20000, step: 500, def: 3500 },
  business: { tariff: 8.5, costPerKw: 40000, min: 20000, max: 1000000, step: 10000, def: 150000 },
} as const;

const YIELD = 4; // units (kWh) per kWp per day, ≈1,460 units/kWp/year in Gujarat
const GRID_CO2 = 0.72; // kg CO2 per kWh, CEA grid emission factor

function subsidy(kw: number) {
  // PM Surya Ghar: ₹30k/kW for first 2 kW, ₹18k for the 3rd kW, capped at ₹78k
  const first = Math.min(kw, 2) * 30000;
  const third = Math.max(0, Math.min(kw - 2, 1)) * 18000;
  return Math.min(78000, first + third);
}

const inr = (n: number) =>
  n >= 1e7 ? `₹${(n / 1e7).toFixed(2)} Cr` : n >= 1e5 ? `₹${(n / 1e5).toFixed(1)} L` : `₹${Math.round(n).toLocaleString('en-IN')}`;

function useAnimatedNumber(value: number) {
  const [display, setDisplay] = useState(value);
  const obj = useRef({ v: value });
  useEffect(() => {
    const t = gsap.to(obj.current, { v: value, duration: 0.8, ease: 'power3.out', onUpdate: () => setDisplay(obj.current.v) });
    return () => {
      t.kill();
    };
  }, [value]);
  return display;
}

export default function Calculator() {
  const root = useRef<HTMLElement>(null);
  const [mode, setMode] = useState<Mode>('home');
  const [bill, setBill] = useState<number>(CFG.home.def);
  const cfg = CFG[mode];

  const r = useMemo(() => {
    const units = bill / cfg.tariff; // monthly kWh
    const kwRaw = units / (YIELD * 30);
    // homes: subsidy covers up to 10 kW; round to the nearest 0.5 kW
    const kw = Math.min(mode === 'home' ? 10 : Infinity, Math.max(1, Math.round(kwRaw * 2) / 2));
    const gross = kw * cfg.costPerKw;
    const sub = mode === 'home' ? subsidy(kw) : 0;
    const net = gross - sub;
    const yearlyGen = kw * YIELD * 365;
    const yearlySave = Math.min(yearlyGen * cfg.tariff, bill * 12 * 0.95);
    const payback = net / yearlySave;
    // 25-year savings with 0.5%/yr degradation and 3%/yr tariff escalation
    const series: number[] = [];
    let cum = -net;
    for (let y = 1; y <= 25; y++) {
      cum += yearlySave * Math.pow(0.995, y - 1) * Math.pow(1.03, y - 1);
      series.push(cum);
    }
    return {
      kw,
      net,
      sub,
      yearlySave,
      payback,
      lifetime: series[24],
      co2: (yearlyGen * GRID_CO2) / 1000,
      trees: Math.round((yearlyGen * GRID_CO2) / 21),
      roof: Math.round(kw * 100),
      series,
    };
  }, [bill, cfg, mode]);

  // tick each time the recommended system size changes while dragging the slider
  useEffect(() => {
    haptic(5);
  }, [r.kw]);

  const aKw = useAnimatedNumber(r.kw);
  const aSave = useAnimatedNumber(r.yearlySave);
  const aPay = useAnimatedNumber(r.payback);
  const aLife = useAnimatedNumber(r.lifetime);
  const aCo2 = useAnimatedNumber(r.co2);

  const pct = ((bill - cfg.min) / (cfg.max - cfg.min)) * 100;

  // chart path
  const chart = useMemo(() => {
    const w = 100;
    const h = 40;
    const min = Math.min(...r.series, 0);
    const max = Math.max(...r.series);
    const y = (v: number) => h - ((v - min) / (max - min || 1)) * h;
    const pts = r.series.map((v, i) => [(i / 24) * w, y(v)]);
    const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(' ');
    const breakeven = r.series.findIndex((v) => v >= 0);
    return { line, area: `${line} L${w},${h} L0,${h} Z`, zero: y(0), breakeven: breakeven < 0 ? 24 : breakeven };
  }, [r.series]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.calc__title .sw__i',
        { yPercent: 115 },
        { yPercent: 0, stagger: 0.06, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.calc__title', start: 'top 85%' } },
      );
      gsap.fromTo(
        '.calc__panel, .calc__result',
        { y: 80, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.15, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '.calc__grid', start: 'top 80%' } },
      );
    }, root);
    return () => ctx.revert();
  }, []);

  const switchMode = (m: Mode) => {
    haptic();
    setMode(m);
    setBill(CFG[m].def);
  };

  return (
    <section id="savings" className="calc section--paper" ref={root}>
      <div className="container">
        <div className="calc__head">
          <SectionTag index="04">Savings calculator</SectionTag>
          <h2 className="calc__title display">
            <SplitWords text="See what the sun" />
            <br />
            <SplitWords text="owes you." className="text-blue" />
          </h2>
        </div>

        <div className="calc__grid">
          <div className="calc__panel">
            <div className="segmented" role="tablist" aria-label="Customer type">
              <span className="segmented__thumb" style={{ transform: `translateX(${mode === 'home' ? 0 : 100}%)` }} />
              <button role="tab" aria-selected={mode === 'home'} onClick={() => switchMode('home')}>
                Home
              </button>
              <button role="tab" aria-selected={mode === 'business'} onClick={() => switchMode('business')}>
                Business
              </button>
            </div>

            <label className="calc__label" htmlFor="bill">
              Your average monthly electricity bill
            </label>
            <div className="calc__bill">{inr(bill)}</div>
            <input
              id="bill"
              type="range"
              className="range"
              min={cfg.min}
              max={cfg.max}
              step={cfg.step}
              value={bill}
              onChange={(e) => setBill(Number(e.target.value))}
              style={{ ['--p' as string]: `${pct}%` }}
            />
            <div className="calc__range-legend">
              <span>{inr(cfg.min)}</span>
              <span>{inr(cfg.max)}</span>
            </div>

            <ul className="calc__mini">
              <li>
                <IconBolt className="calc__mini-ic" />
                <span>
                  <strong>{Math.round(bill / cfg.tariff).toLocaleString('en-IN')}</strong> units / month
                </span>
              </li>
              <li>
                <IconShield className="calc__mini-ic" />
                <span>
                  <strong>{r.roof.toLocaleString('en-IN')} sq ft</strong> shadow-free roof needed
                </span>
              </li>
              {mode === 'home' && (
                <li>
                  <IconChart className="calc__mini-ic" />
                  <span>
                    <strong>{inr(r.sub)}</strong> PM Surya Ghar subsidy
                  </span>
                </li>
              )}
            </ul>
            <p className="calc__note">
              Indicative estimate · ₹{cfg.tariff}/unit · ~1,460 units per kWp per year · 0.5%/yr module degradation · 3%/yr
              tariff rise{mode === 'business' ? ' · excludes 40% accelerated depreciation benefit' : ''}. Your engineer will confirm
              exact numbers after a free site survey.
            </p>
          </div>

          <div className="calc__result">
            <div className="calc__result-top">
              <div>
                <span className="calc__k">Recommended system</span>
                <p className="calc__big">
                  {aKw.toFixed(1)}
                  <small> kWp</small>
                </p>
              </div>
              <div className="calc__badge">
                <IconLeaf className="calc__badge-ic" />
                <span>
                  {aCo2.toFixed(1)} t CO₂/yr
                  <em>≈ {r.trees.toLocaleString('en-IN')} trees</em>
                </span>
              </div>
            </div>

            <div className="calc__kpis">
              <div>
                <span className="calc__k">Yearly savings</span>
                <strong>{inr(aSave)}</strong>
              </div>
              <div>
                <span className="calc__k">Payback</span>
                <strong>{aPay.toFixed(1)} yrs</strong>
              </div>
              <div>
                <span className="calc__k">Net investment</span>
                <strong>{inr(r.net)}</strong>
              </div>
            </div>

            <div className="calc__chart">
              <div className="calc__chart-head">
                <span className="calc__k">25-year cumulative savings</span>
                <strong className="text-sun">{inr(aLife)}</strong>
              </div>
              <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="calc__svg" role="img" aria-label="Cumulative savings over 25 years">
                <defs>
                  <linearGradient id="calcArea" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0" stopColor="#FFEC3D" stopOpacity="0.5" />
                    <stop offset="1" stopColor="#FFEC3D" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <line x1="0" x2="100" y1={chart.zero} y2={chart.zero} className="calc__zero" />
                <path d={chart.area} fill="url(#calcArea)" className="calc__area" />
                <path d={chart.line} className="calc__line" vectorEffect="non-scaling-stroke" />
                <line x1={(chart.breakeven / 24) * 100} x2={(chart.breakeven / 24) * 100} y1="0" y2="40" className="calc__be" vectorEffect="non-scaling-stroke" />
              </svg>
              <div className="calc__axis">
                <span>Year 1</span>
                <span>Break-even · yr {chart.breakeven + 1}</span>
                <span>Year 25</span>
              </div>
            </div>

            <Btn
              href="#contact"
              label="Lock in this estimate"
              block
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget('#contact');
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
