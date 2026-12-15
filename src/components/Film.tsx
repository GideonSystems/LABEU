import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { chapters } from '../data/content';
import { ScrollTrigger, isTouch } from '../lib/motion';
import { FilmRenderer, loadSources } from '../lib/filmCanvas';
import s from './Film.module.css';

const N = chapters.length;
const pad = (n: number) => String(n).padStart(2, '0');

function ChapterCard({ i }: { i: number }) {
  const c = chapters[i];
  return (
    <div className={s.card}>
      <h3 className={`display ${s.title}`}>
        {c.title} <em>{c.accent}</em>
      </h3>
      <p className={s.text}>{c.text}</p>
      <ul className={s.facts}>
        {c.facts.map((f) => <li key={f}>{f}</li>)}
      </ul>
    </div>
  );
}

/** Versão sem movimento: capítulos empilhados, sem pin. */
function Stacked() {
  return (
    <section id="historia" className={s.stacked} aria-labelledby="film-title">
      <div className="wrap">
        <h2 id="film-title" className="display">A história <em>em seis capítulos</em></h2>
        <ol className={s.stackList}>
          {chapters.map((c, i) => (
            <li key={c.key} className={s.stackItem}>
              <span className={s.numeral} aria-hidden="true">{pad(i + 1)}</span>
              <ChapterCard i={i} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default function Film({ reduced }: { reduced: boolean }) {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const fills = useRef<(HTMLSpanElement | null)[]>([]);
  const row = useRef<HTMLDivElement>(null);
  const [chapter, setChapter] = useState(0);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (reduced || !section.current || !canvas.current) return;
    const mobile = window.matchMedia('(max-width: 767px)').matches;
    const renderer = new FilmRenderer(canvas.current, mobile);
    renderer.labels = chapters.map((c) => `${c.reelLabel}|media/reels/${c.reel}.mp4`);
    renderer.resize();

    let progress = 0;
    let shown = -1;
    let raf = 0;
    let visible = false;
    let disposed = false;

    loadSources(chapters.map((c) => c.reel), mobile).then((srcs) => {
      if (disposed) return srcs.forEach((x) => x?.dispose());
      renderer.sources = srcs;
      srcs[0]?.warm();
    });

    // No toque o scroll é nativo (sem Lenis): a imagem persegue a posição com uma interpolação
    // curta, o que tira o tremido do dedo sem atrasar a leitura. No computador o Lenis já suaviza.
    const ease = isTouch() ? 0.18 : 1;
    let drawn = progress;
    const paint = () => {
      drawn += (progress - drawn) * ease;
      if (mobile) {
        // onde começa o card do capítulo: o anel se encaixa acima dele
        const card = row.current?.lastElementChild as HTMLElement | null;
        const stage = section.current?.firstElementChild as HTMLElement | null;
        if (card && stage) renderer.band = card.getBoundingClientRect().top - stage.getBoundingClientRect().top;
      }
      if (Math.abs(progress - drawn) < 0.0004) drawn = progress;
      renderer.render(drawn, N);
      raf = visible ? requestAnimationFrame(paint) : 0;
    };

    const st = ScrollTrigger.create({
      trigger: section.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        progress = self.progress;
        const pos = progress * N;
        const idx = Math.min(N - 1, Math.floor(pos));
        fills.current.forEach((el, k) => {
          if (el) el.style.transform = `scaleX(${Math.min(1, Math.max(0, pos - k))})`;
        });
        if (idx !== shown) {
          shown = idx;
          setChapter(idx);
          renderer.sources[idx + 1]?.warm(); // pré-carrega o próximo capítulo
        }
      },
    });

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      setActive(visible);
      if (visible && !raf) raf = requestAnimationFrame(paint);
    });
    io.observe(section.current);

    // A barra de endereço do celular muda só a altura: não realoca o canvas por isso.
    let lastW = window.innerWidth;
    const onResize = () => {
      if (isTouch() && window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      renderer.resize();
      renderer.render(progress, N);
    };
    window.addEventListener('resize', onResize);
    document.fonts?.ready.then(() => {
      renderer.resize();
      renderer.render(drawn, N);
    });

    return () => {
      disposed = true;
      st.kill();
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      renderer.sources.forEach((x) => x?.dispose());
    };
  }, [reduced]);

  if (reduced) return <Stacked />;

  return (
    <section id="historia" ref={section} className={s.film} aria-labelledby="film-title">
      <div className={`${s.stage} ${active ? s.active : ''}`}>
        <canvas ref={canvas} className={s.canvas} aria-hidden="true" />

        <div className={`wrap ${s.overlay}`}>
          <h2 id="film-title" className="sr-only">A história da LABEU em seis capítulos</h2>

          <div className={s.chapterRow} ref={row}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={chapter}
                className={s.chapter}
                initial={{ opacity: 0, y: 40, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -30, filter: 'blur(6px)', transition: { duration: 0.25 } }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className={s.numeral} aria-hidden="true">{pad(chapter + 1)}</span>
                <ChapterCard i={chapter} />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className={s.hud}>
            <p className={s.count}>
              capítulo <strong>{pad(chapter + 1)}</strong> de {pad(N)}
            </p>
            <ol className={s.segments} aria-label="Capítulos">
              {chapters.map((c, k) => (
                <li key={c.key} aria-current={k === chapter ? 'step' : undefined}>
                  <span className={s.track}>
                    <span className={s.fill} ref={(el) => { fills.current[k] = el; }} />
                  </span>
                  <span className={s.segLabel}>{c.name}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
