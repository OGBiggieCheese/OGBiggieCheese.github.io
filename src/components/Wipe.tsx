import { forwardRef, useImperativeHandle, useRef } from 'react'
import { clamp, dab, noise, pick, rng, type G } from '../scene/brush'
import { cloudWipe } from './cloudWipe'
import { shatterWipe } from './shatterWipe'
import { unfoldWipe } from './unfoldWipe'
import { animate, nextFrame, wait, type Point } from './wipeKit'

/** Cada pantalla entra a su manera. `unfold`: el plano doblado que se abre (Perfil). `ink`: tinta negra desde el clic (Habilidades).
 *  `shatter`: grietas de luz que bajan hasta el pie del árbol (Proyectos). `paint`: brochazos blancos y un anillo (Trayectoria).
 *  `clouds`: las nubes de la portada, para volver al menú. */
export type WipeStyle = 'unfold' | 'ink' | 'shatter' | 'paint' | 'clouds'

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
    // Por detrás se tapan los huecos donde el pincel ya pasó: no queda nada del menú a rayas.
    const done = W * 1.1 * (1 - clamp((t - 0.3) / 0.62))
    g.globalCompositeOperation = 'destination-over'
    g.fillStyle = '#d6dde3'
    g.fillRect(done, 0, W, H)
    g.globalCompositeOperation = 'source-over'
  })
  // La pintura queda a la vista mientras se arma la página: nunca hay un gris vacío.
  const paint = document.createElement('canvas')
  paint.width = W
  paint.height = H
  paint.getContext('2d')!.drawImage(g.canvas, 0, 0)
  swap()
  await wait(60)
  await nextFrame()
  // La pintura se seca y deja ver el papel de la página.
  await animate(480, (t) => {
    g.clearRect(0, 0, W, H)
    g.globalAlpha = 1 - t * t * (3 - 2 * t)
    g.drawImage(paint, 0, 0)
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
    // Por detrás, el centro de la mancha se llena parejo; las pinceladas solo dibujan el borde.
    g.globalCompositeOperation = 'destination-over'
    g.fillStyle = '#000'
    g.beginPath()
    const size = far * 1.12 * clamp((t - 0.08) / 0.76)
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2
      const R = size * (0.8 + 0.2 * noise(9 + Math.cos(a) * 2.6 + t, 9 + Math.sin(a) * 2.6))
      g.lineTo(from.x + Math.cos(a) * R, from.y + Math.sin(a) * R)
    }
    g.fill()
    g.globalCompositeOperation = 'source-over'
  })
  g.fillStyle = '#000'
  g.fillRect(0, 0, W, H)
  swap()
  await nextFrame()
  await animate(100, (t) => {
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
    if (style === 'clouds') await cloudWipe(g, W, H, swap)
    else if (style === 'paint') await paintWipe(g, W, H, swap)
    else await { ink: inkWipe, shatter: shatterWipe, unfold: unfoldWipe }[style](g, W, H, from, swap)
    el.style.visibility = 'hidden'
  }

  useImperativeHandle(ref, () => ({
    run: (origin, swap, style = 'clouds') => {
      queue.current = queue.current.then(() => play(origin, swap, style))
    },
  }))

  return <canvas className="wipe" ref={canvas} aria-hidden="true" />
})
