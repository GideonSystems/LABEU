import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { gsap, ScrollTrigger, getLenis, isTouch } from './motion';

/**
 * Prende a seção na tela e converte a rolagem vertical em deslocamento horizontal da fileira:
 * cada pixel rolado move a fileira `speed` pixels para a esquerda. Ao chegar no último card, a página segue.
 * Com enabled=false fica o carrossel nativo com rolagem lateral.
 */
export function useScrollRail(
  section: RefObject<HTMLElement>,
  rail: RefObject<HTMLElement>,
  enabled: boolean,
  /** quantos px a fileira anda por px rolado */
  speed = 1,
) {
  // No toque a fileira anda mais devagar (mais rolagem por card) e com leve suavização,
  // para não grudar no dedo nem disparar com o embalo do scroll nativo.
  const pace = isTouch() ? speed * 0.6 : speed;
  const st = useRef<ScrollTrigger | null>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    const sec = section.current;
    const el = rail.current;
    if (!enabled || !sec || !el) return;
    // marca antes de criar o gatilho: o pin mede a seção já com o layout de "presa"
    sec.setAttribute('data-pinned', '');
    setPinned(true);
    const distance = () => Math.max(0, el.scrollWidth - el.clientWidth);

    const ctx = gsap.context(() => {
      const tween = gsap.to(el, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: sec,
          pin: true,
          scrub: isTouch() ? 0.6 : true,
          // se a seção for mais alta que a tela, prende pelo pé para os textos dos cards ficarem visíveis
          start: () => (sec.offsetHeight > window.innerHeight ? 'bottom bottom' : 'top top'),
          end: () => `+=${distance() / pace}`,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            const p = self.progress;
            setEdge((e) => (e.start === p < 0.01 && e.end === p > 0.99 ? e : { start: p < 0.01, end: p > 0.99 }));
          },
        },
      });
      st.current = tween.scrollTrigger ?? null;
    }, sec);

    // a largura da fileira muda (fontes, tela): recalcula, agrupando as mudanças
    let timer = 0;
    let lastW = el.scrollWidth;
    const ro = new ResizeObserver(() => {
      if (el.scrollWidth === lastW) return;
      lastW = el.scrollWidth;
      clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 200);
    });
    ro.observe(el);
    return () => {
      clearTimeout(timer);
      ro.disconnect();
      ctx.revert();
      sec.removeAttribute('data-pinned');
      st.current = null;
      setPinned(false);
    };
  }, [section, rail, enabled, pace]);

  const step = useCallback(
    (dir: 1 | -1 | 'start' | 'end') => {
      const el = rail.current;
      if (!el) return;
      const card = el.querySelector('li');
      const w = card ? card.getBoundingClientRect().width + 20 : el.clientWidth * 0.8;
      const t = st.current;
      if (t) {
        const to =
          dir === 'start' ? t.start : dir === 'end' ? t.end : Math.min(t.end, Math.max(t.start, window.scrollY + (dir * w) / pace));
        const lenis = getLenis();
        if (lenis) lenis.scrollTo(to, { duration: 0.9 });
        else window.scrollTo({ top: to });
        return;
      }
      if (dir === 'start') el.scrollTo({ left: 0 });
      else if (dir === 'end') el.scrollTo({ left: el.scrollWidth });
      else el.scrollBy({ left: dir * w });
    },
    [rail, pace],
  );

  // modo nativo: bordas pela posição da rolagem lateral
  const onNativeScroll = useCallback(() => {
    const el = rail.current;
    if (!el || st.current) return;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  }, [rail]);

  const onKey = useCallback(
    (e: React.KeyboardEvent) => {
      const map: Record<string, 1 | -1 | 'start' | 'end'> = { ArrowRight: 1, ArrowLeft: -1, Home: 'start', End: 'end' };
      const d = map[e.key];
      if (d === undefined) return;
      e.preventDefault();
      step(d);
    },
    [step],
  );

  return { pinned, edge, step, onKey, onNativeScroll };
}
