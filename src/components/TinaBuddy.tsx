import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useAnimationControls,
  useMotionValue,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react';
import { usePrefersReducedMotion } from '../lib/motion';
import s from './TinaBuddy.module.css';

/**
 * Tina Etlas, a mascote, passeando pelo site.
 * - Mouse: segue o cursor de longe, com atraso; quando o cursor chega perto ela para, para você poder clicar.
 * - Toque: um toque na página faz ela pular até perto do dedo; dá para arrastá-la.
 * - Clique ou toque nela: pulinho, coraçõezinhos e uma dica.
 * - Comenta cada seção quando ela chega ao centro da tela.
 * - Some quando a seção dela (#tina) está na tela: ela "volta para casa".
 */

const SECTION_TIPS: Record<string, string> = {
  topo: 'Oi! Eu sou a Tina Etlas, mascote da LABEU.',
  historia: 'Role devagar: a história da liga tem seis capítulos.',
  eventos: typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches
    ? 'Continue rolando: os eventos passam de lado.'
    : 'Use as setas para passear pelos eventos.',
  destaques: 'Escolha um destaque e eu filtro o arquivo pra você.',
  ciencia: 'Técnica explicada, Ativo da semana, Papers... ciência no feed!',
  arquivo: 'São 229 publicações. Experimente buscar "toxina".',
  participe: 'Vem fazer parte da liga!',
};
const TAP_TIPS = [
  'Essa toxina tem muita expressão!',
  'Científica, delicada e poderosa.',
  'Protetor solar todo dia, viu?',
  'Anatomia é o primeiro passo.',
  'Me arraste por aí!',
];
const HEARTS = ['#F4731B', '#EC4C8A', '#F7A35C', '#EC4C8A', '#F4731B', '#B48A3C'];

const KEEP_AWAY = 130; // distância que ela mantém do cursor
const STORE = 'labeu-tina-oculta';

export default function TinaBuddy() {
  const reduced = usePrefersReducedMotion();
  const [hidden, setHidden] = useState(() => typeof localStorage !== 'undefined' && localStorage.getItem(STORE) === '1');
  const [home, setHome] = useState(false); // seção da Tina visível
  const [tip, setTip] = useState<string | null>(null);
  const [flip, setFlip] = useState(false);
  const [burst, setBurst] = useState(0);
  const tapIndex = useRef(0);
  const tipTimer = useRef<number>(0);
  const size = useRef(96);

  // posição (canto superior esquerdo do corpo), com mola
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 55, damping: 13, mass: 0.9 });
  const sy = useSpring(y, { stiffness: 55, damping: 13, mass: 0.9 });
  const vx = useVelocity(sx);
  const lean = useTransform(vx, [-1400, 0, 1400], [-16, 0, 16]);
  const hop = useAnimationControls();
  const dragging = useRef<{ id: number; dx: number; dy: number; moved: boolean; sx: number; sy: number } | null>(null);

  const clamp = useCallback((px: number, py: number) => {
    const m = 8;
    return [
      Math.min(window.innerWidth - size.current - m, Math.max(m, px)),
      Math.min(window.innerHeight - size.current - m, Math.max(m + 56, py)),
    ] as const;
  }, []);

  const moveTo = useCallback(
    (px: number, py: number) => {
      const [cx, cy] = clamp(px, py);
      if (Math.abs(cx - x.get()) > 4) setFlip(cx < x.get());
      x.set(cx);
      y.set(cy);
    },
    [clamp, x, y],
  );

  const say = useCallback((text: string, ms = 4200) => {
    setTip(text);
    window.clearTimeout(tipTimer.current);
    tipTimer.current = window.setTimeout(() => setTip(null), ms);
  }, []);

  // posição inicial: canto inferior direito
  useEffect(() => {
    const place = () => {
      size.current = window.innerWidth < 640 ? 72 : 96;
      const [cx, cy] = clamp(window.innerWidth - size.current - 20, window.innerHeight - size.current * 1.15 - 20);
      x.jump(cx);
      y.jump(cy);
      sx.jump(cx);
      sy.jump(cy);
    };
    place();
    const onResize = () => moveTo(x.get(), y.get());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [clamp, moveTo, sx, sy, x, y]);

  // segue o mouse
  useEffect(() => {
    if (reduced || hidden) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || dragging.current) return;
      const half = size.current / 2;
      const cx = x.get() + half;
      const cy = y.get() + half;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      setFlip(dx < 0);
      if (dist < KEEP_AWAY) return; // perto: fica parada para ser clicada
      const k = (dist - KEEP_AWAY) / dist;
      moveTo(cx + dx * k - half, cy + dy * k - half);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reduced, hidden, moveTo, x, y]);

  // toque na página: pula até perto do dedo (sem atrapalhar links e botões)
  useEffect(() => {
    if (hidden) return;
    const onTap = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' || dragging.current) return;
      const t = e.target as HTMLElement;
      if (t.closest('a, button, input, select, textarea, label, [data-tina]')) return;
      const half = size.current / 2;
      const side = e.clientX > window.innerWidth / 2 ? -1 : 1;
      moveTo(e.clientX + side * (half + 24) - half, e.clientY - size.current - 16);
      if (!reduced) hop.start({ y: [0, -26, 0], transition: { duration: 0.5, ease: 'easeOut' } });
    };
    window.addEventListener('pointerup', onTap);
    return () => window.removeEventListener('pointerup', onTap);
  }, [hidden, reduced, moveTo, hop]);

  // dicas por seção + "voltar para casa" na seção da Tina
  useEffect(() => {
    const ids = [...Object.keys(SECTION_TIPS), 'tina'];
    const seen = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const id = e.target.id;
          setHome(id === 'tina');
          if (id !== 'tina' && !seen.has(id)) {
            seen.add(id);
            window.setTimeout(() => say(SECTION_TIPS[id]), id === 'topo' ? 3000 : 300);
          }
        }
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [say]);

  const react = () => {
    say(TAP_TIPS[tapIndex.current++ % TAP_TIPS.length]);
    setBurst((n) => n + 1);
    if (!reduced) hop.start({ y: [0, -34, 0], rotate: [0, -10, 10, 0], scale: [1, 1.08, 0.94, 1], transition: { duration: 0.6 } });
  };

  // arrastar (mouse ou toque); um toque sem arrastar conta como clique
  const onDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragging.current = { id: e.pointerId, dx: e.clientX - x.get(), dy: e.clientY - y.get(), moved: false, sx: e.clientX, sy: e.clientY };
  };
  const onDrag = (e: React.PointerEvent) => {
    const d = dragging.current;
    if (!d || d.id !== e.pointerId) return;
    if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 6) d.moved = true;
    if (d.moved) moveTo(e.clientX - d.dx, e.clientY - d.dy);
  };
  const onUp = (e: React.PointerEvent) => {
    e.stopPropagation();
    const d = dragging.current;
    dragging.current = null;
    if (d && !d.moved) react();
  };

  const toggle = (v: boolean) => {
    setHidden(v);
    localStorage.setItem(STORE, v ? '1' : '0');
    if (!v) say('Voltei!');
  };

  if (hidden) {
    return (
      <button type="button" className={s.recall} onClick={() => toggle(false)} data-tina>
        <img src="/media/tina.webp" alt="" width={36} height={39} />
        <span>Chamar a Tina</span>
      </button>
    );
  }

  return (
    <motion.div
      className={s.buddy}
      style={{ x: sx, y: sy, width: size.current }}
      animate={{ opacity: home ? 0 : 1, scale: home ? 0.4 : 1 }}
      transition={{ duration: 0.4 }}
      data-tina
      aria-hidden={home}
    >
      <AnimatePresence>
        {tip && !home && (
          <motion.p
            key={tip}
            className={`${s.bubble} ${(x.get() > window.innerWidth / 2) ? s.left : s.right}`}
            initial={{ opacity: 0, y: 8, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.95, transition: { duration: 0.2 } }}
            transition={{ type: 'spring', stiffness: 380, damping: 22 }}
            role="status"
          >
            {tip}
          </motion.p>
        )}
      </AnimatePresence>

      <motion.div style={{ rotate: reduced ? 0 : lean }}>
        <motion.button
          type="button"
          className={s.body}
          animate={hop}
          onPointerDown={onDown}
          onPointerMove={onDrag}
          onPointerUp={onUp}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              react();
            }
          }}
          aria-label="Tina Etlas, mascote da LABEU. Ative para ouvir uma dica."
          tabIndex={home ? -1 : 0}
        >
          <img
            src="/media/tina.webp"
            alt=""
            draggable={false}
            className={`${s.img} ${flip ? s.flip : ''} ${reduced ? '' : s.float}`}
          />
        </motion.button>
      </motion.div>

      {/* coraçõezinhos ao tocar */}
      <AnimatePresence>
        {burst > 0 &&
          HEARTS.map((c, i) => {
            const a = (i / HEARTS.length) * Math.PI * 2 - Math.PI / 2;
            return (
              <motion.span
                key={`${burst}-${i}`}
                className={s.heart}
                style={{ background: c }}
                initial={{ opacity: 1, x: 0, y: 0, scale: 0.4 }}
                animate={{ opacity: 0, x: Math.cos(a) * 70, y: Math.sin(a) * 70 - 20, scale: 1 }}
                transition={{ duration: 0.9, ease: 'easeOut' }}
                aria-hidden="true"
              />
            );
          })}
      </AnimatePresence>

      <button type="button" className={s.close} onClick={() => toggle(true)} aria-label="Esconder a Tina" tabIndex={home ? -1 : 0}>
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d="M2 2l8 8M10 2l-8 8" />
        </svg>
      </button>
    </motion.div>
  );
}
