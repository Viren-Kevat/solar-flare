import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SectionTag, SplitWords, Arrow, Sunburst } from './ui';
import { IconBattery, IconFactory, IconGrid, IconHome } from './Icons';
import { scrollToTarget } from '../hooks/useSmoothScroll';

const SERVICES = [
  {
    no: '01',
    title: 'Residential Rooftop',
    icon: IconHome,
    img: '/images/rooftop-home.jpg',
    text: 'Bills down by up to 90%. Elegant, shade-optimised systems for bungalows, villas and housing societies, with full PM Surya Ghar subsidy paperwork handled for you.',
    points: ['1–20 kWp systems', 'Subsidy up to ₹78,000', 'Installed in 3 days'],
    tone: 'blue',
  },
  {
    no: '02',
    title: 'Commercial & Industrial',
    icon: IconFactory,
    img: '/images/rooftop-commercial.jpg',
    text: 'Turn idle factory and warehouse roofs into a profit centre. CAPEX or RESCO models, accelerated depreciation and net-metering approvals, all handled.',
    points: ['50 kWp – 5 MWp', '3–4 year payback', 'CAPEX & RESCO'],
    tone: 'green',
  },
  {
    no: '03',
    title: 'Utility-scale Solar Parks',
    icon: IconGrid,
    img: '/images/farm-aerial.jpg',
    text: 'Ground-mounted plants engineered with single-axis trackers, bifacial modules and SCADA monitoring for open-access and captive power buyers.',
    points: ['1 – 50 MWp parks', 'Bifacial + trackers', 'Open access ready'],
    tone: 'sun',
  },
  {
    no: '04',
    title: 'Storage, O&M & Monitoring',
    icon: IconBattery,
    img: '/images/installer.jpg',
    text: 'Keep every panel at peak yield. Robotic cleaning, thermal drone audits, lithium storage add-ons and a live app that shows each unit you generate.',
    points: ['24/7 remote monitoring', 'Thermal drone audits', 'LiFePO₄ storage'],
    tone: 'ink',
  },
];

const ROTATE = ['home.', 'factory.', 'solar park.', 'ambition.'];

/* positions (0..1) on the system-scale ruler, one per service card */
const MARKS = [
  { pos: 0.1, range: '1–20 kWp', label: 'Homes' },
  { pos: 0.4, range: '50 kWp–5 MWp', label: 'Business' },
  { pos: 0.72, range: '1–50 MWp', label: 'Solar parks' },
  { pos: 0.95, range: '25+ years', label: 'Lifetime care' },
];

export default function Services() {
  const root = useRef<HTMLElement>(null);
  const ruler = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const goToCard = (i: number) => {
    const card = root.current?.querySelectorAll<HTMLElement>('.svc-card')[i];
    if (!card || !root.current) return;
    const stack = root.current.querySelector<HTMLElement>('.services__stack')!;
    // cards are sticky, so scroll to the point in the stack where card i settles
    const top = stack.getBoundingClientRect().top + window.scrollY + (stack.offsetHeight - window.innerHeight * 0.75) * (i / (MARKS.length - 1));
    scrollToTarget(Math.max(0, top - window.innerHeight * 0.2));
  };

  useEffect(() => {
    const ctx = gsap.context(() => {
      // rotating headline word
      const words = gsap.utils.toArray<HTMLElement>('.rotator__item');
      const tl = gsap.timeline({ repeat: -1, delay: 1 });
      words.forEach((_, i) => {
        if (i === words.length - 1) return;
        tl.to('.rotator__list', { yPercent: (-100 / words.length) * (i + 1), duration: 0.9, ease: 'expo.inOut' }, '+=1.6');
      });
      tl.to('.rotator__list', { yPercent: 0, duration: 0.9, ease: 'expo.inOut' }, '+=2.2');

      // ruler progress follows the card stack
      ScrollTrigger.create({
        trigger: '.services__stack',
        start: 'top 35%',
        end: 'bottom bottom',
        onUpdate: (self) => {
          const seg = self.progress * (MARKS.length - 1);
          const i = Math.min(MARKS.length - 2, Math.floor(seg));
          const f = seg - i;
          const pos = MARKS[i].pos + (MARKS[i + 1].pos - MARKS[i].pos) * f;
          ruler.current?.style.setProperty('--p', String(pos));
          setActive(Math.round(seg));
        },
      });

      gsap.fromTo(
        '.services__title .sw__i',
        { yPercent: 115 },
        {
          yPercent: 0,
          stagger: 0.06,
          duration: 1.2,
          ease: 'expo.out',
          scrollTrigger: { trigger: '.services__title', start: 'top 85%' },
        },
      );
      const cards = gsap.utils.toArray<HTMLElement>('.svc-card');
      cards.forEach((card, i) => {
        gsap.fromTo(
          card.querySelector('.svc-card__media img'),
          { scale: 1.25 },
          { scale: 1, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'top top', scrub: true } },
        );
        if (i === cards.length - 1) return;
        gsap.to(card.querySelector('.svc-card__inner'), {
          scale: 0.9,
          opacity: 0.35,
          filter: 'blur(2px)',
          ease: 'none',
          scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', end: 'top 12%', scrub: true },
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="solutions" className="services section--light" ref={root}>
      <div className="container">
        <div className="services__head">
          <div>
            <SectionTag index="02">Solutions</SectionTag>
            <h2 className="services__title display" aria-label="Solar, sized for every ambition.">
              <SplitWords text="Solar, sized for" />
              <br />
              <SplitWords text="every" className="text-blue" />{' '}
              <span className="rotator" aria-hidden="true">
                <span className="rotator__list">
                  {ROTATE.map((w) => (
                    <span className="rotator__item" key={w}>
                      {w}
                    </span>
                  ))}
                </span>
              </span>
            </h2>
          </div>
          <div className="services__side">
            <p className="services__range">
              <span>1 kW</span>
              <i />
              <span>50 MW</span>
            </p>
            <p className="services__intro">
              From a single bungalow roof to a 50 MW solar park, one team owns design, procurement, installation and
              lifetime care.
            </p>
          </div>
        </div>

        <div className="services__ruler" ref={ruler} style={{ ['--p' as string]: MARKS[0].pos }}>
          <span className="services__ruler-label">System scale</span>
          <div className="services__ruler-track">
            <span className="services__ruler-fill" />
            <span className="services__ruler-sun" aria-hidden="true">
              <Sunburst rays={16} />
            </span>
            {MARKS.map((m, i) => {
              const Icon = SERVICES[i].icon;
              return (
                <button
                  key={m.label}
                  className={`services__mark ${i === active ? 'is-active' : ''} ${i < active ? 'is-past' : ''}`}
                  style={{ left: `${m.pos * 100}%` }}
                  onClick={() => goToCard(i)}
                  aria-label={`${m.label}, ${m.range}`}
                >
                  <span className="services__mark-dot">
                    <Icon />
                  </span>
                  <span className="services__mark-text">
                    <strong>{m.label}</strong>
                    <em>{m.range}</em>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="services__stack">
          {SERVICES.map((s) => (
            <article className={`svc-card svc-card--${s.tone}`} key={s.no}>
              <div className="svc-card__inner">
                <div className="svc-card__body">
                  <div className="svc-card__top">
                    <span className="svc-card__no">{s.no}</span>
                    <s.icon className="svc-card__icon" />
                  </div>
                  <h3 className="svc-card__title">{s.title}</h3>
                  <p className="svc-card__text">{s.text}</p>
                  <ul className="svc-card__points">
                    {s.points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                  <a
                    href="#contact"
                    className="link-arrow"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToTarget('#contact');
                    }}
                  >
                    Talk to an engineer <Arrow />
                  </a>
                </div>
                <div className="svc-card__media" data-cursor="Explore">
                  <img src={s.img} alt={s.title} loading="lazy" />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
