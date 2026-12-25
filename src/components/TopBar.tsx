import { useEffect, useRef } from 'react'
import { email, sections, type SectionId } from '../data/portfolio'
import { Icon } from './Icon'
import { SoundButton } from './SoundButton'

export type PageId = SectionId
// eslint-disable-next-line react-refresh/only-export-components
export const isPage = (id: string): id is PageId => sections.some((s) => s.id === id)

export type PageProps = {
  onHome: () => void
  onMenu: () => void
  /** `item`: qué abrir al llegar (por ahora, un proyecto). */
  onGo: (id: PageId, item?: string) => void
  /** Abre las losas de los premios. */
  onAwards: () => void
}
type Props = PageProps & { current: PageId; subtitle: string }

/** Barra de arriba de las páginas: dónde estás, pestañas (también con Q y E) y salidas. */
export function TopBar({ current, subtitle, onHome, onMenu, onGo }: Props) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus({ preventScroll: true }), [])

  const step = (dir: number) => {
    const pages = sections.map((s) => s.id)
    onGo(pages[(pages.indexOf(current) + dir + pages.length) % pages.length])
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector('dialog[open]')) return
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return
      const k = e.key.toLowerCase()
      if (k === 'q') step(-1)
      else if (k === 'e') step(1)
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  const here = sections.find((s) => s.id === current)!
  return (
    <header className="bar">
      <div className="bar-title">
        <Icon name={here.icon} />
        <div>
          <h1 ref={heading} tabIndex={-1}>{here.label}</h1>
          <p>{subtitle}</p>
        </div>
      </div>
      <nav className="tabs" aria-label="Secciones">
        <button type="button" className="keycap" onClick={() => step(-1)} aria-label="Sección anterior">Q</button>
        {sections.map(({ id, label, icon }) => (
          <button
            type="button"
            key={id}
            aria-label={label}
            title={label}
            aria-current={id === current ? 'page' : undefined}
            onClick={() => onGo(id)}
          >
            <Icon name={icon} />
          </button>
        ))}
        <button type="button" className="keycap" onClick={() => step(1)} aria-label="Sección siguiente">E</button>
      </nav>
      <div className="bar-exit">
        <a href={`mailto:${email}`} aria-label="Escribime" title="Escribime"><Icon name="mail" /></a>
        <SoundButton />
        <button type="button" className="to-home" onClick={onHome} aria-label="Ir al inicio" title="Inicio"><Icon name="home" /></button>
        <button type="button" onClick={onMenu} aria-label="Volver al menú" title="Volver al menú"><Icon name="close" /></button>
      </div>
    </header>
  )
}
