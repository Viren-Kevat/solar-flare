import { useEffect, useRef, useState } from 'react';

type Particle = { x: number; y: number; vx: number; vy: number; life: number; max: number; r: number; c: string };

/* brand palette: yellow-led sparkle with blue, green and white flecks */
const COLORS = ['#FFEC3D', '#FFEC3D', '#FFEC3D', '#046CC0', '#00BE62', '#FFFFFF'];

/** Keeps the native cursor and adds a fading sparkle trail behind the mouse or a finger swipe. Taps burst. */
export default function Cursor() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [enabled] = useState(
    () => typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    if (!enabled || !canvas.current) return;

    const cv = canvas.current;
    const ctx = cv.getContext('2d')!;
    const touch = window.matchMedia('(pointer: coarse)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, touch ? 1.5 : 2);
    const maxParticles = touch ? 90 : 240;
    const resize = () => {
      cv.width = window.innerWidth * dpr;
      cv.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const particles: Particle[] = [];
    let lastX = -1;
    let lastY = -1;
    let raf = 0;
    let running = false;
    let prev = performance.now();
    // the loop sleeps when no sparkles are alive, so an idle page costs nothing
    const wake = () => {
      if (running) return;
      running = true;
      prev = performance.now();
      raf = requestAnimationFrame(loop);
    };

    const emit = (x: number, y: number, n: number, burst = false) => {
      for (let i = 0; i < n; i++) {
        const a = burst ? (i / n) * Math.PI * 2 : Math.random() * Math.PI * 2;
        const v = burst ? 2.4 + Math.random() * 1.2 : 0.15 + Math.random() * 0.45;
        particles.push({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v + (burst ? 0 : 0.25),
          life: 0,
          max: burst ? 650 : 550 + Math.random() * 450,
          r: burst ? 2 : 0.8 + Math.random() * 1.7,
          c: COLORS[(Math.random() * COLORS.length) | 0],
        });
      }
      if (particles.length > maxParticles) particles.splice(0, particles.length - maxParticles);
      wake();
    };

    const trail = (x: number, y: number) => {
      if (lastX >= 0) {
        const d = Math.hypot(x - lastX, y - lastY);
        const n = Math.min(touch ? 2 : 4, Math.floor(d / (touch ? 14 : 8)));
        for (let i = 0; i < n; i++) {
          const t = (i + 1) / (n + 1);
          emit(lastX + (x - lastX) * t, lastY + (y - lastY) * t, 1);
        }
      }
      lastX = x;
      lastY = y;
    };
    // mouse: pointer events. touch: touch events, which keep firing while the page scrolls.
    const move = (e: PointerEvent) => e.pointerType === 'mouse' && trail(e.clientX, e.clientY);
    const down = (e: PointerEvent) => e.pointerType === 'mouse' && emit(e.clientX, e.clientY, 12, true);
    const touchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      lastX = t.clientX;
      lastY = t.clientY;
      emit(t.clientX, t.clientY, 10, true);
    };
    const touchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) trail(t.clientX, t.clientY);
    };

    const drawStar = (x: number, y: number, r: number) => {
      // four-point sparkle
      ctx.beginPath();
      ctx.moveTo(x, y - r * 2.2);
      ctx.quadraticCurveTo(x, y, x + r * 2.2, y);
      ctx.quadraticCurveTo(x, y, x, y + r * 2.2);
      ctx.quadraticCurveTo(x, y, x - r * 2.2, y);
      ctx.quadraticCurveTo(x, y, x, y - r * 2.2);
      ctx.fill();
    };

    function loop(now: number) {
      const dt = Math.min(48, now - prev);
      prev = now;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += dt;
        if (p.life >= p.max) {
          particles.splice(i, 1);
          continue;
        }
        const k = 1 - p.life / p.max;
        p.x += p.vx * (dt / 16);
        p.y += p.vy * (dt / 16);
        p.vx *= 0.96;
        p.vy *= 0.96;
        ctx.globalAlpha = k;
        ctx.fillStyle = p.c;
        const r = p.r * (0.4 + k * 0.6);
        if (p.r > 1.6) drawStar(p.x, p.y, r);
        else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      if (particles.length) raf = requestAnimationFrame(loop);
      else running = false;
    }

    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', down);
    window.addEventListener('touchstart', touchStart, { passive: true });
    window.addEventListener('touchmove', touchMove, { passive: true });
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('touchstart', touchStart);
      window.removeEventListener('touchmove', touchMove);
      window.removeEventListener('resize', resize);
    };
  }, [enabled]);

  if (!enabled) return null;
  return <canvas ref={canvas} className="cursor-trail" aria-hidden="true" />;
}
