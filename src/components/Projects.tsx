import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { SectionTag } from './ui';

const PROJECTS = [
  { title: 'Bungalow Rooftop, Bopal', place: 'Ahmedabad', cap: '6 kWp', type: 'Residential', year: '2025', img: '/images/rooftop-home.jpg', saving: '₹62,000 / yr' },
  { title: 'Auto-Components Unit', place: 'Sanand GIDC', cap: '750 kWp', type: 'Industrial', year: '2025', img: '/images/rooftop-commercial.jpg', saving: '₹90 L / yr' },
  { title: 'Captive Ground-Mount Plant', place: 'Surendranagar', cap: '3 MWp', type: 'Captive', year: '2024', img: '/images/farm-aerial.jpg', saving: '4.9 GWh / yr' },
  { title: 'Dairy Cooperative Plant', place: 'Anand', cap: '400 kWp', type: 'Ground mount', year: '2024', img: '/images/farm-wide.jpg', saving: '620 MWh / yr' },
  { title: 'School Campus', place: 'Gandhinagar', cap: '120 kWp', type: 'Institutional', year: '2023', img: '/images/field-panels.jpg', saving: '₹13 L / yr' },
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
    // 3D tilt: each card turns towards the viewport centre as it travels (desktop scroll or mobile swipe)
    const frames = gsap.utils.toArray<HTMLElement>('.proj-card__media', root.current);
    let visible = false;
    let queued = false;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) schedule();
    });
    if (root.current) io.observe(root.current);
    const schedule = () => {
      if (!visible || queued) return;
      queued = true;
      requestAnimationFrame(tilt);
    };
    const tilt = () => {
      queued = false;
      const vw = window.innerWidth;
      frames.forEach((f) => {
        const r = f.getBoundingClientRect();
        const d = gsap.utils.clamp(-1, 1, (r.left + r.width / 2 - vw / 2) / (vw * 0.6));
        f.style.transform = `perspective(1000px) rotateY(${(-d * 16).toFixed(2)}deg) scale(${(1 - Math.abs(d) * 0.06).toFixed(3)}) skewY(var(--skew, 0deg))`;
      });
    };
    const trackEl = track.current;
    window.addEventListener('scroll', schedule, { passive: true });
    trackEl?.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.proj-card',
        { opacity: 0, y: 60 },
        { opacity: 1, y: 0, stagger: 0.1, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: root.current, start: 'top 70%' } },
      );
    }, root);
    return () => {
      window.removeEventListener('scroll', schedule);
      trackEl?.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      io.disconnect();
      mm.revert();
      ctx.revert();
    };
  }, []);

  return (
    <section id="projects" className="projects" ref={root}>
      <div className="projects__sticky">
        <div className="projects__track" ref={track}>
          <div className="projects__intro">
            <SectionTag index="06" light>
              Selected work
            </SectionTag>
            <h2 className="display display--light">
              Projects that <br />
              <span className="script text-sun projects__script">shine</span>
            </h2>
            <p>
              From bungalow rooftops to captive ground-mount plants, every Luma Nova system is engineered for yield, safety
              and decades of uptime.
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
              8.5 MWp
              <br />
              <span className="text-sun">and counting.</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
