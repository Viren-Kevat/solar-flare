import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { SectionTag, SplitWords, Btn } from './ui';
import { IconSun, IconLeaf, IconBolt } from './Icons';
import { useInView } from '../hooks/useInView';
import { useHorizontalDrag } from '../hooks/useHorizontalDrag';
import { scrollToTarget } from '../hooks/useSmoothScroll';
import { haptic } from '../hooks/haptic';
import { HOUR_MAX, HOUR_MIN, SLOTS, SLOT_RANK, formatHour, summarize } from '../three/roofModel';

const RoofScene = lazy(() => import('../three/RoofScene'));

const inr = (n: number) => (n >= 1e5 ? `₹${(n / 1e5).toFixed(2)} L` : `₹${Math.round(n).toLocaleString('en-IN')}`);

/** start with the four best-yield slots filled so the roof is never empty on first view */
const initialFill = () => SLOTS.map((s) => SLOT_RANK.slice(0, 4).includes(s.i));

export default function RoofDesigner() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const inView = useInView(stage, '200px');

  const [filled, setFilled] = useState<boolean[]>(initialFill);
  const [hour, setHour] = useState(9);
  const [playing, setPlaying] = useState(false);
  const hourRef = useRef(9);
  const yaw = useRef(0);
  const play = useRef<gsap.core.Tween | null>(null);

  useHorizontalDrag(stage, (dx) => {
    yaw.current = Math.max(-1.1, Math.min(1.1, yaw.current + dx * 0.006));
  });

  const setHourBoth = useCallback((h: number) => {
    hourRef.current = h;
    setHour(h);
  }, []);

  const toggle = useCallback((i: number) => {
    haptic(10);
    setFilled((f) => f.map((v, j) => (j === i ? !v : v)));
  }, []);

  const stats = useMemo(() => summarize(filled, hour), [filled, hour]);

  const addBest = () => {
    const next = SLOT_RANK.find((i) => !filled[i]);
    if (next !== undefined) toggle(next);
  };
  const removeWorst = () => {
    const prev = [...SLOT_RANK].reverse().find((i) => filled[i]);
    if (prev !== undefined) toggle(prev);
  };

  const togglePlay = () => {
    haptic();
    if (playing) {
      play.current?.kill();
      setPlaying(false);
      return;
    }
    const proxy = { h: hourRef.current >= HOUR_MAX - 0.1 ? HOUR_MIN : hourRef.current };
    play.current = gsap.to(proxy, {
      h: HOUR_MAX,
      duration: ((HOUR_MAX - proxy.h) / (HOUR_MAX - HOUR_MIN)) * 9,
      ease: 'none',
      onUpdate: () => setHourBoth(proxy.h),
      onComplete: () => setPlaying(false),
    });
    setPlaying(true);
  };

  useEffect(() => () => void play.current?.kill(), []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.roof__title .sw__i',
        { yPercent: 115 },
        { yPercent: 0, stagger: 0.06, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.roof__title', start: 'top 85%' } },
      );
      gsap.fromTo(
        '.roof__stage, .roof__panel',
        { y: 70, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.12, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '.roof__grid', start: 'top 80%' } },
      );
    }, root);
    return () => ctx.revert();
  }, []);

  const livePct = stats.peakW > 0 ? Math.min(100, (stats.liveW / stats.peakW) * 100) : 0;
  const sunPct = ((hour - HOUR_MIN) / (HOUR_MAX - HOUR_MIN)) * 100;

  return (
    <section id="designer" className="roof" ref={root}>
      <div className="container">
        <div className="roof__head">
          <div>
            <SectionTag index="05" light>
              Roof designer
            </SectionTag>
            <h2 className="roof__title display display--light">
              <SplitWords text="Design your" />
              <br />
              <SplitWords text="own rooftop." className="text-sun" />
            </h2>
          </div>
          <p className="roof__intro">
            Tap the glowing slots to place 545 Wp panels, then move the sun across the day. Watch the tree&apos;s shadow,
            and see why we survey every roof before quoting.
          </p>
        </div>

        <div className="roof__grid">
          <div className="roof__stage" ref={stage}>
            <Suspense fallback={<div className="roof__fallback">Loading 3D roof…</div>}>
              <RoofScene filled={filled} onToggle={toggle} hour={hourRef} yaw={yaw} active={inView} />
            </Suspense>

            <p className="roof__hint touch-hint" aria-hidden="true">
              <span className="touch-hint__dot" /> Tap slots · drag to orbit
            </p>

            {stats.shadedNow > 0 && (
              <p className="roof__alert" role="status">
                {stats.shadedNow} panel{stats.shadedNow > 1 ? 's' : ''} in tree shade right now
              </p>
            )}

            <div className="roof__time">
              <button
                className={`roof__play ${playing ? 'is-playing' : ''}`}
                onClick={togglePlay}
                aria-label={playing ? 'Pause the day' : 'Play the day'}
              >
                {playing ? <span className="roof__pause" /> : <span className="roof__tri" />}
              </button>
              <div className="roof__slider">
                <div className="roof__slider-head">
                  <span>
                    <IconSun className="roof__sun-ic" /> {formatHour(hour)}
                  </span>
                  <span>{hour < 12 ? 'Morning' : hour < 15 ? 'Afternoon' : 'Evening'}</span>
                </div>
                <input
                  type="range"
                  className="range range--sun"
                  min={HOUR_MIN}
                  max={HOUR_MAX}
                  step={0.25}
                  value={hour}
                  aria-label="Time of day"
                  onChange={(e) => {
                    play.current?.kill();
                    setPlaying(false);
                    setHourBoth(Number(e.target.value));
                  }}
                  style={{ ['--p' as string]: `${sunPct}%` }}
                />
              </div>
            </div>
          </div>

          <aside className="roof__panel" aria-live="polite">
            <div className="roof__count">
              <span className="roof__k">Panels on roof</span>
              <div className="roof__stepper">
                <button onClick={removeWorst} disabled={stats.count === 0} aria-label="Remove a panel">
                  −
                </button>
                <strong>
                  {stats.count}
                  <small>/{SLOTS.length}</small>
                </strong>
                <button onClick={addBest} disabled={stats.count === SLOTS.length} aria-label="Add a panel">
                  +
                </button>
              </div>
            </div>

            <div className="roof__size">
              <span className="roof__k">System size</span>
              <p>
                {stats.kwp.toFixed(2)}
                <small> kWp</small>
              </p>
            </div>

            <div className="roof__live">
              <div className="roof__live-head">
                <span className="roof__k">
                  <IconBolt className="roof__ic" /> Output at {formatHour(hour)}
                </span>
                <strong>{(stats.liveW / 1000).toFixed(2)} kW</strong>
              </div>
              <div className="roof__bar">
                <span style={{ width: `${livePct}%` }} />
              </div>
            </div>

            <dl className="roof__stats">
              <div>
                <dt>Yearly generation</dt>
                <dd>{Math.round(stats.units).toLocaleString('en-IN')} units</dd>
              </div>
              <div>
                <dt>Yearly savings</dt>
                <dd className="text-sun">{inr(stats.savings)}</dd>
              </div>
              <div>
                <dt>
                  <IconLeaf className="roof__ic" /> CO₂ avoided
                </dt>
                <dd>{stats.co2.toFixed(1)} t / yr</dd>
              </div>
              <div>
                <dt>Shading loss</dt>
                <dd className={stats.shadeLoss > 0.05 ? 'is-warn' : ''}>{(stats.shadeLoss * 100).toFixed(0)}%</dd>
              </div>
            </dl>

            <div className="roof__actions">
              <Btn
                label="Fill roof"
                variant="ghost"
                size="sm"
                onClick={() => setFilled(SLOTS.map(() => true))}
              />
              <Btn label="Clear" variant="ghost" size="sm" onClick={() => setFilled(SLOTS.map(() => false))} />
            </div>
            <Btn
              href="#contact"
              label="Get this design quoted"
              block
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget('#contact');
              }}
            />
          </aside>
        </div>
      </div>
    </section>
  );
}
