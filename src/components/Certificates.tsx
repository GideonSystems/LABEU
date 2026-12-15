import { certificates } from '../data/content';
import s from './Certificates.module.css';

export default function Certificates() {
  return (
    <section id="certificados" className={s.section} aria-labelledby="certificados-title">
      <div className={`wrap ${s.grid}`}>
        <div className={s.head}>
          <h2 id="certificados-title" className="display">
            Certificados <em>para baixar</em>
          </h2>
          <p className="lede">Encontre o seu evento e abra a pasta no Google Drive.</p>
          <ul className={s.rules}>
            <li>Assinar a lista de presença é obrigatório para garantir o certificado.</li>
            <li>Os certificados ficam disponíveis por até 90 dias depois do evento.</li>
          </ul>
        </div>

        <ul className={s.list}>
          {certificates.map((c) => (
            <li key={c.url}>
              <a className={s.item} href={c.url} target="_blank" rel="noreferrer">
                <span className={s.title}>{c.title}</span>
                <span className={s.kind}>{c.kind}</span>
                <span className={s.go}>
                  Abrir pasta
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M5 3h8v8M13 3L4 12" />
                  </svg>
                </span>
                <span className="sr-only"> (Google Drive, abre em nova aba)</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
