import { useEffect, useState } from 'react';
import { scrollToId } from '../lib/motion';
import s from './Nav.module.css';

const links = [
  ['historia', 'História'],
  ['eventos', 'Eventos'],
  ['reels', 'Reels'],
  ['destaques', 'Destaques'],
  ['ciencia', 'Ciência'],
  ['arquivo', 'Arquivo'],
  ['certificados', 'Certificados'],
] as const;

export default function Nav() {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    // some no topo; desce assim que a página começa a rolar
    const on = () => setSolid(window.scrollY > 120);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    scrollToId(id);
  };

  return (
    <header className={`${s.bar} ${solid ? s.shown : ''}`}>
      <a href="#topo" className={s.brand} onClick={go('topo')} aria-label="LABEU, voltar ao início">
        <img src="/media/logo-128.webp" alt="" width={40} height={40} />
        <span>LABEU</span>
      </a>
      <nav aria-label="Seções">
        <ul className={s.links}>
          {links.map(([id, label]) => (
            <li key={id}>
              <a href={`#${id}`} onClick={go(id)}>{label}</a>
            </li>
          ))}
        </ul>
      </nav>
      <a href="#participe" className={s.cta} onClick={go('participe')}>Participe</a>
    </header>
  );
}
