/** Light vibration tick on devices that support it (Android Chrome). Safely a no-op elsewhere. */
export function haptic(ms = 8) {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(ms);
    } catch {
      /* some browsers throw when vibration is blocked; ignore */
    }
  }
}
