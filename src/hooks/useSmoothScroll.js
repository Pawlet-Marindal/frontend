import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import { usePrefs } from '../context/PrefsContext';

let activeLenis = null;
let lockCount = 0;

/** Hentikan sementara Lenis saat modal/drawer fullscreen terbuka agar scroll di dalamnya mulus. */
export function pauseSmoothScroll() {
  lockCount += 1;
  if (activeLenis) activeLenis.stop();
}

/** Aktifkan kembali Lenis setelah semua modal/drawer ditutup. */
export function resumeSmoothScroll() {
  lockCount = Math.max(0, lockCount - 1);
  if (lockCount === 0 && activeLenis) activeLenis.start();
}

/**
 * Mengaktifkan inersia smooth-scrolling bergaya Framer dengan Lenis.
 * Menghormati preferensi reduced-motion pengguna dan sistem OS.
 */
export function useSmoothScroll() {
  const { prefs } = usePrefs();
  const { pathname } = useLocation();

  useEffect(() => {
    const prefersReduced =
      prefs.reduceMotion ||
      (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    if (prefersReduced) {
      activeLenis = null;
      return undefined;
    }

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
      wheelMultiplier: 0.95,
    });

    activeLenis = lenis;
    if (lockCount > 0) lenis.stop();

    let rafId = 0;
    const raf = (time) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (activeLenis === lenis) activeLenis = null;
      lenis.destroy();
    };
  }, [prefs.reduceMotion]);

  useEffect(() => {
    if (activeLenis) {
      activeLenis.scrollTo(0, { immediate: true });
    } else if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
  }, [pathname]);
}
