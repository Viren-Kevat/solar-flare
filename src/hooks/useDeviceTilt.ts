import { useEffect } from 'react';
import { motion } from '../three/store';

type IOSOrientationEvent = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<'granted' | 'denied'> };

/**
 * On touch devices, drives the shared parallax inputs (motion.mouseX/Y) from the gyroscope.
 * iOS needs permission from a user gesture, so it is requested on the first tap.
 */
export function useDeviceTilt() {
  useEffect(() => {
    if (!window.matchMedia('(pointer: coarse)').matches || !('DeviceOrientationEvent' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let baseBeta: number | null = null;
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      if (baseBeta === null) baseBeta = e.beta; // the angle the phone is held at becomes neutral
      const clamp = (v: number) => Math.max(-1, Math.min(1, v));
      motion.mouseX = clamp(e.gamma / 30);
      motion.mouseY = clamp((e.beta - baseBeta) / 30);
    };

    const Orientation = DeviceOrientationEvent as IOSOrientationEvent;
    const start = () => window.addEventListener('deviceorientation', onTilt);

    if (typeof Orientation.requestPermission === 'function') {
      const ask = () => {
        Orientation.requestPermission!()
          .then((r) => r === 'granted' && start())
          .catch(() => undefined);
        window.removeEventListener('touchend', ask);
      };
      window.addEventListener('touchend', ask, { once: true });
      return () => {
        window.removeEventListener('touchend', ask);
        window.removeEventListener('deviceorientation', onTilt);
      };
    }

    start();
    return () => window.removeEventListener('deviceorientation', onTilt);
  }, []);
}
