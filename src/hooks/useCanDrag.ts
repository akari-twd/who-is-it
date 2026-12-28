import { useEffect, useState } from 'react';

/**
 * Returns true only on fine-pointer desktop devices (mouse/trackpad).
 * Disabling HTML5 `draggable` on touchscreens stops Android Chrome & Capacitor
 * WebView from intercepting vertical swipe gestures when scrolling.
 */
export function useCanDrag(): boolean {
  const [canDrag, setCanDrag] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const onChange = (e: MediaQueryListEvent) => setCanDrag(e.matches);
    setCanDrag(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return canDrag;
}
