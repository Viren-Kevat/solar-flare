/** Mutable, non-reactive state shared between DOM scroll logic and WebGL frame loops. */
export const motion = {
  intro: 0, // 0..1 hero entrance (tweened after the loader)
  hero: 0, // 0..1 scroll progress through the hero
  panel: 0, // 0..1 scroll progress through the technology section
  mouseX: 0, // -1..1
  mouseY: 0, // -1..1
};

if (typeof window !== 'undefined') {
  window.addEventListener(
    'pointermove',
    (e) => {
      motion.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      motion.mouseY = (e.clientY / window.innerHeight) * 2 - 1;
    },
    { passive: true },
  );
}

export const isMobile = () => typeof window !== 'undefined' && window.innerWidth < 768;
