import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import LoaderScene from '../three/LoaderScene';
import { Logo } from './ui';

const PRELOAD = [
  '/images/ln-mark.png',
  '/images/ln-wordmark-white.png',
  '/images/rooftop-home.jpg',
  '/images/rooftop-commercial.jpg',
  '/images/farm-aerial.jpg',
  '/images/installer.jpg',
];

const PHASES = ['Waking the sun', 'Aligning the panels', 'Catching photons', 'Powering up'];

const loadImage = (src: string) =>
  new Promise<void>((res) => {
    const img = new Image();
    img.onload = img.onerror = () => res();
    img.src = src;
  });

type Props = { onDone: () => void; onExit: () => void };

/** Intro: a dormant 3D sun that ignites as assets load, then flares into the hero. */
export default function Loader({ onDone, onExit }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const bright = useRef(0.04);
  const zoom = useRef(0);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const counter = { v: 0 };
    let cancelled = false;
    const update = () => {
      setCount(Math.round(counter.v));
      bright.current = 0.04 + (counter.v / 100) * 0.96;
    };

    const ctx = gsap.context(() => {
      gsap.from('.loader__ui > *', { opacity: 0, y: 16, stagger: 0.1, duration: 1.2, ease: 'expo.out', delay: 0.2 });
    }, root);

    const first = gsap.to(counter, { v: 80, duration: 2.2, ease: 'power1.inOut', onUpdate: update });

    Promise.all([...PRELOAD.map(loadImage), document.fonts?.ready ?? Promise.resolve()]).then(() => {
      if (cancelled) return;
      gsap.to(counter, {
        v: 100,
        duration: 0.8,
        delay: Math.max(0, first.duration() - first.time()) * 0.5,
        ease: 'power2.inOut',
        onStart: () => {
          first.kill();
        },
        onUpdate: update,
        onComplete: () => {
          if (cancelled || !root.current) return;
          const q = gsap.utils.selector(root);
          gsap
            .timeline()
            .to(q('.loader__ui'), { opacity: 0, duration: 0.5, ease: 'power2.in' }, 0)
            .to(bright, { current: 1.8, duration: 1.0, ease: 'power2.in' }, 0)
            .to(zoom, { current: 1, duration: 1.15, ease: 'power3.in' }, 0)
            .to(q('.loader__flash'), { opacity: 1, duration: 0.4, ease: 'power2.in' }, 0.8)
            .add(onDone)
            .to(root.current, { opacity: 0, duration: 1, ease: 'power2.out' }, '+=0.05')
            .add(onExit);
        },
      });
    });

    return () => {
      cancelled = true;
      first.kill();
      ctx.revert();
    };
  }, [onDone, onExit]);

  const phase = PHASES[Math.min(PHASES.length - 1, Math.floor(count / 26))];

  return (
    <div className="loader" ref={root} aria-hidden="true">
      <div className="loader__scene">
        <LoaderScene bright={bright} zoom={zoom} />
      </div>
      <div className="loader__ui">
        <div className="loader__logo">
          <Logo tone="dark" />
        </div>
        <p className="loader__place">Solar Energy · Ahmedabad</p>
        <div className="loader__status">
          <span className="loader__phase">{phase}</span>
          <span className="loader__count">
            {count}
            <small>%</small>
          </span>
        </div>
        <div className="loader__track">
          <span style={{ transform: `scaleX(${count / 100})` }} />
        </div>
      </div>
      <div className="loader__flash" />
    </div>
  );
}
