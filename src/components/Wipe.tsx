import { forwardRef, useImperativeHandle, useRef } from 'react'
import { clamp, dab, pick, rng, type G } from '../scene/brush'
import { capeWipe } from './capeWipe'
import { shatterWipe } from './shatterWipe'
import { unfoldWipe } from './unfoldWipe'
import { animate, nextFrame, wait, type Point } from './wipeKit'

/** Cada pantalla entra a su manera. `unfold`: el plano doblado que se abre (Perfil). `ink`: tinta negra desde el clic (Habilidades).
 *  `shatter`: grietas de luz que bajan hasta el pie del árbol (Proyectos). `paint`: brochazos blancos y un anillo (Trayectoria).
 *  `cape`: la capa de Megumin, para volver al menú. */
export type WipeStyle = 'unfold' | 'ink' | 'shatter' | 'paint' | 'cape'

export type WipeHandle = {
  /** Tapa la pantalla desde `origin`, llama a `swap` cuando no se ve nada y vuelve a abrir. */
  run: (origin: Point | null, swap: () => void, style?: WipeStyle) => void
}

/** Brochazos que entran por la derecha hasta tapar todo; al abrir, un anillo claro cruza la pantalla. */
async function paintWipe(g: G, W: number, H: number, swap: () => void) {
  const r = rng(21)
  const big = Math.max(W, H)
  const strokes = Array.from({ length: 900 }, () => {
    const x = r() * W * 1.1, y = r() * H
    return { x, y, at: (1 - x / (W * 1.1)) * 0.62 + r() * 0.3, len: big * (0.05 + r() * 0.16), wid: big * (0.008 + r() * 0.03) }
  }).sort((a, b) => a.at - b.at)
  let next = 0
  await animate(680, (t) => {
    // Se acumula sobre lo anterior: no hay que redibujar todo en cada cuadro.
    for (; next < strokes.length && strokes[next].at <= t; next++) {
      const s = strokes[next]
      dab(g, r, s.x, s.y, s.len, s.wid, (r() - 0.5) * 0.5, pick(r, ['#ffffff', '#e3e5e7', '#cfd9e0', '#e9ebed']), 1)
    }
    if (t > 0.7) {
      g.globalAlpha = (t - 0.7) * 0.9
      g.fillStyle = '#e3e5e7'
      g.fillRect(0, 0, W, H)
      g.globalAlpha = 1
    }
  })
  g.fillStyle = '#e3e5e7'
  g.fillRect(0, 0, W, H)
  swap()
  await wait(60)
  await nextFrame()
  await animate(1000, (t) => {
    g.clearRect(0, 0, W, H)
    const cover = 1 - clamp(t / 0.55)
    if (cover > 0) {
      g.globalAlpha = cover
      g.fillStyle = '#e3e5e7'
      g.fillRect(0, 0, W, H)
    }
    // El anillo sale de la flor, a la derecha, y se afina al alejarse.
    const e = 1 - (1 - t) ** 2.2
    g.globalAlpha = (1 - t) * 0.8
    g.strokeStyle = '#f4fbff'
    g.lineWidth = big * 0.055 * (1 - e * 0.75)
    g.beginPath()
    g.arc(W * 0.92, H * 0.5, big * 1.05 * e, 0, 7)
    g.stroke()
    g.globalAlpha = 1
  })
  g.clearRect(0, 0, W, H)
}

/** Tinta que se corre desde donde se hizo clic hasta dejar todo negro. */
async function inkWipe(g: G, W: number, H: number, from: Point, swap: () => void) {
  const r = rng(37)
  const far = Math.hypot(Math.max(from.x, W - from.x), Math.max(from.y, H - from.y))
  const drops = Array.from({ length: 760 }, () => {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * far
    return { a, d, at: (d / far) * 0.72 + r() * 0.16 }
  }).sort((a, b) => a.at - b.at)
  let next = 0
  await animate(560, (t) => {
    for (; next < drops.length && drops[next].at <= t; next++) {
      const { a, d } = drops[next]
      dab(g, r, from.x + Math.cos(a) * d, from.y + Math.sin(a) * d, far * (0.08 + r() * 0.13), far * (0.03 + r() * 0.05), a + 1.4 + r() * 0.5, '#000', 1)
    }
    if (t > 0.75) {
      g.globalAlpha = (t - 0.75) * 0.8
      g.fillStyle = '#000'
      g.fillRect(0, 0, W, H)
      g.globalAlpha = 1
    }
  })
  g.fillStyle = '#000'
  g.fillRect(0, 0, W, H)
  swap()
  await wait(60)
  await nextFrame()
  await animate(380, (t) => {
    g.clearRect(0, 0, W, H)
    g.globalAlpha = 1 - t
    g.fillStyle = '#000'
    g.fillRect(0, 0, W, H)
    g.globalAlpha = 1
  })
}

/** Lienzo donde se dibujan las transiciones entre pantallas. */
export const Wipe = forwardRef<WipeHandle>(function Wipe(_, ref) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const queue = useRef(Promise.resolve())

  const play = async (origin: Point | null, swap: () => void, style: WipeStyle) => {
    const el = canvas.current!
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return swap()
    const W = (el.width = innerWidth)
    const H = (el.height = innerHeight)
    const g = el.getContext('2d')!
    el.style.visibility = 'visible'

    const from = origin ?? { x: W / 2, y: H / 2 }
    if (style === 'cape') await capeWipe(g, W, H, swap)
    else if (style === 'paint') await paintWipe(g, W, H, swap)
    else await { ink: inkWipe, shatter: shatterWipe, unfold: unfoldWipe }[style](g, W, H, from, swap)
    el.style.visibility = 'hidden'
  }

  useImperativeHandle(ref, () => ({
    run: (origin, swap, style = 'cape') => {
      queue.current = queue.current.then(() => play(origin, swap, style))
    },
  }))

  return <canvas className="wipe" ref={canvas} aria-hidden="true" />
})
