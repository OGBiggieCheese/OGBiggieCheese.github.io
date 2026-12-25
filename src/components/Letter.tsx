import { useEffect, useRef, useState } from 'react'
import still from '../assets/megumin.webp'
import { email, links, profile } from '../data/portfolio'
import { Icon } from './Icon'

/** La carta de contacto: el cierre del recorrido. La abre cualquier enlace `mailto:` de la página (ver App). */
export function Letter({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [copied, setCopied] = useState('')
  useEffect(() => {
    const d = ref.current!
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  useEffect(() => {
    if (!copied) return
    const id = setTimeout(() => setCopied(''), 2200)
    return () => clearTimeout(id)
  }, [copied])

  const copy = () =>
    navigator.clipboard.writeText(email).then(
      () => setCopied('¡Copiado!'),
      () => setCopied('No se pudo copiar'),
    )

  return (
    <dialog className="letter" ref={ref} aria-labelledby="letter-title" onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      <div className="letter-sheet">
        <div className="stamp" aria-hidden="true"><img src={still} alt="" /></div>
        <svg className="postmark" viewBox="0 0 200 100" aria-hidden="true">
          <circle cx="50" cy="50" r="42" /><circle cx="50" cy="50" r="28" />
          <path d="M50 30l5 15 15 5-15 5-5 15-5-15-15-5 15-5z" fill="currentColor" />
          <path d="M92 28q12-8 24 0t24 0 24 0 24 0M96 43q12-8 24 0t24 0 24 0 24 0M96 58q12-8 24 0t24 0 24 0 24 0M92 73q12-8 24 0t24 0 24 0 24 0" />
        </svg>
        <p className="letter-kicker">Para quien siga este camino</p>
        <h2 id="letter-title">Escribime</h2>
        <p>Busco un puesto full-time como desarrollador full stack, y también tomo trabajos freelance. Contame qué tenés en mente.</p>
        <div className="letter-mail">
          <span>{email}</span>
          <button type="button" onClick={copy}><Icon name="copy" /><span aria-live="polite">{copied || 'Copiar'}</span></button>
        </div>
        <div className="letter-actions">
          <a className="letter-main" href={`mailto:${email}`}><Icon name="mail" />Abrir el correo</a>
          {links.filter((l) => l.icon !== 'mail').map((l) => (
            <a key={l.label} href={l.href} download={l.download} title={l.hint} {...(l.href.startsWith('http') && { target: '_blank', rel: 'noreferrer' })}>
              <Icon name={l.icon} />{l.label}
            </a>
          ))}
        </div>
        <p className="letter-sign">{profile.firstName}</p>
        <span className="seal" aria-hidden="true">{profile.firstName[0]}{profile.lastName[0]}</span>
        <button type="button" className="letter-close" onClick={onClose} aria-label="Cerrar la carta"><Icon name="close" /></button>
      </div>
    </dialog>
  )
}
