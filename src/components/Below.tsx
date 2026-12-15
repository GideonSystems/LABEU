import { useEffect } from 'react';
import { ScrollTrigger } from '../lib/motion';
import { watchSections } from '../lib/pauseOffscreen';
import Timeline from './Timeline';
import Reels from './Reels';
import Highlights from './Highlights';
import Mascot from './Mascot';
import Science from './Science';
import Archive from './Archive';
import Certificates from './Certificates';
import Join from './Join';
import Footer from './Footer';
import TinaBuddy from './TinaBuddy';
import PlayerModal from './PlayerModal';

/**
 * Tudo o que fica abaixo do filme vem num pacote separado (com o arquivo de 229 posts),
 * carregado logo depois da primeira pintura. Assim a capa aparece rápido mesmo em rede lenta.
 */
type Props = { query: string; onQuery: (q: string) => void; onPick: (q: string) => void };

export default function Below({ query, onQuery, onPick }: Props) {
  useEffect(() => {
    // As seções chegaram depois dos gatilhos do topo: recalcula posições e respeita o #âncora.
    ScrollTrigger.refresh();
    watchSections();
    const id = decodeURIComponent(location.hash.slice(1));
    if (id) {
      const el = document.getElementById(id);
      if (el) requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }));
    }
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, []);

  return (
    <>
      <Timeline />
      <Reels />
      <Highlights onPick={onPick} />
      <Mascot />
      <Science />
      <Archive query={query} onQuery={onQuery} />
      <Certificates />
      <Join />
    </>
  );
}

/** Rodapé, Tina flutuante e o player: mesmo pacote, montados fora do <main>. */
export function Tail() {
  return (
    <>
      <Footer />
      <TinaBuddy />
      <PlayerModal />
    </>
  );
}
