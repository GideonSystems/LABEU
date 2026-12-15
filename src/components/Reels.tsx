import { useRef } from 'react';
import { usePrefersReducedMotion } from '../lib/motion';
import { useScrollRail } from '../lib/useScrollRail';
import { posts, formatDate } from '../lib/posts';
import { usePlayer } from '../lib/player';
import Thumb from './Thumb';
import s from './Reels.module.css';

const reels = posts.filter((p) => p.type === 'reel');

export default function Reels() {
  const { open } = usePlayer();
  const section = useRef<HTMLElement>(null);
  const rail = useRef<HTMLUListElement>(null);
  const reduced = usePrefersReducedMotion();
  const { pinned, edge, step, onKey, onNativeScroll } = useScrollRail(section, rail, !reduced, 1.8);

  return (
    <section id="reels" ref={section} className={s.section} aria-labelledby="reels-title">
      <div className={`wrap ${s.head}`}>
        <h2 id="reels-title" className="display">
          Reels <em>para assistir aqui</em>
        </h2>
        <p className="lede">Os {reels.length} reels da liga tocam com o player do Instagram, sem sair do site.</p>
        <div className={s.arrows}>
          <button type="button" className={s.arrow} onClick={() => step(-1)} disabled={edge.start} aria-label="Reels anteriores">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          <button type="button" className={s.arrow} onClick={() => step(1)} disabled={edge.end} aria-label="Próximos reels">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>
      </div>

      <ul ref={rail} className={s.rail} onScroll={onNativeScroll} onKeyDown={onKey} tabIndex={-1} data-lenis-prevent-wheel={pinned ? undefined : ''}>
        {reels.map((r, i) => (
          <li key={r.id}>
            <button type="button" className={s.card} onClick={() => open({ url: r.url, title: r.title })}>
              <span className={s.media}>
                <Thumb src={r.thumb} title={r.title} variant={i} />
                <span className={s.play} aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                </span>
              </span>
              <span className={s.date}>{formatDate(r.date)}</span>
              <span className={s.title}>{r.title}</span>
              <span className="sr-only">: assistir reel</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
