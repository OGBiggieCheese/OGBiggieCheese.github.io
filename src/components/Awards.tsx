import { tr } from '../i18n'
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { awards } from '../data/perfil'
import { paintAwards } from '../scene/hall'
import { stone } from '../scene/stone'
import { Icon } from './Icon'

/** Lugar de cada losa en pantallas anchas, en --u: x desde el centro y ancho. Los primeros puestos son más grandes. */
const SPOTS = [{ x: -48, w: 21 }, { x: 38, w: 21 }, { x: 64, w: 16.5 }]
/** De qué lado les llega la luz: el eclipse está en el medio. */
const LIGHT = [1, -0.7, -1]

function Slab({ i }: { i: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const art = stone(awards[i].id, LIGHT[i])
    const c = ref.current!
    c.width = art.width
    c.height = art.height
    c.getContext('2d')!.drawImage(art, 0, 0)
  }, [i])
  return <canvas ref={ref} role="img" aria-label={`${tr('Losa tallada', 'Carved slab')}: ${awards[i].carving}`} />
}

/** Los podios en game jams, tallados en piedra. Se abre desde Perfil y desde Trayectoria (ver App). */
export function Awards({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const back = useRef<HTMLCanvasElement>(null)
  const [out, setOut] = useState(false)

  // Las losas se calculan de a una mientras la página está quieta, para que al abrir ya estén.
  useEffect(() => {
    let i = 0
    let id = window.setTimeout(function next() {
      if (i >= awards.length) return
      stone(awards[i].id, LIGHT[i])
      i++
      id = window.setTimeout(next, 500)
    }, 3500)
    return () => clearTimeout(id)
  }, [])

  const leave = useCallback(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return ref.current!.close()
    setOut(true)
    setTimeout(() => ref.current?.close(), 320)
  }, [])

  useEffect(() => {
    if (!open) return
    ref.current!.showModal()
    let timer = 0
    const paint = () => {
      const c = back.current!
      const k = Math.min(1, 1600 / innerWidth) * (innerWidth < 700 ? 2 : 1)
      c.width = innerWidth * k
      c.height = innerHeight * k
      paintAwards(c.getContext('2d')!, c.width, c.height)
    }
    paint()
    const resize = () => {
      clearTimeout(timer)
      timer = window.setTimeout(paint, 180)
    }
    addEventListener('resize', resize)
    return () => {
      clearTimeout(timer)
      removeEventListener('resize', resize)
    }
  }, [open])

  return (
    <dialog
      className="awards"
      data-out={out || undefined}
      ref={ref}
      aria-label={tr('Premios en game jams', 'Game jam awards')}
      onCancel={(e) => {
        e.preventDefault()
        leave()
      }}
      onClose={() => {
        setOut(false)
        onClose()
      }}
    >
      {open && (
        <>
          <canvas className="awards-back" ref={back} aria-hidden="true" />
          <h2>{tr('Premios en game jams', 'Game jam awards')}</h2>
          <ol>
            {awards.map((a, i) => (
              <li key={a.id} style={{ ['--x' as string]: SPOTS[i].x, ['--w' as string]: SPOTS[i].w, ['--i' as string]: i } as CSSProperties}>
                <div className="award-stone"><Slab i={i} /></div>
                <div className="award-text">
                  <p className="award-place" aria-label={a.place === 1 ? tr('Primer puesto', 'First place') : tr('Segundo puesto', 'Second place')}>{a.place}<sup>{a.place === 1 ? tr('er', 'st') : tr('do', 'nd')}</sup></p>
                  <h3>{a.title}</h3>
                  <p>{a.detail}</p>
                </div>
              </li>
            ))}
          </ol>
          <button type="button" className="contact-close" onClick={leave} aria-label={tr('Cerrar', 'Close')}><Icon name="close" /></button>
        </>
      )}
    </dialog>
  )
}
