import { useEffect, useMemo, useState, useId, useDeferredValue } from 'react';
import { usePlayerClick } from '../lib/player';
import { posts, formatDate, fold, foldedCaptions, type Post } from '../lib/posts';
import Thumb from './Thumb';
import s from './Archive.module.css';

const PAGE = 24;
const years = [...new Set(posts.map((p) => p.date.slice(0, 4)))].sort();
const categories = ['evento', 'aula', 'workshop', 'ciência', 'skincare', 'comunidade', 'institucional'] as const;
const index = posts.map((p, i) => `${fold(p.title)} ${foldedCaptions[i]} ${fold(p.tags.join(' '))}`);

type TypeFilter = 'all' | 'post' | 'reel';

export default function Archive({ query, onQuery }: { query: string; onQuery: (q: string) => void }) {
  const [type, setType] = useState<TypeFilter>('all');
  const [year, setYear] = useState('all');
  const [cat, setCat] = useState('all');
  const [shown, setShown] = useState(PAGE);
  const id = useId();
  const q = useDeferredValue(query);

  const results = useMemo(() => {
    const needle = fold(q.trim());
    return posts.filter(
      (p, i) =>
        (type === 'all' || p.type === type) &&
        (year === 'all' || p.date.startsWith(year)) &&
        (cat === 'all' || p.category === cat) &&
        (!needle || index[i].includes(needle)),
    );
  }, [q, type, year, cat]);

  useEffect(() => setShown(PAGE), [q, type, year, cat]);

  const reset = () => {
    onQuery('');
    setType('all');
    setYear('all');
    setCat('all');
  };
  const filtered = query || type !== 'all' || year !== 'all' || cat !== 'all';

  return (
    <section id="arquivo" className={s.section} aria-labelledby="arquivo-title">
      <div className="wrap">
        <h2 id="arquivo-title" className="display">
          Arquivo <em>completo</em>
        </h2>
        <p className="lede">Todas as {posts.length} publicações, de novembro de 2024 a dezembro de 2026.</p>

        <form className={s.controls} role="search" onSubmit={(e) => e.preventDefault()}>
          <div className={s.search}>
            <label htmlFor={`${id}-q`}>Buscar</label>
            <input
              id={`${id}-q`}
              type="search"
              value={query}
              onChange={(e) => onQuery(e.target.value)}
              placeholder="Ex.: toxina, Caxias, #skincare"
              autoComplete="off"
            />
          </div>

          <fieldset className={s.seg}>
            <legend>Formato</legend>
            {([['all', 'Todos'], ['post', 'Posts'], ['reel', 'Reels']] as const).map(([v, l]) => (
              <label key={v}>
                <input type="radio" name={`${id}-type`} value={v} checked={type === v} onChange={() => setType(v)} />
                <span>{l}</span>
              </label>
            ))}
          </fieldset>

          <div className={s.select}>
            <label htmlFor={`${id}-y`}>Ano</label>
            <select id={`${id}-y`} value={year} onChange={(e) => setYear(e.target.value)}>
              <option value="all">Todos</option>
              {years.map((y) => <option key={y}>{y}</option>)}
            </select>
          </div>

          <div className={s.select}>
            <label htmlFor={`${id}-c`}>Tema</label>
            <select id={`${id}-c`} value={cat} onChange={(e) => setCat(e.target.value)}>
              <option value="all">Todos</option>
              {categories.map((c) => <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>)}
            </select>
          </div>
        </form>

        <div className={s.status}>
          <p aria-live="polite" aria-atomic="true">
            <strong>{results.length}</strong> {results.length === 1 ? 'publicação' : 'publicações'}
            {filtered ? ' encontradas' : ''}
          </p>
          {filtered && (
            <button type="button" className={s.clear} onClick={reset}>Limpar filtros</button>
          )}
        </div>

        {results.length === 0 ? (
          <div className={s.empty}>
            <p>Nenhuma publicação com esses filtros.</p>
            <button type="button" className="btn" onClick={reset}>Ver todas as publicações</button>
          </div>
        ) : (
          <ul className={s.grid}>
            {results.slice(0, shown).map((p, i) => <Card key={p.id} post={p} i={i} />)}
          </ul>
        )}

        {shown < results.length && (
          <div className={s.more}>
            <button type="button" className="btn" onClick={() => setShown((n) => n + PAGE)}>
              Mostrar mais {Math.min(PAGE, results.length - shown)}
            </button>
            <p>
              {shown} de {results.length}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

function Card({ post: p, i }: { post: Post; i: number }) {
  const play = usePlayerClick();
  return (
    <li className={s.card}>
      <a href={p.url} target="_blank" rel="noreferrer" className={s.cardLink} onClick={play(p.url, p.title)}>
        <div className={s.thumb}>
          <Thumb src={p.thumb} title={p.title} variant={i} />
          {p.type === 'reel' && <span className={s.reel}>Reel</span>}
        </div>
        <p className={s.meta}>
          <time dateTime={p.date}>{formatDate(p.date)}</time>
          <span className={s.cat}>{p.category}</span>
        </p>
        <h3 className={s.title}>{p.title}</h3>
      </a>
    </li>
  );
}
