import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Logo, Btn } from './ui';
import { scrollToTarget } from '../hooks/useSmoothScroll';

const LINKS = [
  { href: '#solutions', label: 'Solutions' },
  { href: '#technology', label: 'Technology' },
  { href: '#savings', label: 'Savings' },
  { href: '#designer', label: 'Design' },
  { href: '#projects', label: 'Projects' },
  { href: '#process', label: 'Process' },
];

export default function Nav({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        setScrolled(self.scroll() > 40);
        setHidden(self.direction === 1 && self.scroll() > 400);
      },
    });
    return () => st.kill();
  }, []);

  useEffect(() => {
    if (!ready || !ref.current) return;
    gsap.fromTo(ref.current, { yPercent: -120, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.2, delay: 0.6, ease: 'expo.out' });
  }, [ready]);

  useEffect(() => {
    if (!open) return;
    gsap.fromTo('.mobile-menu__link', { yPercent: 120 }, { yPercent: 0, stagger: 0.06, duration: 0.8, ease: 'expo.out', delay: 0.15 });
  }, [open]);

  const go = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    scrollToTarget(href);
  };

  return (
    <>
      <header
        ref={ref}
        className={`nav ${scrolled ? 'is-scrolled' : ''} ${hidden && !open ? 'is-hidden' : ''}`}
        style={{ opacity: 0 }}
      >
        <a href="#top" className="nav__brand" onClick={go('#top')} aria-label="Luma Nova home">
          <Logo tone="dark" />
        </a>
        <nav className="nav__links" aria-label="Primary">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={go(l.href)} className="nav__link">
              <span data-text={l.label}>{l.label}</span>
            </a>
          ))}
        </nav>
        <div className="nav__actions">
          <Btn href="#contact" label="Get a free quote" size="sm" className="nav__cta" onClick={go('#contact')} />
          <button
            className={`burger ${open ? 'is-open' : ''}`}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
          </button>
        </div>
      </header>

      <div className={`mobile-menu ${open ? 'is-open' : ''}`} aria-hidden={!open}>
        <nav>
          {LINKS.map((l, i) => (
            <a key={l.href} href={l.href} onClick={go(l.href)} className="mobile-menu__item" tabIndex={open ? 0 : -1}>
              <span className="mobile-menu__link">
                <small>0{i + 1}</small>
                {l.label}
              </span>
            </a>
          ))}
        </nav>
        <div className="mobile-menu__foot">
          <Btn href="#contact" label="Get a free quote" onClick={go('#contact')} tabIndex={open ? 0 : -1} />
          <p>Ahmedabad, Gujarat · India</p>
        </div>
      </div>
    </>
  );
}
