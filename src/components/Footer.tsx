import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { Logo, Arrow } from './ui';
import { scrollToTarget } from '../hooks/useSmoothScroll';

const COLS = [
  { h: 'Solutions', items: ['Residential rooftop', 'Commercial & industrial', 'Solar parks', 'Battery storage', 'O&M'] },
  { h: 'Company', items: ['About us', 'Projects', 'Careers', 'Blog', 'Contact'] },
  { h: 'Follow', items: ['Instagram', 'LinkedIn', 'YouTube', 'X / Twitter'] },
];

export default function Footer() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.footer__giant span',
        { yPercent: 100 },
        { yPercent: 0, stagger: 0.04, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.footer__giant', start: 'top 95%' } },
      );
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <footer className="footer" ref={root}>
      <div className="container">
        <div className="footer__top">
          <div className="footer__brand">
            <Logo tone="dark" />
            <p>Clean, predictable power for India&apos;s homes and industries. Engineered in Ahmedabad.</p>
          </div>
          {COLS.map((c) => (
            <div className="footer__col" key={c.h}>
              <h4>{c.h}</h4>
              <ul>
                {c.items.map((i) => (
                  <li key={i}>
                    <a href="#top" onClick={(e) => e.preventDefault()}>
                      {i}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="footer__giant" aria-hidden="true">
          {'LUMA NOVA'.split('').map((c, i) => (
            <span key={i}>{c === ' ' ? '\u00a0' : c}</span>
          ))}
        </p>

        <div className="footer__bottom">
          <span>© {new Date().getFullYear()} Luma Nova Pvt. Ltd. · Ahmedabad, India</span>
          <span>Powered by the sun ☀</span>
          <button className="footer__top-btn" onClick={() => scrollToTarget(0)}>
            Back to top <Arrow className="rot-up" />
          </button>
        </div>
      </div>
    </footer>
  );
}
