import { useRef, useState } from 'react';
import { AnimatePresence, motion, useAnimationControls, useMotionValue, useSpring } from 'motion/react';
import { usePrefersReducedMotion } from '../lib/motion';
import s from './Mascot.module.css';

const LAUNCH = 'https://www.instagram.com/labeu_unigranrio/p/DSgHXUKDb6D/';
const LINES = ['Oi! Que bom te ver por aqui.', 'Essa toxina tem muita expressão!', 'Científica, delicada e poderosa.', 'Me acompanhe nos stories!'];

export default function Mascot() {
  const reduced = usePrefersReducedMotion();
  const art = useRef<HTMLDivElement>(null);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const tx = useSpring(rx, { stiffness: 140, damping: 12 });
  const ty = useSpring(ry, { stiffness: 140, damping: 12 });
  const hop = useAnimationControls();
  const [line, setLine] = useState(-1);

  // ela olha (inclina) para onde o ponteiro está
  const onMove = (e: React.PointerEvent) => {
    if (reduced || !art.current) return;
    const r = art.current.getBoundingClientRect();
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 30);
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * 20);
  };
  const reset = () => {
    rx.set(0);
    ry.set(0);
  };
  const poke = () => {
    setLine((n) => (n + 1) % LINES.length);
    if (!reduced) hop.start({ y: [0, -40, 0], scale: [1, 1.06, 0.95, 1], rotate: [0, -6, 6, 0], transition: { duration: 0.65 } });
  };

  return (
    <section id="tina" className={s.section} aria-labelledby="tina-title" onPointerMove={onMove} onPointerLeave={reset}>
      <div className={`wrap ${s.grid}`}>
        <div className={s.art} ref={art}>
          <motion.button
            type="button"
            className={s.poke}
            onClick={poke}
            animate={hop}
            style={{ rotateX: tx, rotateY: ty }}
            aria-label="Tocar na Tina"
          >
            <img
              src="/media/tina.webp"
              alt="Tina Etlas: um frasco de toxina botulínica sorridente, com tampa laranja, acenando e segurando uma seringa"
              width={402}
              height={440}
              className={reduced ? undefined : s.float}
            />
          </motion.button>
          <AnimatePresence mode="wait">
            {line >= 0 && (
              <motion.p
                key={line}
                className={s.say}
                initial={{ opacity: 0, y: 10, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8 }}
                role="status"
              >
                {LINES[line]}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <div className={s.copy}>
          <h2 id="tina-title" className="display">
            Conheça <br />a Tina <em>Etlas</em>
          </h2>
          <p className={s.launch}>Mascote oficial desde 20 de dezembro de 2025</p>
          <ul className={s.traits}>
            <li>Científica</li>
            <li>Delicada</li>
            <li>Poderosa</li>
          </ul>
          <p className={s.body}>
            Chegou para deixar a LABEU mais leve, didática e divertida. Apaixonada por estética, conhecimento e
            prática clínica, a Tina aparece nos posts do feed, nos stories interativos, em conteúdos educativos, dicas e
            curiosidades. Ela também está passeando por este site: toque nela.
          </p>
          <a className="btn btn--ghost" href={LAUNCH} target="_blank" rel="noreferrer">
            Ver o post de lançamento
          </a>
        </div>
      </div>
    </section>
  );
}
