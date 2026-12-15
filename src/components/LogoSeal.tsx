import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform, useMotionValue, useSpring } from 'motion/react';
import { usePrefersReducedMotion } from '../lib/motion';
import { FACE_PATH } from './sealPath';
import s from './LogoSeal.module.css';

/**
 * Selo da LABEU em SVG, montado em sequência:
 * 1. o aro dourado se desenha   2. a silhueta é traçada e preenchida
 * 3. o texto circular entra letra a letra   4. "L.A.B.E.U." cai no lugar
 * A montagem se repete a cada carregamento e sempre que o selo sai da tela e volta.
 * Depois: brilho dourado girando, anel laranja/rosa que gira com o scroll e leve inclinação com o ponteiro.
 */

const C = 300; // centro do viewBox 600x600
const TOP_TEXT = 'LIGA ACADÊMICA DE BIOMEDICINA ESTÉTICA - UNIGRANRIO';
const BOTTOM_TEXT = 'L.A.B.E.U.';
const ease = [0.22, 1, 0.36, 1] as const;

const R_TEXT = 214; // linha de base do texto de cima
const R_BOTTOM = 236; // linha de base de L.A.B.E.U. (letras crescem para dentro)
// círculo começando embaixo, sentido horário: o texto fica de pé por fora
const topArc = `M ${C} ${C + R_TEXT} A ${R_TEXT} ${R_TEXT} 0 1 1 ${C} ${C - R_TEXT} A ${R_TEXT} ${R_TEXT} 0 1 1 ${C} ${C + R_TEXT}`;
// meia-volta por baixo, da esquerda para a direita: o texto fica de pé por dentro
const bottomArc = `M ${C - R_BOTTOM} ${C} A ${R_BOTTOM} ${R_BOTTOM} 0 0 0 ${C + R_BOTTOM} ${C}`;
const topArcLen = R_TEXT * ((262 * Math.PI) / 180);

export default function LogoSeal({ className = '' }: { className?: string }) {
  const reduced = usePrefersReducedMotion();
  const box = useRef<HTMLDivElement>(null);

  // remonta a animação quando o selo volta à tela depois de ter saído
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (reduced || !box.current) return;
    let left = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio < 0.1) left = true;
        else if (left && e.intersectionRatio > 0.45) {
          left = false;
          setRun((n) => n + 1);
        }
      },
      { threshold: [0, 0.1, 0.45, 1] },
    );
    io.observe(box.current);
    return () => io.disconnect();
  }, [reduced]);

  // O texto de cima precisa caber exatamente no arco de 262°. O Safari ignora textLength
  // dentro de textPath, então medimos o texto já com a fonte carregada e ajustamos o corpo.
  const ring = useRef<SVGTextElement>(null);
  const [ringSize, setRingSize] = useState(30);
  useEffect(() => {
    let alive = true;
    const fit = () => {
      const el = ring.current;
      if (!el || !alive) return;
      const natural = el.getComputedTextLength() / ringSize; // comprimento por unidade de corpo
      if (natural > 0) setRingSize(Math.min(34, Math.max(20, topArcLen / natural)));
    };
    document.fonts?.ready.then(fit);
    fit();
    return () => {
      alive = false;
    };
    // mede uma vez por montagem; ringSize atual entra só como referência da medida
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  // anel de marca gira com o scroll
  const { scrollY } = useScroll();
  const spin = useTransform(scrollY, [0, 1400], [0, 240]);

  // inclinação com o ponteiro
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const tiltX = useSpring(rx, { stiffness: 120, damping: 14 });
  const tiltY = useSpring(ry, { stiffness: 120, damping: 14 });
  const onMove = (e: React.PointerEvent) => {
    if (reduced || e.pointerType !== 'mouse' || !box.current) return;
    const r = box.current.getBoundingClientRect();
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 14);
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * 14);
  };
  const onLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  // Cada letra que termina a entrada perde a animação e fica no estado final. Animação
  // terminada com fill "forwards" mantém uma camada no compositor para sempre: eram 61,
  // reenviadas a cada quadro, o que deixava o scroll do celular travado.
  const settle = (e: React.AnimationEvent<SVGSVGElement>) => {
    const el = e.target as SVGElement;
    if (el.tagName !== 'tspan') return;
    el.style.opacity = '1';
    el.style.animation = 'none';
  };

  const T = (delay: number, duration = 1) => (reduced ? { duration: 0 } : { delay, duration, ease });
  const chars = [...TOP_TEXT];
  const bottom = [...BOTTOM_TEXT];

  return (
    <div
      ref={box}
      className={`${s.seal} ${reduced ? s.still : ''} ${className}`}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      role="img"
      aria-label="Selo da LABEU: perfil feminino com seringa, dentro de um aro dourado com o texto Liga Acadêmica de Biomedicina Estética, UNIGRANRIO"
    >
      {/* anel de marca, fora do selo */}
      <motion.div
        key={`ring-${run}`}
        className={s.brandRing}
        style={{ rotate: reduced ? 0 : spin }}
        initial={reduced ? false : { opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={T(1.9, 1.2)}
        aria-hidden="true"
      />

      {/* inclinação 3D num invólucro: o selo (com sombra) e o reflexo giram juntos */}
      <motion.div key={`seal-${run}`} className={s.tilt} style={{ rotateX: tiltX, rotateY: tiltY }}>
      <svg viewBox="0 0 600 600" className={s.svg} aria-hidden="true" onAnimationEnd={settle}>
        <defs>
          <linearGradient id="seal-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#7d5a1e" />
            <stop offset="0.28" stopColor="#d6ad55" />
            <stop offset="0.5" stopColor="#f5e1a0" />
            <stop offset="0.72" stopColor="#b48a3c" />
            <stop offset="1" stopColor="#6f4f18" />
          </linearGradient>
          <path id="seal-top" d={topArc} />
          <path id="seal-bottom" d={bottomArc} />
        </defs>

        {/* disco */}
        <motion.circle
          cx={C}
          cy={C}
          r={262}
          fill="#fff"
          initial={reduced ? false : { scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={T(0, 0.9)}
          style={{ transformOrigin: '300px 300px' }}
        />

        {/* aro dourado se desenhando */}
        <motion.circle
          cx={C}
          cy={C}
          r={268}
          fill="none"
          stroke="url(#seal-gold)"
          strokeWidth={11}
          strokeLinecap="round"
          transform={`rotate(-90 ${C} ${C})`}
          initial={reduced ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={T(0.15, 1.5)}
        />

        {/* silhueta: contorno traçado, depois preenchida */}
        <g transform="translate(212 81) scale(0.25)">
          <motion.path
            d={FACE_PATH}
            fill="#1D1115"
            stroke="#1D1115"
            strokeWidth={6}
            initial={reduced ? false : { pathLength: 0, fillOpacity: 0 }}
            animate={{ pathLength: 1, fillOpacity: 1 }}
            transition={
              reduced
                ? { duration: 0 }
                : { pathLength: { delay: 0.5, duration: 1.6, ease }, fillOpacity: { delay: 1.6, duration: 0.8 } }
            }
          />
        </g>

        {/* texto circular, letra a letra */}
        <text ref={ring} className={s.ringText} fontSize={ringSize}>
          <textPath href="#seal-top" startOffset="50%" textAnchor="middle">
            {chars.map((c, i) => (
              <tspan key={i} className={s.char} style={{ animationDelay: `${1.0 + i * 0.022}s` }}>
                {c}
              </tspan>
            ))}
          </textPath>
        </text>

        {/* L.A.B.E.U. */}
        <text className={s.bottomText} fontSize={40} letterSpacing={7}>
          <textPath href="#seal-bottom" startOffset="50%" textAnchor="middle">
            {bottom.map((c, i) => (
              <tspan key={i} className={s.drop} style={{ animationDelay: `${2.1 + i * 0.07}s` }}>
                {c}
              </tspan>
            ))}
          </textPath>
        </text>
      </svg>

      {/* reflexo que percorre o aro: camada própria, a GPU gira sem repintar o selo e a sombra */}
      <svg viewBox="0 0 600 600" className={s.shine} aria-hidden="true">
        <defs>
          <linearGradient id="seal-shine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0.95" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <circle cx={C} cy={C} r={268} fill="none" stroke="url(#seal-shine)" strokeWidth={11} strokeDasharray="120 1564" />
      </svg>
      </motion.div>
    </div>
  );
}
