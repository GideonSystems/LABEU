import { profile } from '../data/content';

export default function Footer() {
  return (
    <footer style={{ background: 'var(--ink)', color: 'var(--cream)', padding: '3rem 0' }}>
      <div className="wrap" style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <img src="/media/logo-128.webp" alt="" width={56} height={56} style={{ borderRadius: '50%', background: '#fff' }} />
          <p>
            <strong style={{ fontFamily: 'var(--f-display)', fontSize: '1.6rem', letterSpacing: '.02em' }}>LABEU</strong>
            <br />
            Liga Acadêmica de Biomedicina Estética, UNIGRANRIO
          </p>
        </div>
        <p style={{ fontSize: 'var(--t-sm)', opacity: 0.8, maxWidth: '40ch' }}>
          Conteúdo reunido do perfil{' '}
          <a href={profile.instagram} target="_blank" rel="noreferrer">@{profile.handle}</a>.
        </p>
      </div>
      <div
        className="wrap"
        style={{
          marginTop: '2rem',
          paddingTop: '1.25rem',
          borderTop: '1px solid color-mix(in srgb, var(--gold) 40%, transparent)',
          fontSize: 'var(--t-xs)',
          opacity: 0.75,
        }}
      >
        <p>
          Desenvolvido por{' '}
          <a href="https://gideonsystems.com.br" target="_blank" rel="noreferrer" style={{ fontFamily: 'var(--f-serif)', fontStyle: 'italic', fontSize: '1.1em' }}>
            Gideon Systems
          </a>
        </p>
      </div>
    </footer>
  );
}
