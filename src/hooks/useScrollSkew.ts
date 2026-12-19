import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './useSmoothScroll';

/**
 * Publishes scroll velocity as the CSS custom property --skew (in deg, clamped) on <html>.
 * Image frames read it to lean with fast scrolling and settle when scrolling stops.
 */
export function useScrollSkew() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const root = document.documentElement;
    const proxy = { skew: 0 };
    const apply = () => root.style.setProperty('--skew', `${proxy.skew.toFixed(2)}deg`);
    const settle = gsap.quickTo(proxy, 'skew', { duration: 0.6, ease: 'power3', onUpdate: apply });
    const st = ScrollTrigger.create({
      onUpdate: (self) => {
        const v = gsap.utils.clamp(-5, 5, self.getVelocity() / -350);
        settle(v);
        gsap.delayedCall(0.12, () => settle(0));
      },
    });
    return () => {
      st.kill();
      root.style.removeProperty('--skew');
    };
  }, []);
}
