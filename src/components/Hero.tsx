import { useEffect, useRef, useState } from 'react';
import { motion, useInView, animate } from 'motion/react';
import { usePrefersReducedMotion } from '../lib/motion';
import { profile, marqueeWords } from '../data/content';
import LogoSeal from './LogoSeal';
import { scrollToId } from '../lib/motion';
import s from './Hero.module.css';

function Counter({ to, label }: { to: number; label: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduced = usePrefersReducedMotion();
  const [n, setN] = useState(reduced ? to : 0);
  useEffect(() => {
    if (!inView || reduced) return setN(to);
    const c = animate(0, to, { duration: 1.6, delay: 0.6, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [inView, reduced, to]);
  return (
    <li className={s.stat}>
      <span ref={ref} className={s.num} aria-hidden="true">{n.toLocaleString('pt-BR')}</span>
      <span className="sr-only">{to.toLocaleString('pt-BR')}</span>
      <span className={s.label}>{label}</span>
    </li>
  );
}

const fade = (delay: number) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] as const },
});

export default function Hero() {
  return (
    <section id="topo" className={s.hero} aria-labelledby="hero-title">
      <div className={`wrap ${s.stage}`}>
        <motion.h1 id="hero-title" className={s.title} {...fade(2.2)}>
          <span className="sr-only">LABEU, </span>
          Liga Acadêmica de <em>Biomedicina Estética</em>
        </motion.h1>

        <LogoSeal className={s.seal} />

        <motion.div className={s.side} {...fade(2.4)}>
          <p className={s.intro}>
            Ciência, prática e cuidado na UNIGRANRIO, contados pelas <span className={s.nowrap}>229 publicações</span> do
            nosso Instagram.
          </p>
          <a className="btn" href="#historia" onClick={(e) => { e.preventDefault(); scrollToId('historia'); }}>
            Ver a história
          </a>
        </motion.div>
      </div>

      <div className="wrap">
        <ul className={s.stats} aria-label="Números do perfil">
          <Counter to={profile.followers} label="seguidores" />
          <Counter to={profile.posts} label="publicações" />
          <Counter to={profile.reels} label="reels" />
          <Counter to={profile.highlights} label="destaques" />
        </ul>
      </div>

      <div className={s.marquee} aria-hidden="true">
        <div className={s.track}>
          {[0, 1].map((k) => (
            <span key={k} className={s.group}>
              {marqueeWords.map((w, i) => (
                <span key={w} className={i % 3 === 1 ? s.serif : undefined}>{w}</span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
