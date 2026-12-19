import { RefObject, useEffect, useState } from 'react';

/** True while the element is within (or near) the viewport. Used to pause WebGL loops off-screen. */
export function useInView<T extends Element>(ref: RefObject<T>, rootMargin = '150px') {
  const [inView, setInView] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin]);
  return inView;
}
