import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** Celular/tablet (iOS e Android): dedo como ponteiro principal. */
export const isTouch = () => typeof window !== 'undefined' && matchMedia('(pointer: coarse)').matches;

// A barra de endereço do iOS/Android some e volta durante o scroll e dispara resize.
// Sem isto, cada vez recalcula todos os gatilhos e a página dá trancos.
ScrollTrigger.config({ ignoreMobileResize: true });

/**
 * Decisão do projeto: a experiência é sempre completa, no celular e no computador,
 * mesmo com "reduzir movimento" ligado no sistema.
 */
export function usePrefersReducedMotion() {
  return false;
}

let lenis: Lenis | null = null;
export const getLenis = () => lenis;

/** Lenis ligado ao ticker do GSAP para o ScrollTrigger ler o mesmo scroll. */
export function useSmoothScroll(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    if (import.meta.env.DEV) (window as unknown as { __lenis: Lenis }).__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (t: number) => lenis?.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis?.destroy();
      lenis = null;
    };
  }, [enabled]);
}

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: -72 });
  else el.scrollIntoView({ behavior: 'auto', block: 'start' });
}

export { gsap, ScrollTrigger };
