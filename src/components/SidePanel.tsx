import { tr } from '../i18n'
import { useEffect, type ReactNode } from 'react'
import { Icon } from './Icon'

/** Flechas para recorrer y Escape para cerrar (recién el segundo Escape vuelve al menú). */
// eslint-disable-next-line react-refresh/only-export-components
export function useStepKeys(index: number, total: number, onGo: (i: number) => void, onClose: () => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector('dialog[open]')) return
      if (e.key === 'Escape' && index >= 0) {
        e.stopPropagation()
        return onClose()
      }
      const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
      if (!dir) return
      e.preventDefault()
      const next = Math.max(0, index + dir)
      if (next < total) onGo(next)
    }
    addEventListener('keydown', onKey, true)
    return () => removeEventListener('keydown', onKey, true)
  })
}

type Props = {
  /** Cuál está abierto; -1 si ninguno. */
  index: number
  total: number
  /** Cómo se llama cada cosa: hito, proyecto… */
  noun: string
  title?: string
  kind?: string
  children: ReactNode
  onGo: (i: number) => void
  onClose: () => void
}

/** El detalle, como en el juego: un costado se apaga y el texto va directo sobre la escena. */
export function SidePanel({ index, total, noun, title, kind, children, onGo, onClose }: Props) {
  useStepKeys(index, total, onGo, onClose)
  const last = index === total - 1
  return (
    <aside className="chapter" aria-live="polite" inert={index < 0}>
      {index >= 0 && (
        <div key={index} className="chapter-page">
          <header>
            <div>
              <h2>{title}</h2>
              <p>{kind}</p>
            </div>
            <p className="chapter-count"><b>{index + 1}</b>/{total}</p>
          </header>
          {children}
        </div>
      )}
      <div className="chapter-nav">
        <button type="button" className="back-step" disabled={index <= 0} onClick={() => onGo(index - 1)} aria-label={tr(`Ir al ${noun} anterior`, `Go to the previous ${noun}`)}><Icon name="next" /></button>
        <button type="button" className="chapter-next" onClick={() => onGo(last ? 0 : index + 1)}>{last ? tr('Volver al comienzo', 'Back to the beginning') : tr(`Siguiente ${noun}`, `Next ${noun}`)}</button>
        <button type="button" onClick={onClose} aria-label={tr('Cerrar', 'Close')} title={tr('Cerrar', 'Close')}><Icon name="close" /></button>
      </div>
    </aside>
  )
}
