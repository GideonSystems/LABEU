import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { embedUrl, usePlayer } from '../lib/player';
import { getLenis } from '../lib/motion';
import s from './PlayerModal.module.css';

export default function PlayerModal() {
  const { item, close } = usePlayer();
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [loaded, setLoaded] = useState(false);
  const src = item ? embedUrl(item.url) : null;

  useEffect(() => {
    if (!item) return;
    setLoaded(false);
    const prev = document.activeElement as HTMLElement | null;
    getLenis()?.stop();
    document.body.style.overflow = 'hidden';
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      getLenis()?.start();
      prev?.focus?.();
    };
  }, [item, close]);

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          className={s.backdrop}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => e.target === e.currentTarget && close()}
        >
          <motion.div
            className={s.dialog}
            role="dialog"
            aria-modal="true"
            aria-label={item.title ? `Instagram: ${item.title}` : 'Publicação do Instagram'}
            initial={{ y: 40, scale: 0.96, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 20, opacity: 0, transition: { duration: 0.15 } }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          >
            <div className={s.bar}>
              <a href={item.url} target="_blank" rel="noreferrer" className={s.ext}>
                Abrir no Instagram
              </a>
              <button ref={closeBtn} type="button" className={s.close} onClick={close} aria-label="Fechar">
                <svg viewBox="0 0 12 12" aria-hidden="true">
                  <path d="M2 2l8 8M10 2l-8 8" />
                </svg>
              </button>
            </div>
            <div className={s.frame}>
              {!loaded && <p className={s.loading}>Carregando do Instagram…</p>}
              {src && (
                <iframe
                  src={src}
                  title={item.title ?? 'Publicação do Instagram'}
                  allow="autoplay; encrypted-media; picture-in-picture; clipboard-write"
                  allowFullScreen
                  onLoad={() => setLoaded(true)}
                />
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
