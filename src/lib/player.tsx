import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

export type PlayerItem = { url: string; title?: string };
type Ctx = { open: (item: PlayerItem) => void; close: () => void; item: PlayerItem | null };

const PlayerContext = createContext<Ctx | null>(null);

/** Abre posts e reels do Instagram num player dentro do site. */
export function PlayerProvider({ children }: { children: ReactNode }) {
  const [item, setItem] = useState<PlayerItem | null>(null);
  const open = useCallback((i: PlayerItem) => setItem(i), []);
  const close = useCallback(() => setItem(null), []);
  return <PlayerContext.Provider value={{ open, close, item }}>{children}</PlayerContext.Provider>;
}

export function usePlayer() {
  const c = useContext(PlayerContext);
  if (!c) throw new Error('usePlayer fora do PlayerProvider');
  return c;
}

/** URL do embed oficial do Instagram para um post ou reel. */
export function embedUrl(url: string) {
  const m = url.match(/instagram\.com\/(?:[\w.]+\/)?(p|reel|tv)\/([\w-]+)/);
  if (!m) return null;
  const kind = m[1] === 'p' ? 'p' : 'reel';
  return `https://www.instagram.com/${kind}/${m[2]}/embed/`;
}

/** onClick para links do Instagram: abre no player; Ctrl/Cmd/clique do meio seguem para o Instagram. */
export function usePlayerClick() {
  const { open } = usePlayer();
  return (url: string, title?: string) => (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || !embedUrl(url)) return;
    e.preventDefault();
    open({ url, title });
  };
}
