import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './useSmoothScroll';

const FRAMES = '.svc-card__media, .process__photo, .manifesto__pill, .proj-card__media';

/**
 * Publishes scroll velocity as --skew (deg, clamped) on the image frames only, so each frame update
 * restyles a handful of elements instead of the whole document.
 */
export function useScrollSkew() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const frames = gsap.utils.toArray<HTMLElement>(FRAMES);
    if (!frames.length) return;
    const proxy = { skew: 0 };
    let last = '';
    const apply = () => {
      const v = `${proxy.skew.toFixed(1)}deg`;
      if (v === last) return;
      last = v;
      frames.forEach((f) => f.style.setProperty('--skew', v));
    };
    const settle = gsap.quickTo(proxy, 'skew', { duration: 0.6, ease: 'power3', onUpdate: apply });
    let rest: gsap.core.Tween | null = null;
    const st = ScrollTrigger.create({
      onUpdate: (self) => {
        settle(gsap.utils.clamp(-4, 4, self.getVelocity() / -350));
        rest?.kill();
        rest = gsap.delayedCall(0.12, () => settle(0));
      },
    });
    return () => {
      st.kill();
      rest?.kill();
      frames.forEach((f) => f.style.removeProperty('--skew'));
    };
  }, []);
}
