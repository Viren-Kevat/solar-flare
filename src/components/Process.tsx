import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { SectionTag, SplitWords } from './ui';
import { IconDrone, IconRuler, IconWrench, IconChart } from './Icons';

const STEPS = [
  {
    icon: IconDrone,
    title: 'Free site survey',
    time: 'Day 1',
    text: 'An engineer visits to measure your roof, check structure and shading, and study your last 12 months of electricity bills.',
  },
  {
    icon: IconRuler,
    title: 'Design & fixed quote',
    time: 'Day 2–3',
    text: 'You get a panel layout, a generation estimate for your exact location and an itemised quote with module and inverter brands named.',
  },
  {
    icon: IconWrench,
    title: 'Approvals & installation',
    time: 'Week 1–3',
    text: 'We file your DISCOM net-metering and PM Surya Ghar applications. Once approved, our in-house crew installs in 1–2 days.',
  },
  {
    icon: IconChart,
    title: 'Net meter & aftercare',
    time: 'Week 3–6',
    text: 'The DISCOM inspects and fits a bi-directional meter, and the subsidy is credited to your bank account. Then 5 years of free maintenance.',
  },
];

export default function Process() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.process__title .sw__i',
        { yPercent: 115 },
        { yPercent: 0, stagger: 0.06, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.process__title', start: 'top 85%' } },
      );
      gsap.fromTo(
        '.process__line-fill',
        { scaleY: 0 },
        { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.process__list', start: 'top 65%', end: 'bottom 65%', scrub: true } },
      );
      gsap.utils.toArray<HTMLElement>('.process__item').forEach((item) => {
        gsap.fromTo(
          item,
          { opacity: 0.25, x: 40 },
          {
            opacity: 1,
            x: 0,
            duration: 1,
            ease: 'expo.out',
            scrollTrigger: { trigger: item, start: 'top 70%', toggleActions: 'play none none reverse' },
            onStart: () => item.classList.add('is-on'),
            onReverseComplete: () => item.classList.remove('is-on'),
          },
        );
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="process" className="process section--light" ref={root}>
      <div className="container process__grid">
        <div className="process__aside">
          <SectionTag index="07">How it works</SectionTag>
          <h2 className="process__title display">
            <SplitWords text="Four steps to" />
            <br />
            <SplitWords text="free power." className="text-blue" />
          </h2>
          <p>
            No jargon, no surprise costs. One project manager, one fixed price, and every government form handled by
            us, from application to subsidy credit.
          </p>
          <figure className="process__photo" data-cursor="Our crew">
            <img src="/images/installer.jpg" alt="Luma Nova installer mounting a solar module" loading="lazy" />
            <figcaption>
              <strong>35+</strong> in-house engineers & technicians
            </figcaption>
          </figure>
        </div>

        <ol className="process__list">
          <span className="process__line" aria-hidden="true">
            <span className="process__line-fill" />
          </span>
          {STEPS.map((s, i) => (
            <li className="process__item" key={s.title}>
              <span className="process__node">
                <s.icon className="process__icon" />
              </span>
              <div className="process__body">
                <span className="process__time">
                  0{i + 1} · {s.time}
                </span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
