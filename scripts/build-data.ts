/**
 * Lê data/labeu_instagram.json e gera:
 *   src/data/posts.json   (todas as publicações normalizadas)
 *   src/data/events.ts    (linha do tempo de eventos, ordenada por data)
 * Também copia miniaturas de ./media/posts/<shortcode>.jpg para public/media/posts.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, copyFileSync } from 'node:fs';
import { resolve, extname } from 'node:path';

type Raw = { url: string; t: 'post' | 'reel'; date: string; cap: string };
type Category = 'evento' | 'aula' | 'workshop' | 'ciência' | 'skincare' | 'comunidade' | 'institucional';

const root = resolve(import.meta.dirname, '..');
const src = JSON.parse(readFileSync(resolve(root, 'data/labeu_instagram.json'), 'utf8')) as {
  profile: unknown;
  items: Raw[];
};

/* ---------- miniaturas ---------- */
const thumbsIn = resolve(root, 'media/posts');
const thumbsOut = resolve(root, 'public/media/posts');
mkdirSync(thumbsOut, { recursive: true });
const thumbs = new Set<string>();
if (existsSync(thumbsIn)) {
  for (const f of readdirSync(thumbsIn)) {
    const ext = extname(f).toLowerCase();
    if (!['.jpg', '.jpeg', '.webp', '.png'].includes(ext)) continue;
    const id = f.slice(0, -ext.length);
    copyFileSync(resolve(thumbsIn, f), resolve(thumbsOut, `${id}${ext === '.jpeg' ? '.jpg' : ext}`));
  }
}
for (const f of readdirSync(thumbsOut)) {
  const ext = extname(f);
  if (ext) thumbs.add(`${f.slice(0, -ext.length)}|${ext}`);
}
const thumbFor = (id: string) => {
  for (const ext of ['.webp', '.jpg', '.png']) if (thumbs.has(`${id}|${ext}`)) return `/media/posts/${id}${ext}`;
  return null;
};

/* ---------- utilidades de texto ---------- */
const EMOJI = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{FE0F}\u{200D}\u{20E3}\u{1F3FB}-\u{1F3FF}]/gu;
const clean = (s: string) => s.replace(EMOJI, '').replace(/\s+/g, ' ').trim();

function titleOf(cap: string): string {
  for (const line of cap.split('\n')) {
    const l = clean(line)
      .replace(/^[\s.,;:|–—\-•*]+/, '')
      .replace(/[\s|–—\-•*]+$/, '')
      .trim();
    if (l.replace(/[^\p{L}\p{N}]/gu, '').length < 3) continue;
    if (/^#/.test(l)) continue;
    return l.length > 96 ? l.slice(0, 93).replace(/\s+\S*$/, '') + '…' : l;
  }
  return 'Publicação da LABEU';
}

const MONTHS: Record<string, string> = {
  January: '01', February: '02', March: '03', April: '04', May: '05', June: '06',
  July: '07', August: '08', September: '09', October: '10', November: '11', December: '12',
};
function isoDate(d: string) {
  const m = d.match(/^(\w+) (\d{1,2}), (\d{4})$/);
  if (!m) throw new Error(`Data inesperada: ${d}`);
  return `${m[3]}-${MONTHS[m[1]]}-${m[2].padStart(2, '0')}`;
}

const RULES: [Category, RegExp][] = [
  ['workshop', /workshop|mini ?curso|curso de f[ée]rias|hands[- ]?on/i],
  ['evento', /evento|jornada|congresso|simp[óo]sio|experience|awards|botox day|biomed transforma|est[ée]tica ?in ?rio|bioesthetic|save the date|est[ée]tika|conaderm/i],
  ['aula', /aula|palestra|live|curso|webinar|roda de conversa/i],
  ['ciência', /t[ée]cnica explicada|ativo da semana|papers?|artigo|evid[êe]ncia|estudo|anatomia|ci[êe]ncia|hialuronidase|col[áa]geno|toxina/i],
  ['skincare', /skin ?care|pele|protetor|prote[çc][ãa]o solar|dezembro laranja|hidrata|acne|rotina/i],
  ['comunidade', /ligantes?|sorteio|dia das m[ãa]es|dia dos pais|a[çc][ãa]o|solid[áa]ri|inclus[ãa]o|fundec|depoimento|anivers|parab[ée]ns|amizade/i],
];
const categorize = (cap: string): Category => RULES.find(([, re]) => re.test(cap))?.[0] ?? 'institucional';

const uniq = <T,>(a: T[]) => [...new Set(a)];

/* ---------- posts ---------- */
const posts = src.items
  .map((r) => {
    const id = r.url.split('/').filter(Boolean).pop()!;
    const cap = (r.cap ?? '').normalize('NFKC');
    return {
      id,
      url: r.url,
      type: r.t,
      date: isoDate(r.date),
      title: titleOf(cap),
      caption: cap,
      tags: uniq((cap.match(/#[\p{L}\p{N}_]+/gu) ?? []).map((t) => t.toLowerCase())),
      mentions: uniq((cap.match(/@[\w.]+[\w]/g) ?? []).map((t) => t.toLowerCase())),
      category: categorize(cap),
      thumb: thumbFor(id),
    };
  })
  .sort((a, b) => b.date.localeCompare(a.date));

mkdirSync(resolve(root, 'src/data'), { recursive: true });
writeFileSync(resolve(root, 'src/data/posts.json'), JSON.stringify(posts));

/* ---------- eventos (lista factual + publicação correspondente) ---------- */
type Ev = { date: string; label: string; title: string; place?: string; detail: string; match: RegExp };
const EVENTS: Ev[] = [
  { date: '2024-11-04', label: 'nov 2024', title: 'Biomed Transforma', place: 'Campus Barra', detail: 'A primeira edição do Biomed Transforma.', match: /primeiro biomed transforma/i },
  { date: '2025-04-07', label: '07 abr 2025', title: 'Botox Day UNIGRANRIO', place: 'PDC / Barra', detail: 'Um dia de atendimentos e bastidores na prática clínica.', match: /botox day/i },
  { date: '2025-10-15', label: 'out 2025', title: 'Biomed Transforma: Outubro Rosa', detail: 'Edição especial dedicada ao Outubro Rosa.', match: /outubro rosa/i },
  { date: '2025-11-12', label: 'nov 2025', title: 'X Jornada de Biomedicina', place: 'Caxias, Nova Iguaçu e Barra', detail: 'Três campi, três dias de programação.', match: /jornada de biomedicina/i },
  { date: '2026-03-09', label: '09 mar 2026', title: 'Esthetic Summer Experience', place: 'Campus Caxias', detail: 'Palestras de estética íntima (Dr. Gabriel Machado), harmonização facial (Dra. Carla Almeida) e microbioma; minicursos de Laser Lavieen e preenchimento labial.', match: /summer experience|esthetic experience/i },
  { date: '2026-04-03', label: 'abr 2026', title: 'Recepção dos novos ligantes', detail: 'As boas-vindas à nova turma da liga.', match: /novos ligantes/i },
  { date: '2026-05-16', label: '16 a 18 mai 2026', title: 'Estética in Rio', detail: 'A LABEU foi convidada e sorteou ingressos para a comunidade.', match: /est[ée]tica ?in ?rio/i },
  { date: '2026-05-28', label: '28 mai 2026', title: 'Cuidado & Inclusão', place: 'UNIGRANRIO e FUNDEC', detail: 'Ação com a FUNDEC, das 10h às 15h.', match: /28\/05|inclus/i },
  { date: '2026-06-19', label: 'jun a out 2026', title: 'Aulas Introdutórias', detail: 'Quatro encontros; a 3ª sobre Perfiloplastia e a 4ª sobre Intradermoterapia.', match: /aula introdut[óo]ria/i },
  { date: '2026-07-17', label: 'jul 2026', title: 'Curso de Férias LABEU x IBERC', detail: 'Prática supervisionada em parceria com o IBERC.', match: /curso de f[ée]rias/i },
  { date: '2026-09-03', label: '03 set 2026', title: 'Anatomy Experience', place: 'Campus Barra', detail: 'Minicursos, ultrassonografia guiada e a ecobag do evento.', match: /anatomy experience/i },
  { date: '2026-10-10', label: 'out 2026', title: 'Workshop de Preenchimento Labial, 2ª edição', detail: 'A 2ª edição abriu duas turmas a pedido do público.', match: /workshop/i },
  { date: '2026-10-20', label: 'out 2026', title: 'Ação solidária LABEU e LACO', place: 'Duque de Caxias', detail: 'Ação solidária em parceria com a LACO.', match: /\bLACO\b/ },
  { date: '2026-11-23', label: 'nov 2026', title: 'Bioesthetic Brasil', detail: 'Presença no congresso de mais de 20 palestras, em parceria com a LABEU.', match: /bioesthetic/i },
  { date: '2026-12-15', label: '15 dez 2026', title: 'LABEU Awards 2026', detail: 'O encerramento de um ano de histórias, agradecimentos e conquistas.', match: /awards/i },
];

const dayDiff = (a: string, b: string) => Math.abs(Date.parse(a) - Date.parse(b)) / 864e5;
const events = EVENTS.map(({ match, ...e }) => {
  const related = posts.filter((p) => match.test(p.caption) && dayDiff(p.date, e.date) < 75);
  const best = [...related].sort((a, b) => dayDiff(a.date, e.date) - dayDiff(b.date, e.date))[0];
  return { ...e, posts: related.length, url: best?.url ?? null, postId: best?.id ?? null, thumb: best?.thumb ?? null };
}).sort((a, b) => a.date.localeCompare(b.date));

writeFileSync(
  resolve(root, 'src/data/events.ts'),
  `// Gerado por scripts/build-data.ts. Não edite à mão.\n` +
    `export type LabeuEvent = { date: string; label: string; title: string; place?: string; detail: string; posts: number; url: string | null; postId: string | null; thumb: string | null };\n` +
    `export const events: LabeuEvent[] = ${JSON.stringify(events, null, 2)};\n`,
);

const count = (k: string, v: string) => posts.filter((p) => (p as Record<string, unknown>)[k] === v).length;
console.log(
  `posts.json: ${posts.length} itens (${count('type', 'post')} posts, ${count('type', 'reel')} reels), ` +
    `${posts.filter((p) => p.thumb).length} com miniatura. events.ts: ${events.length} eventos.`,
);
console.log(
  'categorias:',
  Object.fromEntries(['evento', 'aula', 'workshop', 'ciência', 'skincare', 'comunidade', 'institucional'].map((c) => [c, count('category', c)])),
);
for (const e of events) if (!e.url) console.warn(`  aviso: nenhum post encontrado para "${e.title}"`);
