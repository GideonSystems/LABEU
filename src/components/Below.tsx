import { useEffect, useSyncExternalStore } from 'react';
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
 * Tudo o que fica abaixo do filme vem num pacote separado (com o arquivo de 229 posts) e é
 * montado em três etapas, cada uma num momento livre do navegador. Montar tudo de uma vez
 * travava o scroll do celular por alguns segundos logo após abrir a página.
 *   1: linha do tempo e reels (logo depois do filme)
 *   2: destaques, Tina e ciência
 *   3: arquivo, certificados, participe e rodapé
 * Com #âncora na URL, monta tudo de uma vez para poder rolar até lá.
 */
const LAST = 3;
let stage = typeof location !== 'undefined' && location.hash.length > 1 ? LAST : 1;
const listeners = new Set<() => void>();
const setStage = (n: number) => {
  stage = n;
  listeners.forEach((l) => l());
};
const useStage = () =>
  useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => stage,
  );

const whenIdle = (fn: () => void) => {
  const ric = (window as Window & { requestIdleCallback?: typeof requestIdleCallback }).requestIdleCallback;
  if (ric) {
    const id = ric(fn, { timeout: 900 });
    return () => cancelIdleCallback(id);
  }
  const id = window.setTimeout(fn, 120);
  return () => clearTimeout(id);
};

type Props = { query: string; onQuery: (q: string) => void; onPick: (q: string) => void };

export default function Below({ query, onQuery, onPick }: Props) {
  const n = useStage();

  useEffect(() => {
    // seções novas entraram: recalcula posições dos gatilhos e passa a pausar o que sair da tela
    ScrollTrigger.refresh();
    watchSections();
    if (n < LAST) return whenIdle(() => setStage(n + 1));

    const id = decodeURIComponent(location.hash.slice(1));
    const el = id ? document.getElementById(id) : null;
    if (el) requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }));
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, [n]);

  return (
    <>
      <Timeline />
      <Reels />
      {n >= 2 && (
        <>
          <Highlights onPick={onPick} />
          <Mascot />
          <Science />
        </>
      )}
      {n >= 3 && (
        <>
          <Archive query={query} onQuery={onQuery} />
          <Certificates />
          <Join />
        </>
      )}
    </>
  );
}

/** Rodapé (só quando o resto já está montado), Tina flutuante e o player, fora do <main>. */
export function Tail() {
  const n = useStage();
  return (
    <>
      {n >= LAST && <Footer />}
      <TinaBuddy />
      <PlayerModal />
    </>
  );
}
