import { RefObject, useEffect, useRef } from 'react';

/**
 * Horizontal drag on an element without blocking vertical page scroll (pair with CSS `touch-action: pan-y`).
 * `onDrag` receives the horizontal delta in px; `onRelease` the release velocity in px/ms.
 */
export function useHorizontalDrag<T extends HTMLElement>(
  ref: RefObject<T>,
  onDrag: (dx: number) => void,
  onRelease?: (velocity: number) => void,
) {
  const handlers = useRef({ onDrag, onRelease });
  handlers.current = { onDrag, onRelease };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let active = false;
    let lastX = 0;
    let lastT = 0;
    let velocity = 0;

    const down = (e: PointerEvent) => {
      // controls inside the stage (sliders, buttons) keep their own gestures
      if ((e.target as HTMLElement).closest('input, button, a, select, textarea')) return;
      active = true;
      lastX = e.clientX;
      lastT = performance.now();
      velocity = 0;
    };
    const move = (e: PointerEvent) => {
      if (!active) return;
      const now = performance.now();
      const dx = e.clientX - lastX;
      velocity = dx / Math.max(1, now - lastT);
      lastX = e.clientX;
      lastT = now;
      handlers.current.onDrag(dx);
    };
    const up = () => {
      if (!active) return;
      active = false;
      handlers.current.onRelease?.(velocity);
    };

    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [ref]);
}
