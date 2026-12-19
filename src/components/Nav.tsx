import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Logo, Btn, Arrow } from './ui';
import { scrollToTarget, setScrollLocked } from '../hooks/useSmoothScroll';
import { haptic } from '../hooks/haptic';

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
  const menu = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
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

  // Menu timeline: the panel wipes down from the bar, links rise in, footer fades up. Closing plays it in reverse.
  useEffect(() => {
    const el = menu.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      tl.current = gsap
        .timeline({ paused: true })
        .set(el, { autoAlpha: 1 })
        .fromTo(
          el,
          { clipPath: 'inset(0% 0% 100% 0% round 0px 0px 40px 40px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 0px 0px 0px 0px)', duration: 0.75, ease: 'expo.inOut' },
        )
        .fromTo('.mobile-menu__glow', { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 1, ease: 'expo.out' }, 0.3)
        .fromTo(
          '.mobile-menu__link',
          { yPercent: 115 },
          { yPercent: 0, duration: 0.7, stagger: 0.05, ease: 'expo.out' },
          0.4,
        )
        .fromTo(
          '.mobile-menu__item',
          { '--line': 0 },
          { '--line': 1, duration: 0.8, stagger: 0.05, ease: 'expo.out' },
          0.45,
        )
        .fromTo(
          '.mobile-menu__foot > *',
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.6, stagger: 0.07, ease: 'expo.out' },
          0.6,
        );
    }, el);
    return () => ctx.revert();
  }, []);

  const wasOpen = useRef(false);
  useEffect(() => {
    const t = tl.current;
    if (!t || open === wasOpen.current) return; // skip the initial closed state
    wasOpen.current = open;
    setScrollLocked(open);
    if (open) t.timeScale(1).play();
    else t.timeScale(1.5).reverse();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const onResize = () => window.innerWidth > 1100 && setOpen(false);
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  const go = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    if (open) {
      setScrollLocked(false); // release before scrolling so the jump isn't swallowed
      setOpen(false);
    }
    scrollToTarget(href);
  };

  const toggle = () => {
    haptic();
    setOpen((v) => !v);
  };

  return (
    <>
      <header
        ref={ref}
        className={`nav ${scrolled ? 'is-scrolled' : ''} ${hidden && !open ? 'is-hidden' : ''} ${open ? 'is-menu-open' : ''}`}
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
            aria-controls="mobile-menu"
            onClick={toggle}
          >
            <span />
            <span />
          </button>
        </div>
      </header>

      <div id="mobile-menu" ref={menu} className="mobile-menu" aria-hidden={!open}>
        <span className="mobile-menu__glow" aria-hidden="true" />
        <nav className="mobile-menu__nav" aria-label="Mobile">
          {LINKS.map((l, i) => (
            <a key={l.href} href={l.href} onClick={go(l.href)} className="mobile-menu__item" tabIndex={open ? 0 : -1}>
              <span className="mobile-menu__link">
                <small>0{i + 1}</small>
                <span className="mobile-menu__label">{l.label}</span>
                <Arrow className="mobile-menu__arrow" />
              </span>
            </a>
          ))}
        </nav>
        <div className="mobile-menu__foot">
          <div className="mobile-menu__contact">
            <span>Talk to an engineer</span>
            <a href="tel:+919999999999" tabIndex={open ? 0 : -1}>
              +91 99999 99999
            </a>
            <a href="mailto:Lumaanova@gmail.com" tabIndex={open ? 0 : -1}>
              Lumaanova@gmail.com
            </a>
          </div>
          <Btn href="#contact" label="Get a free quote" block onClick={go('#contact')} tabIndex={open ? 0 : -1} />
          <p>Ahmedabad, Gujarat · India</p>
        </div>
      </div>
    </>
  );
}
