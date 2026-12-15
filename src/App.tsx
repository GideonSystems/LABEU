import { useCallback, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { usePrefersReducedMotion, useSmoothScroll, scrollToId } from './lib/motion';
import Nav from './components/Nav';
import Hero from './components/Hero';
import Film from './components/Film';
import Timeline from './components/Timeline';
import Highlights from './components/Highlights';
import Mascot from './components/Mascot';
import Science from './components/Science';
import Archive from './components/Archive';
import Join from './components/Join';
import Footer from './components/Footer';
import TinaBuddy from './components/TinaBuddy';
import Reels from './components/Reels';
import Certificates from './components/Certificates';
import PlayerModal from './components/PlayerModal';
import { PlayerProvider } from './lib/player';

export default function App() {
  const reduced = usePrefersReducedMotion();
  useSmoothScroll(!reduced);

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
        <Timeline />
        <Reels />
        <Highlights onPick={searchArchive} />
        <Mascot />
        <Science />
        <Archive query={query} onQuery={setQuery} />
        <Certificates />
        <Join />
      </main>
      <Footer />
      <TinaBuddy />
      <PlayerModal />
      </PlayerProvider>
    </MotionConfig>
  );
}
