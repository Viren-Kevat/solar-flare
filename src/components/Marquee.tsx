import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const ROW_A = ['Rooftop Solar', 'Ground-Mount Plants', 'Net Metering', 'Turnkey EPC', 'PM Surya Ghar Subsidy'];
const ROW_B = ['Hybrid & Battery Backup', 'O&M Contracts', 'Captive Solar', 'Solar Carports', 'Easy EMI Options'];

function Row({ items, dir, className }: { items: string[]; dir: 1 | -1; className: string }) {
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const tween = gsap.fromTo(
      el,
      { xPercent: dir === 1 ? 0 : -50 },
      { xPercent: dir === 1 ? -50 : 0, duration: 38, ease: 'none', repeat: -1 },
    );
    const st = ScrollTrigger.create({
      onUpdate: (self) => {
        const v = Math.min(Math.abs(self.getVelocity()) / 400, 6);
        gsap.to(tween, { timeScale: 1 + v, duration: 0.2, overwrite: true });
        gsap.to(tween, { timeScale: 1, duration: 1.2, delay: 0.2, ease: 'power2.out' });
      },
    });
    return () => {
      tween.kill();
      st.kill();
    };
  }, [dir]);
  const content = [...items, ...items];
  return (
    <div className={`marquee__row ${className}`}>
      <div className="marquee__track" ref={track}>
        {[0, 1].map((k) => (
          <div className="marquee__group" key={k} aria-hidden={k === 1}>
            {content.map((t, i) => (
              <span className="marquee__item" key={i}>
                {t}
                <svg viewBox="0 0 24 24" className="marquee__star" aria-hidden="true">
                  <path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" />
                </svg>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Marquee() {
  return (
    <section className="marquee" aria-label="Services overview">
      <Row items={ROW_A} dir={1} className="marquee__row--blue" />
      <Row items={ROW_B} dir={-1} className="marquee__row--sun" />
    </section>
  );
}
