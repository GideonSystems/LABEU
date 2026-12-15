import { scienceSeries } from '../data/content';
import { usePlayerClick } from '../lib/player';
import { posts, formatDate } from '../lib/posts';
import s from './Science.module.css';

const series = scienceSeries.map((x) => ({ ...x, items: posts.filter((p) => x.match.test(p.caption)) }));

export default function Science() {
  const play = usePlayerClick();
  return (
    <section id="ciencia" className={s.section} aria-labelledby="ciencia-title">
      <div className="wrap">
        <h2 id="ciencia-title" className="display">
          Ciência <em>no feed</em>
        </h2>
        <p className="lede">Séries fixas que transformam artigos, ativos e técnicas em posts que dá para ler no intervalo da aula.</p>

        <ul className={s.list}>
          {series.map((x) => (
            <li key={x.name} className={s.row}>
              <h3 className={s.name}>{x.name}</h3>
              <div className={s.body}>
                <p>{x.text}</p>
                <p className={s.count}>
                  {x.items.length} {x.items.length === 1 ? 'publicação' : 'publicações'}
                </p>
                <ul className={s.links}>
                  {x.items.slice(0, 3).map((p) => (
                    <li key={p.id}>
                      <a href={p.url} target="_blank" rel="noreferrer" onClick={play(p.url, p.title)}>
                        <span className={s.date}>{formatDate(p.date)}</span>
                        <span className={s.ptitle}>{p.title}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
