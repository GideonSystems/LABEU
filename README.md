# LABEU · site

Landing page e arquivo da **Liga Acadêmica de Biomedicina Estética da UNIGRANRIO** (@labeu_unigranrio).
Vite + React 18 + TypeScript, `motion` para entradas, GSAP ScrollTrigger + Lenis para a cena de scroll.

## Rodar

```bash
npm install
npm run dev        # gera os dados e abre em http://localhost:5173 (também acessível na rede local)
npm run build      # build de produção em dist/
npm run preview    # serve o build em http://localhost:4173
```

`npm run dev` e `npm run build` rodam `npm run data` antes: ele lê `data/labeu_instagram.json` e gera
`src/data/posts.json` e `src/data/events.ts`.

## Estrutura

```
data/labeu_instagram.json     fonte: 229 publicações do perfil
scripts/build-data.ts         JSON -> posts.json (título, categoria, hashtags, menções) + events.ts
scripts/extract-frames.mjs    reels MP4 -> frames JPG para o scrub
media/reels/                  ENTRADA: reels em <shortcode>.mp4
media/posts/                  ENTRADA: miniaturas em <shortcode>.jpg
public/media/                 servido pelo site (logo, frames, miniaturas copiadas, tina.png)
src/data/content.ts           textos dos capítulos, destaques, séries de ciência
src/lib/filmCanvas.ts         renderizador do canvas da cena Film
src/components/               Hero, Film, Timeline, Highlights, Mascot, Science, Archive, Join
```

## Trocar mídia

**Reels da cena Film.** Cada capítulo usa um reel (campo `reel` em `src/data/content.ts`):

| Capítulo   | Reel          |
|------------|---------------|
| Quem somos | `DIeyDWaOiC0` |
| Aprender   | `DZyOKXOtrLf` |
| Praticar   | `DWU0F2eDXSP` |
| Eventos    | `DdH_h3GtTsx` |
| Comunidade | `DWr7qiPDWc-` |
| Celebrar   | `DgGedQcNb1T` |

1. Salve os vídeos como `media/reels/<shortcode>.mp4`.
2. Rode `npm run frames` (padrão: 6 s a 24 fps; `-- --seconds 10` ou `-- --start 2` para ajustar).
   Gera `public/media/frames/<shortcode>/d` (1280px) e `/m` (640px, mobile) e o `manifest.json`.
3. Recarregue a página. Sem frames, o anel mostra um placeholder marcado com o nome do arquivo esperado.
   Alternativa sem extração: copie o MP4 para `public/media/reels/` e a cena busca o vídeo por tempo.

**Miniaturas do arquivo.** Salve em `media/posts/<shortcode>.jpg` (o shortcode é o trecho da URL do post) e rode
`npm run data`. Sem imagem, o card usa um gradiente com o título.

**Tina Etlas.** Salve a arte em `public/media/tina.png` (fundo transparente). Sem ela, aparece um placeholder.

**Logo.** `public/media/logo.png` (recortado do selo enviado).

## Acessibilidade e movimento

- `prefers-reduced-motion`: sem Lenis, sem pin; os seis capítulos aparecem empilhados e o marquee para.
- Linha do tempo: setas na tela e no teclado (←/→, Home, End) com o carrossel em foco.
- Arquivo: contagem de resultados em `aria-live`; busca ignora acentos.

## Certificados e player do Instagram

- **Certificados:** a lista fica em `src/data/content.ts` (`certificates`). Cada item tem título, subtítulo e o link da pasta pública no Google Drive, conferidos no destaque "Certificados" do perfil. Para um evento novo, acrescente uma linha no topo da lista.
- **Reels e posts no site:** a seção Reels e os links do Arquivo, da Linha do tempo e da Ciência abrem o embed oficial do Instagram num player dentro do site. Ctrl+clique ainda abre no Instagram. Reels com música licenciada só mostram "Assistir no Instagram", porque o próprio Instagram não deixa esses vídeos tocarem fora do app.
