import s from './Thumb.module.css';

/** Miniatura do post, ou cartão em gradiente com o título quando a imagem não existe. */
export default function Thumb({ src, title, variant = 0 }: { src: string | null; title: string; variant?: number }) {
  if (src) return <img className={s.img} src={src} alt="" loading="lazy" decoding="async" />;
  return (
    <div className={`${s.fallback} ${s[`v${variant % 3}`]}`} aria-hidden="true">
      <span>{title}</span>
    </div>
  );
}
