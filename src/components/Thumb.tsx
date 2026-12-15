import s from './Thumb.module.css';

/**
 * Miniatura do post, ou cartão em gradiente com o título quando a imagem não existe.
 * As capas em WebP têm uma versão de 400 px (<id>-400.webp): celular e telas comuns baixam a
 * pequena, e só telas densas pedem a de 720 px.
 */
export default function Thumb({ src, title, variant = 0 }: { src: string | null; title: string; variant?: number }) {
  if (src) {
    const small = src.endsWith('.webp') ? src.replace(/\.webp$/, '-400.webp') : null;
    return (
      <img
        className={s.img}
        src={small ?? src}
        srcSet={small ? `${small} 400w, ${src} 720w` : undefined}
        sizes={small ? '(max-width: 640px) 50vw, 22rem' : undefined}
        alt=""
        loading="lazy"
        decoding="async"
      />
    );
  }
  return (
    <div className={`${s.fallback} ${s[`v${variant % 3}`]}`} aria-hidden="true">
      <span>{title}</span>
    </div>
  );
}
