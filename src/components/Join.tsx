import { profile, directorates } from '../data/content';
import s from './Join.module.css';

export default function Join() {
  return (
    <section id="participe" className={s.section} aria-labelledby="participe-title">
      <div className={`wrap ${s.grid}`}>
        <div>
          <h2 id="participe-title" className="display">
            Faça parte <em>da LABEU</em>
          </h2>
          <p className={s.lede}>
            O processo seletivo abre vagas para quatro diretorias. Quando as inscrições abrem, o formulário fica no link da
            bio do Instagram. Siga o perfil e entre no grupo para saber primeiro.
          </p>
          <ul className={s.dirs} aria-label="Diretorias">
            {directorates.map((d) => <li key={d}>{d}</li>)}
          </ul>
        </div>

        <ul className={s.contacts}>
          <li>
            <a href={profile.instagram} target="_blank" rel="noreferrer">
              <span className={s.kind}>Instagram</span>
              <span className={s.value}>@{profile.handle}</span>
            </a>
          </li>
          <li>
            <a href={profile.whatsapp} target="_blank" rel="noreferrer">
              <span className={s.kind}>Grupo no WhatsApp</span>
              <span className={s.value}>Entrar no grupo</span>
            </a>
          </li>
          <li>
            <a href={`mailto:${profile.email}`}>
              <span className={s.kind}>E-mail</span>
              <span className={`${s.value} ${s.email}`}>{profile.email}</span>
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}
