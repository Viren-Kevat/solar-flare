import { useCallback, useEffect, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import { useDeviceTilt } from './hooks/useDeviceTilt';
import { useScrollSkew } from './hooks/useScrollSkew';
import Loader from './components/Loader';
import Cursor from './components/Cursor';
import Nav from './components/Nav';
import Hero from './components/Hero';
import Marquee from './components/Marquee';
import Manifesto from './components/Manifesto';
import Services from './components/Services';
import Technology from './components/Technology';
import Stats from './components/Stats';
import Calculator from './components/Calculator';
import RoofDesigner from './components/RoofDesigner';
import Projects from './components/Projects';
import Process from './components/Process';
import Contact from './components/Contact';
import Footer from './components/Footer';

export default function App() {
  const [ready, setReady] = useState(false);
  const [loaderGone, setLoaderGone] = useState(false);
  const onLoaded = useCallback(() => setReady(true), []);
  const onLoaderExit = useCallback(() => setLoaderGone(true), []);
  useSmoothScroll(ready);
  useDeviceTilt();
  useScrollSkew();

  useEffect(() => {
    // Images load lazily and change layout heights; keep trigger positions accurate.
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    const bar = gsap.fromTo(
      '.progress__bar',
      { scaleX: 0 },
      { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } },
    );
    return () => {
      window.removeEventListener('load', refresh);
      bar.scrollTrigger?.kill();
      bar.kill();
    };
  }, []);

  return (
    <>
      {!loaderGone && <Loader onDone={onLoaded} onExit={onLoaderExit} />}
      <Cursor />
      <div className="progress" aria-hidden="true">
        <span className="progress__bar" />
      </div>
      <Nav ready={ready} />
      <main>
        <Hero ready={ready} />
        <Marquee />
        <Manifesto />
        <Services />
        <Technology />
        <Stats />
        <Calculator />
        <RoofDesigner />
        <Projects />
        <Process />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
