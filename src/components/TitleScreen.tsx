import { tr } from '../i18n'
import { links, profile } from '../data/portfolio'
import { Icon, Swirl } from './Icon'
import { ScrollHint } from './ScrollHint'

export function TitleScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="title">
      <h1 className="logo">
        <span>{profile.firstName}</span> <Swirl className="logo-swirl" /> <span>{profile.lastName}</span>
      </h1>
      {/* Ocupa toda la pantalla: se puede hacer clic en cualquier lado. */}
      <button type="button" className="start" aria-label={tr('Entrar al menú', 'Enter the menu')} onClick={onStart} />
      <nav className="side" aria-label={tr('Accesos rápidos', 'Quick links')}>
        {links.map((l) => (
          <a key={l.label} href={l.href} download={l.download} {...(l.href.startsWith('http') && { target: '_blank', rel: 'noreferrer' })}>
            <span className="side-ring"><Icon name={l.icon} /></span>
            {l.label}
          </a>
        ))}
      </nav>
      <ScrollHint />
      <p className="version">{tr('Versión', 'Version')}: {__APP_VERSION__}</p>
    </div>
  )
}
