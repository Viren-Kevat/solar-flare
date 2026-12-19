import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { SectionTag } from './ui';

const PROJECTS = [
  { title: 'Bopal Villa Rooftop', place: 'Ahmedabad', cap: '12 kWp', type: 'Residential', year: '2025', img: '/images/rooftop-home.jpg', saving: '₹1.4 L / yr' },
  { title: 'Sanand Auto-Components Plant', place: 'Sanand GIDC', cap: '1.2 MWp', type: 'Industrial', year: '2025', img: '/images/rooftop-commercial.jpg', saving: '₹1.1 Cr / yr' },
  { title: 'Kutch Solar Park', place: 'Kutch', cap: '25 MWp', type: 'Utility', year: '2024', img: '/images/farm-aerial.jpg', saving: '41 GWh / yr' },
  { title: 'Vadodara Agri-Solar Field', place: 'Vadodara', cap: '3.5 MWp', type: 'Ground mount', year: '2024', img: '/images/farm-wide.jpg', saving: '5.7 GWh / yr' },
  { title: 'Gandhinagar Campus', place: 'Gandhinagar', cap: '420 kWp', type: 'Institutional', year: '2023', img: '/images/field-panels.jpg', saving: '₹48 L / yr' },
];

export default function Projects() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', () => {
      const el = track.current!;
      const dist = () => el.scrollWidth - window.innerWidth;
      // size the section so the horizontal travel maps 1:1 to vertical scroll
      const setHeight = () => {
        if (root.current) root.current.style.height = `${dist() + window.innerHeight}px`;
      };
      setHeight();
      window.addEventListener('resize', setHeight);
      const tween = gsap.to(el, {
        x: () => -dist(),
        ease: 'none',
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });
      gsap.utils.toArray<HTMLElement>('.proj-card img').forEach((img) => {
        gsap.fromTo(
          img,
          { xPercent: -12 },
          {
            xPercent: 12,
            ease: 'none',
            scrollTrigger: {
              trigger: img.closest('.proj-card'),
              containerAnimation: tween,
              start: 'left right',
              end: 'right left',
              scrub: true,
            },
          },
        );
      });
      return () => {
        window.removeEventListener('resize', setHeight);
        if (root.current) root.current.style.height = '';
      };
    });
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.proj-card',
        { opacity: 0, y: 60 },
        { opacity: 1, y: 0, stagger: 0.1, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: root.current, start: 'top 70%' } },
      );
    }, root);
    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  return (
    <section id="projects" className="projects" ref={root}>
      <div className="projects__sticky">
        <div className="projects__track" ref={track}>
          <div className="projects__intro">
            <SectionTag index="05" light>
              Selected work
            </SectionTag>
            <h2 className="display display--light">
              Projects that <br />
              <span className="script text-sun projects__script">shine</span>
            </h2>
            <p>
              From villa rooftops to desert-scale parks, every Luma Nova plant is engineered for yield, safety and decades
              of uptime.
            </p>
            <span className="projects__hint">
              Scroll <i />
            </span>
          </div>
          {PROJECTS.map((p, i) => (
            <article className="proj-card" key={p.title} data-cursor="View">
              <div className="proj-card__media">
                <img src={p.img} alt={p.title} loading="lazy" />
                <span className="proj-card__tag">{p.type}</span>
              </div>
              <div className="proj-card__meta">
                <span className="proj-card__idx">0{i + 1}</span>
                <h3>{p.title}</h3>
                <dl>
                  <div>
                    <dt>Location</dt>
                    <dd>{p.place}</dd>
                  </div>
                  <div>
                    <dt>Capacity</dt>
                    <dd>{p.cap}</dd>
                  </div>
                  <div>
                    <dt>Impact</dt>
                    <dd>{p.saving}</dd>
                  </div>
                  <div>
                    <dt>Year</dt>
                    <dd>{p.year}</dd>
                  </div>
                </dl>
              </div>
            </article>
          ))}
          <div className="projects__end">
            <p className="display display--light">
              48 MW
              <br />
              <span className="text-sun">and counting.</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
