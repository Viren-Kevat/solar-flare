import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { SectionTag, SplitWords } from './ui';
import { IconDrone, IconRuler, IconWrench, IconChart } from './Icons';

const STEPS = [
  {
    icon: IconDrone,
    title: 'Free site survey',
    time: 'Day 1',
    text: 'Drone mapping and shade analysis of your roof, plus a load study of your last 12 electricity bills.',
  },
  {
    icon: IconRuler,
    title: 'Custom 3D design',
    time: 'Day 2–4',
    text: 'Our engineers simulate hourly yield for your exact location, then lock in a fixed, transparent quote.',
  },
  {
    icon: IconWrench,
    title: 'Install & commission',
    time: 'Day 10–14',
    text: 'Certified crews install in as little as 3 days. We handle DISCOM approvals, net-meter and subsidy filing.',
  },
  {
    icon: IconChart,
    title: 'Monitor for 25 years',
    time: 'Forever',
    text: 'Track every unit live in the Luma app. Proactive cleaning, health checks and a 25-year performance promise.',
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
          <SectionTag index="06">How it works</SectionTag>
          <h2 className="process__title display">
            <SplitWords text="Four steps to" />
            <br />
            <SplitWords text="free power." className="text-blue" />
          </h2>
          <p>
            No jargon, no surprise costs. One project manager, one fixed price, and a system that starts paying you back
            from the very first sunrise.
          </p>
          <figure className="process__photo" data-cursor="Our crew">
            <img src="/images/installer.jpg" alt="Luma Nova installer mounting a solar module" loading="lazy" />
            <figcaption>
              <strong>120+</strong> certified installers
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
