import { certificates } from '../data/content';
import s from './Certificates.module.css';

/** Regras exatamente como aparecem no destaque "Certificados" do perfil. */
const rules = [
  { name: 'Presença', text: 'Assinar a lista de presença é obrigatório para garantir o certificado.' },
  { name: 'Disponibilidade', text: 'Os certificados ficam disponíveis por até 90 dias depois do evento.' },
  { name: 'Nome', text: 'O nome aparece como você preencheu na inscrição, sem possibilidade de alteração depois.' },
];

export default function Certificates() {
  return (
    <section id="certificados" className={s.section} aria-labelledby="certificados-title">
      <div className="wrap">
        <header className={s.head}>
          <div>
            <h2 id="certificados-title" className="display">
              Certificados <em>para baixar</em>
            </h2>
            <p className="lede">
              Encontre a arte do seu evento, a mesma do destaque no Instagram, e abra a pasta no Google
              Drive. Não deixe para a última hora.
            </p>
          </div>
          <ol className={s.rules}>
            {rules.map((r) => (
              <li key={r.name}>
                <strong>{r.name}</strong>
                <span>{r.text}</span>
              </li>
            ))}
          </ol>
        </header>

        <ul className={s.board}>
          {certificates.map((c, i) => (
            <li key={c.url} className={i === 0 ? s.featured : undefined}>
              <a className={s.card} href={c.url} target="_blank" rel="noreferrer">
                <span className={s.pin} aria-hidden="true" />
                <img
                  className={s.art}
                  src={c.art}
                  alt=""
                  width={461}
                  height={352}
                  loading="lazy"
                  decoding="async"
                />
                {i === 0 && <span className={s.badge}>Mais recente</span>}
                <span className={s.meta}>
                  <span className={s.title}>{c.title}</span>
                  <span className={s.kind}>{c.kind}</span>
                  <span className={s.go}>
                    Abrir pasta
                    <svg viewBox="0 0 16 16" aria-hidden="true">
                      <path d="M5 3h8v8M13 3L4 12" />
                    </svg>
                  </span>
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
