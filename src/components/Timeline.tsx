import { useRef } from 'react';
import { usePrefersReducedMotion } from '../lib/motion';
import { useScrollRail } from '../lib/useScrollRail';
import { usePlayerClick } from '../lib/player';
import { events } from '../data/events';
import Thumb from './Thumb';
import s from './Timeline.module.css';

export default function Timeline() {
  const play = usePlayerClick();
  const section = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const reduced = usePrefersReducedMotion();
  const { pinned, edge, step, onKey, onNativeScroll } = useScrollRail(section, list, !reduced);

  return (
    <section id="eventos" ref={section} className={s.section} aria-labelledby="eventos-title">
      <div className={`wrap ${s.head}`}>
        <h2 id="eventos-title" className="display">
          Linha do tempo <em>de eventos</em>
        </h2>
        <p className="lede">De novembro de 2024 ao LABEU Awards: {events.length} marcos, do primeiro Biomed Transforma ao fim de 2026.</p>
        <div className={s.arrows}>
          <button className={s.arrow} onClick={() => step(-1)} disabled={edge.start} aria-label="Evento anterior">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          <button className={s.arrow} onClick={() => step(1)} disabled={edge.end} aria-label="Próximo evento">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>
      </div>

      <ol
        ref={list}
        className={s.rail}
        tabIndex={0}
        onScroll={onNativeScroll}
        onKeyDown={onKey}
        aria-label="Eventos em ordem cronológica. Use as setas do teclado para navegar."
        data-lenis-prevent-wheel={pinned ? undefined : ''}
      >
        {events.map((e, i) => (
          <li key={e.title} className={s.item}>
            <article className={s.card}>
              <p className={s.date}>{e.label}</p>
              <div className={s.media}>
                <Thumb src={e.thumb} title={e.title} variant={i} />
              </div>
              <h3 className={s.title}>{e.title}</h3>
              {e.place && <p className={s.place}>{e.place}</p>}
              <p className={s.detail}>{e.detail}</p>
              {e.url && (
                <a className={s.link} href={e.url} target="_blank" rel="noreferrer" onClick={play(e.url, e.title)}>
                  Ver aqui<span className="sr-only">: {e.title}</span>
                </a>
              )}
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}
