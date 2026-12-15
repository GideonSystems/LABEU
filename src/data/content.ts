// Conteúdo editorial. Tudo aqui vem do perfil @labeu_unigranrio (data/labeu_instagram.json).

export const profile = {
  handle: 'labeu_unigranrio',
  instagram: 'https://www.instagram.com/labeu_unigranrio/',
  whatsapp: 'https://chat.whatsapp.com/GyvvldOnvkx42odiGyaHPE',
  email: 'Ligaabiomedesteta@gmail.com',
  advisor: '@dra.raquelfchaves',
  president: '@nyc_biomed',
  followers: 3644,
  following: 253,
  posts: 229,
  reels: 51,
  highlights: 10,
};

export type Chapter = {
  key: string;
  name: string; // nome curto do capítulo (barra de progresso)
  title: string;
  accent: string; // palavra em serifa
  text: string;
  facts: string[];
  reel: string; // shortcode do reel usado no scrub
  reelLabel: string;
};

export const chapters: Chapter[] = [
  {
    key: 'quem-somos',
    name: 'Quem somos',
    title: 'Quem',
    accent: 'somos',
    text: 'A Liga Acadêmica de Biomedicina Estética da UNIGRANRIO reúne estudantes que querem cuidar com técnica, propósito e conhecimento.',
    facts: ['Orientação: @dra.raquelfchaves', 'Presidência: @nyc_biomed', 'Primeiro Biomed Transforma, Campus Barra, nov/2024'],
    reel: 'DIeyDWaOiC0',
    reelLabel: 'Reel de 15 abr 2025',
  },
  {
    key: 'aprender',
    name: 'Aprender',
    title: 'Aprender',
    accent: 'com evidência',
    text: 'Quatro Aulas Introdutórias em 2026, de junho a outubro, levaram quem está começando do primeiro passo até temas avançados.',
    facts: ['1ª aula: o primeiro passo', '2ª aula: avaliação da pele facial e corporal', '3ª aula: A Arte da Perfiloplastia', '4ª aula: Intradermoterapia'],
    reel: 'DZyOKXOtrLf',
    reelLabel: '1ª Aula Introdutória',
  },
  {
    key: 'praticar',
    name: 'Praticar',
    title: 'Praticar',
    accent: 'de perto',
    text: 'Da teoria à prática supervisionada: minicursos, workshops com o IBERC e o LABEU Club, uma nova forma de viver a prática.',
    facts: ['Workshops LABEU x IBERC: preenchimento labial e toxina botulínica', 'Curso de Férias LABEU x IBERC', 'Botox Day UNIGRANRIO, abr/2025', 'LABEU Club'],
    reel: 'DWU0F2eDXSP',
    reelLabel: 'Minicurso de Preenchimento Labial',
  },
  {
    key: 'eventos',
    name: 'Eventos',
    title: 'Eventos',
    accent: 'em três campi',
    text: 'Do primeiro Biomed Transforma na Barra ao Anatomy Experience, a liga ocupa Caxias, Nova Iguaçu e Barra com palestras, minicursos e ultrassonografia guiada.',
    facts: ['Esthetic Summer Experience, 09/03, Caxias', 'Anatomy Experience, 03/09', 'Estética in Rio, 16 a 18/05', 'Bioesthetic Brasil, parceria em 2026'],
    reel: 'DdH_h3GtTsx',
    reelLabel: 'Anatomy Experience',
  },
  {
    key: 'comunidade',
    name: 'Comunidade',
    title: 'Comunidade',
    accent: 'que acolhe',
    text: 'A estética que sai da sala de aula: ações para mães, crianças e a comunidade, com parceiros da UNIGRANRIO.',
    facts: ['Cuidado & Inclusão com UNIGRANRIO e FUNDEC, 28/05', 'Dia das Mães no Campus Caxias com a PDC, 12/05', 'Ação solidária LABEU e LACO, Duque de Caxias', 'Biomed Transforma: Outubro Rosa'],
    reel: 'DWr7qiPDWc-',
    reelLabel: 'Recepção dos novos ligantes',
  },
  {
    key: 'celebrar',
    name: 'Celebrar',
    title: 'Celebrar',
    accent: 'o caminho',
    text: '2026 foi uma história construída por muitas mãos. O ano fechou com o LABEU Awards e uma homenagem às ligantes que encerraram o ciclo.',
    facts: ['Nova diretoria e novos ligantes', 'Homenagem às ligantes, 07/12', 'LABEU Awards, 15/12/2026'],
    reel: 'DgGedQcNb1T',
    reelLabel: 'Bioesthetic Brasil',
  },
];

export const marqueeWords = [
  'Toxina botulínica',
  'Preenchimento labial',
  'Anatomia facial',
  'Microagulhamento',
  'Laser Lavieen',
  'Perfiloplastia',
  'Intradermoterapia',
  'Peeling químico',
  'Hialuronidase',
  'Skincare',
  'Microbioma',
  'Niacinamida',
];

/** Destaques do perfil. `query` filtra o arquivo ao clicar. */
export const highlights = [
  { name: 'Certificados', query: 'certificado' },
  { name: 'Anatomy', query: 'anatomy' },
  { name: 'Experience', query: 'experience' },
  { name: 'Aula em Caxias', query: 'caxias' },
  { name: 'Aula em N.I', query: 'nova iguaçu' },
  { name: 'Produtos', query: 'produto' },
  { name: 'Workshop', query: 'workshop' },
  { name: 'Dia das Mães', query: 'mães' },
  { name: 'Estética in Rio', query: 'estética in rio' },
  { name: 'Ação Fundec', query: 'fundec' },
];

/** Séries de ciência do feed: cada uma encontra as próprias publicações pela legenda. */
export const scienceSeries = [
  { name: 'Técnica explicada', text: 'Uma técnica por post, com indicação e mecanismo: fios de PDO e hialuronidase.', match: /t[ée]cnica explicada/i },
  { name: 'Ativo da semana', text: 'Ativos como niacinamida e óleo de rosa mosqueta, com o que a pele ganha com cada um.', match: /ativo da semana/i },
  { name: 'Papers da LABEU', text: 'Criado pela diretoria científica em 29/05/2026 para traduzir artigos em conteúdo visual.', match: /papers da labeu/i },
  { name: 'Palestras online', text: 'Lives e palestras com convidados: canetas emagrecedoras e queda capilar, peeling químico, gestão de carreira.', match: /palestra online|live/i },
  { name: 'Dezembro Laranja', text: 'Prevenção do câncer de pele e fotoproteção como rotina, todos os dias.', match: /dezembro laranja/i },
  { name: 'Anatomia facial', text: 'A base de qualquer procedimento seguro, do feed ao Anatomy Experience.', match: /anatomia/i },
];

export const directorates = ['Científico', 'Marketing', 'Comunicação', 'Acadêmico'];

/**
 * Certificados: pastas públicas no Google Drive divulgadas no destaque "Certificados" do perfil.
 * Nomes conferidos no título de cada pasta e nos slides do destaque. Mais recentes primeiro.
 * art: a arte do slide correspondente no destaque (recortada, sem a interface do Instagram).
 */
const drive = (id: string) => `https://drive.google.com/drive/folders/${id}`;
export const certificates = [
  { title: 'Workshop de Toxina Botulínica', kind: 'Workshop', url: drive('1U9iGCRkGgFU6FOnXjR3KAGmvSsyYnMNY'), art: '/media/certs/toxina.webp' },
  { title: 'Workshop de Preenchimento Labial', kind: 'Turma de 05/11/2026', url: drive('1HELwgyigfzxnVWWG5inGUQrhJgwfGasr'), art: '/media/certs/labial-0511.webp' },
  { title: 'Do braço ao biológico: a hematologia por trás do PRP', kind: 'Palestra', url: drive('1yBBRv1-0nuKN_p2o84a4XdR_S5J-20E1'), art: '/media/certs/prp.webp' },
  { title: '4ª Aula Introdutória', kind: 'Aula introdutória', url: drive('1HsMY7Cnyp_Klu4pkuq8kJgvcZwWDfdAK'), art: '/media/certs/aula4.webp' },
  { title: 'Workshop de Preenchimento Labial', kind: 'Turma de 22/10/2026', url: drive('1wVtY4lHN8oWsxM2f--nPRgv4UuCSxVLq'), art: '/media/certs/labial-2210.webp' },
  { title: 'Workshop de Microagulhamento', kind: 'Workshop', url: drive('1o7uqqLquTgJTq2nHgZa_qFPqUM0JJN9Y'), art: '/media/certs/micro.webp' },
  { title: '3ª Aula Introdutória', kind: 'Campus Caxias', url: drive('1BOPcy5ZUow_hr_eVfYskhfZA9qpzvHfX'), art: '/media/certs/aula3-caxias.webp' },
  { title: '3ª Aula Introdutória', kind: 'Campus Nova Iguaçu', url: drive('1Lol1GmOQVVS2h33A26ke7nzMZmuAXMUi'), art: '/media/certs/aula3-nova-iguacu.webp' },
  { title: 'Curso de Férias: Gerenciamento de pele', kind: 'LABEU x IBERC', url: drive('1fYK9OELqKnlB1pxo1K02FdOsCUotVLvR'), art: '/media/certs/ferias-pele.webp' },
  { title: 'Curso de Férias: Preenchimento labial', kind: 'LABEU x IBERC', url: drive('15b20i6qEdchLhA8I0oqyX1RiDQZqa_UC'), art: '/media/certs/ferias-labial.webp' },
];
