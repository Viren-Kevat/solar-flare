/** Mutable, non-reactive state shared between DOM logic and WebGL frame loops. */
export const motion = {
  intro: 0, // 0..1 hero entrance (tweened after the loader)
  hero: 0, // 0..1 scroll progress through the hero
  panel: 0, // 0..1 scroll progress through the technology section
  mouseX: 0, // -1..1 (mouse on desktop, device tilt on phones)
  mouseY: 0, // -1..1
  spin: 0, // hero panel-ring angular velocity added by touch/mouse drag (rad/s)
  flare: 0, // 0..1 hero sun flare after a tap, decays in the frame loop
  panelDrag: 0, // extra yaw (rad) applied to the technology module by dragging
};

if (typeof window !== 'undefined') {
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return; // phones use device tilt instead
      motion.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      motion.mouseY = (e.clientY / window.innerHeight) * 2 - 1;
    },
    { passive: true },
  );
}

export const isMobile = () => typeof window !== 'undefined' && window.innerWidth < 768;

/** Phones and tablets: skip post-processing, lower pixel density and geometry detail. */
export const lowPower = () =>
  typeof window !== 'undefined' && (window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 900);
