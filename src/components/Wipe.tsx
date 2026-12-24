import { forwardRef, useImperativeHandle, useRef } from 'react'
import { clamp, dab, pick, rng, type G } from '../scene/brush'
import { shatterWipe } from './shatterWipe'
import { animate, nextFrame, wait, type Point } from './wipeKit'

/** `mosaic`: rombos negros y dorados. `paint`: brochazos de blanco y un anillo que se abre. `ink`: tinta negra desde el clic; la pantalla que entra arranca a oscuras.
 *  `shatter`: grietas de luz que bajan hasta el pie del árbol. */
export type WipeStyle = 'mosaic' | 'paint' | 'ink' | 'shatter'

export type WipeHandle = {
  /** Tapa la pantalla desde `origin`, llama a `swap` cuando no se ve nada y vuelve a abrir. */
  run: (origin: Point | null, swap: () => void, style?: WipeStyle) => void
}

const COVER = 720
const HOLD = 420
const OPEN = 950
/** Cuánto tarda la onda en cruzar la pantalla, respecto de lo que tarda cada rombo. */
const SPREAD = 1.7

type Cell = { x: number; y: number; late: number; tint: string }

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

/** Transición entre pantallas: un mosaico de rombos que nace en el clic, un emblema de brújula y otra onda que abre. */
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

    if (style !== 'mosaic') {
      if (style === 'paint') await paintWipe(g, W, H, swap)
      else await (style === 'ink' ? inkWipe : shatterWipe)(g, W, H, origin ?? { x: W / 2, y: H / 2 }, swap)
      el.style.visibility = 'hidden'
      return
    }

    const size = Math.max(26, Math.min(W, H) / 15)
    const r = rng(5)
    const cells: Cell[] = []
    for (let j = -1; j <= H / size + 1; j++) {
      for (let i = -1; i <= W / size + 1; i++) {
        const k = r()
        cells.push({
          x: (i + (j % 2 ? 0.5 : 0)) * size, y: j * size, late: r() * 0.14,
          tint: k < 0.07 ? '#e9c06a' : k < 0.17 ? '#8e98ae' : k < 0.34 ? '#26315c' : '#0b0d16',
        })
      }
    }

    const mosaic = (from: { x: number; y: number }, t: number, closing: boolean) => {
      const far = Math.hypot(Math.max(from.x, W - from.x), Math.max(from.y, H - from.y))
      g.clearRect(0, 0, W, H)
      for (const c of cells) {
        const wave = (Math.hypot(c.x - from.x, c.y - from.y) / far) * 0.86 + c.late
        let k = clamp(t * (1 + SPREAD) - wave * SPREAD)
        if (!closing) k = 1 - k
        if (k <= 0) continue
        const grow = k * k * (3 - 2 * k)
        const R = size * 1.04 * grow
        const turn = (1 - grow) * 0.9
        const cos = Math.cos(turn) * R, sin = Math.sin(turn) * R
        g.beginPath()
        g.moveTo(c.x + cos, c.y + sin)
        g.lineTo(c.x - sin, c.y + cos)
        g.lineTo(c.x - cos, c.y - sin)
        g.lineTo(c.x + sin, c.y - cos)
        g.closePath()
        g.fillStyle = '#0b0d16'
        g.fill()
        // En el frente de la onda los rombos brillan; al asentarse quedan negros.
        const spark = 1 - clamp((k - 0.55) / 0.45)
        if (spark > 0) {
          g.globalAlpha = spark
          g.fillStyle = c.tint
          g.fill()
          g.strokeStyle = '#e9c06a'
          g.lineWidth = 1
          g.stroke()
          g.globalAlpha = 1
        }
      }
    }

    /** Brújula dorada: `t` la dibuja (0..1) y `fade` la apaga. */
    const emblem = (t: number, fade: number) => {
      const R = Math.min(W, H) * 0.1
      const ease = 1 - (1 - clamp(t)) ** 3
      g.save()
      g.translate(W / 2, H / 2)
      g.globalAlpha = fade
      g.strokeStyle = g.fillStyle = '#e9c06a'
      g.lineWidth = 1.5
      g.beginPath()
      g.arc(0, 0, R * (1 + (1 - fade) * 0.5), -Math.PI / 2, -Math.PI / 2 + ease * Math.PI * 2)
      g.stroke()
      g.beginPath()
      g.arc(0, 0, R * 0.8, Math.PI / 2, Math.PI / 2 - ease * Math.PI * 2, true)
      g.stroke()
      for (const side of [-1, 1]) {
        g.fillRect(side * R * 1.25, -0.75, side * ease * W * 0.22, 1.5)
        g.save()
        g.translate(side * R * 1.25, 0)
        g.rotate(Math.PI / 4)
        g.fillRect(-3, -3, 6 * ease, 6 * ease)
        g.restore()
      }
      g.rotate((1 - ease) * -2.2)
      g.beginPath()
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2
        const d = R * ease * (i % 2 ? 0.13 : i % 4 ? 0.36 : 0.68)
        g.lineTo(Math.cos(a) * d, Math.sin(a) * d)
      }
      g.fill()
      g.restore()
    }

    const middle = { x: W / 2, y: H / 2 }
    const black = () => {
      g.fillStyle = '#0b0d16'
      g.fillRect(0, 0, W, H)
    }
    await animate(COVER, (t) => {
      mosaic(origin ?? middle, t, true)
    })
    await animate(HOLD, (t) => {
      black()
      emblem(t, 1)
    })
    // Con la pantalla tapada, montar la vista nueva puede tardar sin que se note.
    swap()
    await wait(60)
    await nextFrame()
    await animate(OPEN, (t) => {
      mosaic(middle, t, false)
      const fade = 1 - clamp(t * 3.2)
      if (fade > 0) emblem(1, fade)
    })
    g.clearRect(0, 0, W, H)
    el.style.visibility = 'hidden'
  }

  useImperativeHandle(ref, () => ({
    run: (origin, swap, style = 'mosaic') => {
      queue.current = queue.current.then(() => play(origin, swap, style))
    },
  }))

  return <canvas className="wipe" ref={canvas} aria-hidden="true" />
})
