import { links, profile } from '../data/portfolio'
import { Icon, Swirl } from './Icon'

export function TitleScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="title">
      <h1 className="logo">
        <span>{profile.firstName}</span> <Swirl className="logo-swirl" /> <span>{profile.lastName}</span>
      </h1>
      {/* Ocupa toda la pantalla: se puede hacer clic en cualquier lado. */}
      <button type="button" className="start" aria-label="Entrar al menú" onClick={onStart} />
      <nav className="side" aria-label="Accesos rápidos">
        {links.map((l) => (
          <a key={l.label} href={l.href} download={l.download} {...(l.href.startsWith('http') && { target: '_blank', rel: 'noreferrer' })}>
            <span className="side-ring"><Icon name={l.icon} /></span>
            {l.label}
          </a>
        ))}
      </nav>
      <p className="version">Versión: {__APP_VERSION__}</p>
    </div>
  )
}
