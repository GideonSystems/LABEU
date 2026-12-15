import { motion } from 'motion/react';
import { highlights } from '../data/content';
import { fold, foldedCaptions } from '../lib/posts';
import s from './Highlights.module.css';

const counted = highlights.map((h) => ({
  ...h,
  count: foldedCaptions.filter((c) => c.includes(fold(h.query))).length,
}));

export default function Highlights({ onPick }: { onPick: (q: string) => void }) {
  return (
    <section id="destaques" className={s.section} aria-labelledby="destaques-title">
      <div className="wrap">
        <h2 id="destaques-title" className="display">
          Destaques <em>do perfil</em>
        </h2>
        <p className="lede">As 10 coleções fixadas no Instagram. Escolha uma para ver as publicações relacionadas no arquivo.</p>

        <ul className={s.grid}>
          {counted.map((h, i) => (
            <motion.li
              key={h.name}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: '-10% 0px' }}
              transition={{ duration: 0.5, delay: (i % 5) * 0.06, ease: [0.34, 1.4, 0.64, 1] }}
            >
              <button className={s.item} onClick={() => onPick(h.query)}>
                <span className={s.ring} style={{ ['--a' as string]: `${i * 36}deg` }}>
                  <span className={s.inner}>{h.name}</span>
                </span>
                <span className={s.meta}>
                  {h.count} {h.count === 1 ? 'publicação' : 'publicações'}
                </span>
              </button>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
