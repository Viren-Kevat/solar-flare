import { Fragment, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { SectionTag, Sunburst } from './ui';

type Token = string | { img: string; alt: string } | { hl: string; tone: 'blue' | 'green' | 'sun' };

const TEXT: Token[] = [
  'We believe every',
  { hl: 'rooftop', tone: 'blue' },
  { img: '/images/rooftop-home.jpg', alt: 'Residential rooftop solar' },
  'in India is a power plant waiting to wake up. Luma Nova turns',
  { hl: 'sunlight', tone: 'sun' },
  { img: '/images/panel-close.jpg', alt: 'Solar cells close-up' },
  'into savings, with precision engineering, honest numbers and systems built to',
  { hl: 'outlast', tone: 'green' },
  'the warranty.',
];

export default function Manifesto() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.manifesto__w',
        { opacity: 0.14 },
        {
          opacity: 1,
          stagger: 0.05,
          ease: 'none',
          scrollTrigger: { trigger: '.manifesto__text', start: 'top 80%', end: 'bottom 45%', scrub: true },
        },
      );
      gsap.fromTo(
        '.manifesto__pill',
        { width: 0 },
        {
          width: (_i: number, el: HTMLElement) => el.dataset.w + 'em',
          ease: 'power2.out',
          scrollTrigger: { trigger: '.manifesto__text', start: 'top 75%', end: 'center 50%', scrub: true },
        },
      );
      gsap.to('.manifesto__burst', {
        rotate: 120,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section className="manifesto section--light" ref={root}>
      <Sunburst className="manifesto__burst" rays={36} tone="blue" />
      <div className="container">
        <SectionTag index="01">Who we are</SectionTag>
        <p className="manifesto__text">
          {TEXT.map((t, i) => {
            if (typeof t === 'string')
              return (
                <Fragment key={i}>
                  {t.split(' ').map((w, j) => (
                    <span className="manifesto__w" key={j}>
                      {w}{' '}
                    </span>
                  ))}
                </Fragment>
              );
            if ('img' in t)
              return (
                <span className="manifesto__pill" data-w="2.2" key={i}>
                  <img src={t.img} alt={t.alt} loading="lazy" />
                </span>
              );
            return (
              <span className={`manifesto__w manifesto__hl manifesto__hl--${t.tone}`} key={i}>
                {t.hl}{' '}
              </span>
            );
          })}
        </p>
        <div className="manifesto__foot">
          <p>
            An Ahmedabad-based EPC company with an in-house team of electrical engineers and installers. We use
            ALMM-listed modules, handle every DISCOM and subsidy form, and stay with you long after commissioning.
          </p>
          <p className="script manifesto__sign">Light, engineered.</p>
        </div>
      </div>
    </section>
  );
}
