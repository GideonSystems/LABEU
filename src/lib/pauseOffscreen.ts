/**
 * Seções fora da tela ganham data-offscreen e o CSS pausa as animações em loop dentro delas
 * (giro do selo, faixa do hero, mascote). Elas continuam de onde pararam quando a seção volta.
 * Poupa bateria e CPU em celular fraco sem tirar nada da experiência.
 */
let io: IntersectionObserver | null = null;

export function watchSections(root: ParentNode = document) {
  if (typeof IntersectionObserver === 'undefined') return;
  io ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) e.target.toggleAttribute('data-offscreen', !e.isIntersecting);
    },
    { rootMargin: '120px 0px' },
  );
  root.querySelectorAll('section').forEach((el) => io!.observe(el));
}
