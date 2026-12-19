import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { motion } from '../three/store';
import { useInView } from '../hooks/useInView';
import { useHorizontalDrag } from '../hooks/useHorizontalDrag';
import { SectionTag } from './ui';

const PanelScene = lazy(() => import('../three/PanelScene'));

const STEPS = [
  {
    k: 'Sunlight arrives',
    title: 'Photons hit the glass',
    text: 'At midday a Gujarat rooftop receives up to ~1,000 W/m² of sunlight. Anti-reflective module glass lets around 94% of it through to the cells.',
    stat: '1,000 W/m²',
  },
  {
    k: 'Engineered layers',
    title: 'Six layers, zero compromise',
    text: 'ALMM-listed modules, laminated from tempered glass, EVA, silicon cells and a backsheet in an anodised aluminium frame. Tested to IEC 61215 and 61730 for decades outdoors.',
    stat: '6 layers',
  },
  {
    k: 'Photovoltaic effect',
    title: 'Cells turn light into current',
    text: 'Mono PERC and TOPCon cells convert 21–22.5% of the light that reaches them into DC electricity, collected by fine busbars across every cell.',
    stat: '22.5% eff.',
  },
  {
    k: 'Power flows home',
    title: 'From roof to plug to grid',
    text: 'A grid-tied inverter converts DC to AC for your home. Surplus units flow to the grid through a bi-directional net meter and are credited against your bill.',
    stat: '−90% bill',
  },
];

export default function Technology() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const inView = useInView(stage, '100px');
  const [step, setStep] = useState(0);
  const bar = useRef<HTMLSpanElement>(null);
  const canvasWrap = useRef<HTMLDivElement>(null);

  // drag sideways to turn the module; it springs back when released
  useHorizontalDrag(
    canvasWrap,
    (dx) => {
      gsap.killTweensOf(motion, 'panelDrag');
      motion.panelDrag = Math.max(-1.4, Math.min(1.4, motion.panelDrag + dx * 0.01));
    },
    () => {
      gsap.to(motion, { panelDrag: 0, duration: 1.8, ease: 'elastic.out(1, 0.5)', delay: 0.6 });
    },
  );

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to(motion, {
        panel: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.6,
          onUpdate: (self) => {
            const s = Math.min(STEPS.length - 1, Math.floor(self.progress * STEPS.length));
            setStep(s);
            if (bar.current) bar.current.style.transform = `scaleY(${self.progress})`;
          },
        },
      });
      gsap.fromTo(
        '.tech__heading > *',
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, stagger: 0.1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: root.current, start: 'top 60%' } },
      );
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="technology" className="tech" ref={root}>
      <div className="tech__sticky" ref={stage}>
        <div className="tech__canvas" ref={canvasWrap}>
          <Suspense fallback={null}>
            <PanelScene active={inView} />
          </Suspense>
        </div>
        <div className="tech__overlay container">
          <div className="tech__heading">
            <SectionTag index="03" light>
              Technology
            </SectionTag>
            <h2 className="display display--light">
              From photon <br />
              <span className="text-sun">to power.</span>
            </h2>
          </div>

          <div className="tech__steps">
            <div className="tech__progress">
              <span ref={bar} />
            </div>
            <ol>
              {STEPS.map((s, i) => (
                <li key={s.k} className={`tech__step ${i === step ? 'is-active' : ''} ${i < step ? 'is-done' : ''}`}>
                  <span className="tech__step-k">
                    0{i + 1} · {s.k}
                  </span>
                  <div className="tech__step-body">
                    <h3>{s.title}</h3>
                    <p>{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <p className="tech__hint touch-hint" aria-hidden="true">
            <span className="touch-hint__dot" /> Drag to rotate
          </p>

          <div className="tech__stat" aria-live="polite">
            <span key={step} className="tech__stat-val">
              {STEPS[step].stat}
            </span>
            <span className="tech__stat-k">{STEPS[step].k}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
