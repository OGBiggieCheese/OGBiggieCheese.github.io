import { tr } from '../i18n'
import { useCallback, useEffect, useRef, useState } from 'react'
import { email, links } from '../data/portfolio'
import { TICK } from '../scene/brush'
import { drawCape } from './cape'
import { Icon } from './Icon'

/** Por dónde cae el borde de la capa, en anchos de pantalla. */
const edge = () => (innerWidth < innerHeight ? 0.04 : 0.34)
const AWAY = 1.3

/** El contacto, escrito sobre la capa de Megumin. Lo abre cualquier enlace `mailto:` de la página (ver App). */
export function Contact({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const cloth = useRef<HTMLCanvasElement>(null)
  const leaving = useRef(false)
  const [out, setOut] = useState(false)
  const [copied, setCopied] = useState('')

  const leave = useCallback(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return ref.current!.close()
    leaving.current = true
    setOut(true)
  }, [])

  useEffect(() => {
    if (!open) return
    const d = ref.current!
    const c = cloth.current!
    const g = c.getContext('2d')!
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    leaving.current = false
    d.showModal()
    const size = () => {
      const k = Math.min(1, 1280 / innerWidth)
      c.width = innerWidth * k
      c.height = innerHeight * k
      if (still) drawCape(g, c.width, c.height, AWAY, edge(), 0.4)
    }
    size()
    addEventListener('resize', size)
    let raf = 0, last = performance.now(), at = still ? edge() : AWAY, time = 0
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      if (now - last < TICK) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const goal = leaving.current ? AWAY + 0.1 : edge()
      const pace = (goal - at) * (1 - Math.exp(-dt * 6.5))
      at += pace
      // Flamea fuerte mientras corre y después respira.
      time += dt * 0.1 + Math.abs(pace) * 0.55
      drawCape(g, c.width, c.height, AWAY, at, time)
      if (leaving.current && at > 1.2) {
        cancelAnimationFrame(raf)
        d.close()
      }
    }
    if (!still) raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('resize', size)
    }
  }, [open])

  useEffect(() => {
    if (!copied) return
    const id = setTimeout(() => setCopied(''), 2200)
    return () => clearTimeout(id)
  }, [copied])

  const copy = () =>
    navigator.clipboard.writeText(email).then(
      () => setCopied(tr('Copiada', 'Copied')),
      () => setCopied(tr('No se pudo copiar', 'Couldn\'t copy it')),
    )
  const [user, host] = email.split('@')

  return (
    <dialog
      className="contact"
      data-out={out || undefined}
      ref={ref}
      aria-label={tr('Contacto', 'Contact')}
      onCancel={(e) => {
        e.preventDefault()
        leave()
      }}
      onClose={() => {
        setOut(false)
        onClose()
      }}
      onClick={(e) => e.target === ref.current && e.clientX < innerWidth * edge() && leave()}
    >
      <canvas ref={cloth} aria-hidden="true" />
      <div className="contact-text">
        <p>{tr('Busco trabajo full-time.', 'I\'m looking for full-time work.')}<br />{tr('También hago freelance.', 'I also freelance.')}</p>
        <a className="contact-mail" href={`mailto:${email}`}>{user}<wbr />@{host}</a>
        <button type="button" onClick={copy}><span aria-live="polite">{copied || tr('Copiar la dirección', 'Copy the address')}</span></button>
        <p className="contact-links">
          {links.filter((l) => l.icon !== 'mail').map((l) => (
            <a key={l.label} href={l.href} download={l.download} title={l.hint} {...(l.href.startsWith('http') && { target: '_blank', rel: 'noreferrer' })}>{l.label}</a>
          ))}
        </p>
      </div>
      <button type="button" className="contact-close" onClick={leave} aria-label={tr('Cerrar', 'Close')}><Icon name="close" /></button>
    </dialog>
  )
}
