import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { usePrefersReducedMotion, useSmoothScroll, scrollToId } from './lib/motion';
import Nav from './components/Nav';
import Hero from './components/Hero';
import Film from './components/Film';
import { PlayerProvider } from './lib/player';
import { watchSections } from './lib/pauseOffscreen';

// Abaixo do filme: pacote separado, pedido assim que o app monta.
const belowChunk = import('./components/Below');
const Below = lazy(() => belowChunk);
const Tail = lazy(() => belowChunk.then((m) => ({ default: m.Tail })));

export default function App() {
  const reduced = usePrefersReducedMotion();
  useSmoothScroll(!reduced);
  useEffect(() => watchSections(), []);

  // Busca do arquivo fica aqui para os Destaques poderem preenchê-la.
  const [query, setQuery] = useState('');
  const searchArchive = useCallback((q: string) => {
    setQuery(q);
    requestAnimationFrame(() => scrollToId('arquivo'));
  }, []);

  return (
    <MotionConfig reducedMotion="never">
      <PlayerProvider>
        <a className="skip" href="#conteudo">Pular para o conteúdo</a>
        <Nav />
        <main id="conteudo">
          <Hero />
          <Film reduced={reduced} />
          <Suspense fallback={<div style={{ minHeight: '100svh' }} aria-busy="true" />}>
            <Below query={query} onQuery={setQuery} onPick={searchArchive} />
          </Suspense>
        </main>
        <Suspense fallback={null}>
          <Tail />
        </Suspense>
      </PlayerProvider>
    </MotionConfig>
  );
}
