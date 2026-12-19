import { lazy, Suspense, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { motion } from '../three/store';
import { useInView } from '../hooks/useInView';
import { scrollToTarget } from '../hooks/useSmoothScroll';
import { Btn } from './ui';

const HeroScene = lazy(() => import('../three/HeroScene'));

export default function Hero({ ready }: { ready: boolean }) {
  const root = useRef<HTMLElement>(null);
  const inView = useInView(root, '0px');

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to(motion, {
        hero: 1,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
      });
      gsap.to('.hero__content', {
        yPercent: -18,
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: '80% top', scrub: true },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!ready) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl.to(motion, { intro: 1, duration: 2.6, ease: 'power3.out' }, 0)
        .fromTo('.hero__eyebrow', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1 }, 0.3)
        .fromTo('.hero__line .sw__i', { yPercent: 115 }, { yPercent: 0, duration: 1.4, stagger: 0.08 }, 0.35)
        .fromTo('.hero__script', { opacity: 0, x: -30, rotate: -6 }, { opacity: 1, x: 0, rotate: -6, duration: 1.4 }, 0.9)
        .fromTo('.hero__bottom > *', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1.2, stagger: 0.1 }, 1)
        .fromTo('.hero__scroll', { opacity: 0 }, { opacity: 1, duration: 1 }, 1.5);
    }, root);
    return () => ctx.revert();
  }, [ready]);

  return (
    <section id="top" className="hero" ref={root}>
      <div className="hero__canvas">
        <Suspense fallback={null}>
          <HeroScene active={inView} />
        </Suspense>
      </div>
      <div className="hero__shade" />

      <div className="container hero__content">
        <p className="hero__eyebrow eyebrow">
          <span className="pulse-dot" /> Solar Energy · Ahmedabad, India
        </p>

        <h1 className="hero__title" aria-label="Harness the light">
          <span className="hero__line">
            <span className="sw">
              <span className="sw__i">Harness</span>
            </span>
          </span>
          <span className="hero__line hero__line--outline">
            <span className="sw">
              <span className="sw__i">the light</span>
            </span>
          </span>
          <span className="hero__script script">of tomorrow</span>
        </h1>

        <div className="hero__bottom">
          <p className="hero__lead">
            Luma Nova designs, installs and maintains high-yield solar systems for homes, businesses and industry, turning
            Gujarat&apos;s 300+ sunny days into clean, predictable power.
          </p>
          <div className="hero__ctas">
            <Btn
              href="#savings"
              label="Calculate your savings"
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget('#savings');
              }}
            />
            <Btn
              href="#projects"
              label="See our work"
              variant="ghost"
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget('#projects');
              }}
            />
          </div>
          <ul className="hero__stats">
            <li>
              <strong>48 MW+</strong>
              <span>installed capacity</span>
            </li>
            <li>
              <strong>2,600+</strong>
              <span>systems live</span>
            </li>
            <li>
              <strong>25 yr</strong>
              <span>performance warranty</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="hero__scroll" aria-hidden="true">
        <span>Scroll to explore</span>
        <i />
      </div>
    </section>
  );
}
