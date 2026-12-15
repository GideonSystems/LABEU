import raw from '../data/posts.json';

export type Category = 'evento' | 'aula' | 'workshop' | 'ciência' | 'skincare' | 'comunidade' | 'institucional';
export type Post = {
  id: string;
  url: string;
  type: 'post' | 'reel';
  date: string;
  title: string;
  caption: string;
  tags: string[];
  mentions: string[];
  category: Category;
  thumb: string | null;
};

export const posts = raw as Post[];

const fmt = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
export const formatDate = (iso: string) => fmt.format(new Date(iso + 'T00:00:00Z')).replace(/\./g, '');

/** Normaliza para busca sem acento e sem caixa. */
export const fold = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

/** Legendas já normalizadas, calculadas uma única vez e reaproveitadas por Destaques e Arquivo. */
export const foldedCaptions = posts.map((p) => fold(p.caption));
