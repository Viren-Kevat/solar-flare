import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { Sunburst } from './ui';

const STATS = [
  { value: 8.5, suffix: ' MWp', label: 'Solar capacity commissioned across Gujarat', decimals: 1 },
  { value: 650, suffix: '+', label: 'Rooftop and ground-mount systems generating today' },
  { value: 8900, suffix: ' t', label: 'CO₂ avoided every year (CEA grid emission factor)' },
  { value: 2, suffix: ' days', label: 'Typical installation time for a home rooftop system' },
];

export default function Stats() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.stat__num').forEach((el) => {
        const end = Number(el.dataset.value);
        const dec = Number(el.dataset.decimals || 0);
        const obj = { v: 0 };
        gsap.to(obj, {
          v: end,
          duration: 2.2,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 85%' },
          onUpdate: () => {
            el.textContent = obj.v.toLocaleString('en-IN', { minimumFractionDigits: dec, maximumFractionDigits: dec });
          },
        });
      });
      gsap.fromTo(
        '.stat',
        { y: 60, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.12, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: root.current, start: 'top 70%' } },
      );
      gsap.fromTo(
        '.stats__burst',
        { rotate: -30, scale: 0.8 },
        { rotate: 60, scale: 1.1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } },
      );
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section className="stats" ref={root} aria-label="Luma Nova in numbers">
      <Sunburst className="stats__burst" rays={44} tone="white" />
      <div className="container">
        <p className="stats__kicker">
          <span className="script">Numbers</span> that speak in kilowatts
        </p>
        <div className="stats__grid">
          {STATS.map((s) => (
            <div className="stat" key={s.label}>
              <p className="stat__value">
                <span className="stat__num" data-value={s.value} data-decimals={s.decimals ?? 0}>
                  0
                </span>
                <span className="stat__suffix">{s.suffix}</span>
              </p>
              <p className="stat__label">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
