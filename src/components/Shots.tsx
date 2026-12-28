import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { tr } from '../i18n'
import { dab, pick, rng, type G, type Rng } from '../scene/brush'
import { Icon } from './Icon'

/** La captura pintada sobre la escena: sin marco, los bordes son las pasadas del pincel. */
function paintShot(c: HTMLCanvasElement, img: HTMLImageElement) {
  const W = 1600, H = 960
  c.width = W
  c.height = H
  const g = c.getContext('2d')!
  const mask = document.createElement('canvas')
  mask.width = W
  mask.height = H
  const m = mask.getContext('2d')!
  const r = rng(7)
  m.fillRect(110, 84, W - 220, H - 168)
  const rows = 11
  for (let i = 0; i < rows; i++) {
    const y = 84 + (i * (H - 168)) / (rows - 1)
    const from = 24 + r() * 130
    const to = W - 24 - r() * 130
    const tilt = (r() - 0.5) * 0.02
    for (let k = 0; k < 3; k++) dab(m, r, (from + to) / 2, y + (r() - 0.5) * 18, (to - from) * 1.15, 84, tilt, '#000', 1)
  }
  m.globalCompositeOperation = 'source-in'
  m.drawImage(img, 0, 0, W, H)
  // Debajo, pintura azul que asoma por los bordes: si no, una captura oscura se pierde en el fondo.
  for (let i = 0; i < 130; i++) {
    const side = i % 2 ? 1 : -1
    const lateral = i < 56
    const x = lateral ? W / 2 + side * (W / 2 - 80 - r() * 60) : 180 + r() * (W - 360)
    const y = lateral ? 100 + r() * (H - 200) : H / 2 + side * (H / 2 - 52 - r() * 24)
    dab(g, r, x, y, 110 + r() * 140, 34 + r() * 22, (r() - 0.5) * 0.06, pick(r, ['#2f3fa8', '#4a5fcb', '#8c9ce6', '#d6dcf5']), 0.85)
  }
  g.drawImage(mask, 0, 0)
}

/** La captura nueva entra a brochazos sobre la anterior. Devuelve cómo cortar la animación. */
function brushIn(c: HTMLCanvasElement, next: HTMLCanvasElement) {
  const g = c.getContext('2d')!
  const W = next.width, H = next.height
  const layer = () => Object.assign(document.createElement('canvas'), { width: W, height: H })
  const old = layer(), mask = layer(), part = layer()
  old.getContext('2d')!.drawImage(c, 0, 0)
  const m = mask.getContext('2d')!
  const p = part.getContext('2d')!
  const r = rng(5)
  const ROWS = 7, STEPS = 16, MS = 900
  let done = 0, raf = 0
  const start = performance.now()
  const frame = (now: number) => {
    const t = Math.min(1, (now - start) / MS)
    // Pasadas en zigzag, de arriba hacia abajo.
    for (; done < Math.floor(t * ROWS * STEPS); done++) {
      const row = Math.floor(done / STEPS)
      const x = (done % STEPS) / (STEPS - 1)
      dab(m, r, (row % 2 ? 1 - x : x) * W, ((row + 0.5) / ROWS) * H + (r() - 0.5) * 30, 260, (H / ROWS) * 1.5, (r() - 0.5) * 0.12, '#000', 1)
    }
    if (t === 1) m.fillRect(0, 0, W, H)
    p.globalCompositeOperation = 'copy'
    p.drawImage(next, 0, 0)
    p.globalCompositeOperation = 'destination-in'
    p.drawImage(mask, 0, 0)
    g.clearRect(0, 0, W, H)
    g.drawImage(old, 0, 0)
    g.globalCompositeOperation = 'destination-out'
    g.drawImage(mask, 0, 0)
    g.globalCompositeOperation = 'source-over'
    g.drawImage(part, 0, 0)
    if (t < 1) raf = requestAnimationFrame(frame)
  }
  raf = requestAnimationFrame(frame)
  return () => cancelAnimationFrame(raf)
}

const MAX = 5

/** La captura a pantalla completa: rueda o pellizco para acercar, arrastrar para moverse, doble toque para ir y volver. */
function Zoom({ src, alt, onClose }: { src: string; alt: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const img = useRef<HTMLImageElement>(null)
  const view = useRef({ k: 1, x: 0, y: 0 })
  const fingers = useRef(new Map<number, { x: number; y: number }>())

  /** Acerca dejando quieto el punto (px, py), medido desde el centro de la pantalla. */
  const move = (k: number, px: number, py: number, dx = 0, dy = 0) => {
    const v = view.current
    const next = Math.min(MAX, Math.max(1, k))
    const f = next / v.k
    const el = img.current!
    const maxX = Math.max(0, (el.offsetWidth * next - innerWidth) / 2)
    const maxY = Math.max(0, (el.offsetHeight * next - innerHeight) / 2)
    v.x = Math.min(maxX, Math.max(-maxX, px - (px - v.x) * f + dx))
    v.y = Math.min(maxY, Math.max(-maxY, py - (py - v.y) * f + dy))
    v.k = next
    el.style.transform = `translate(${v.x}px, ${v.y}px) scale(${next})`
  }
  const at = (x: number, y: number) => [x - innerWidth / 2, y - innerHeight / 2] as const

  useEffect(() => {
    const d = ref.current!
    d.showModal()
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      move(view.current.k * Math.exp(-e.deltaY * 0.0015), ...at(e.clientX, e.clientY))
    }
    d.addEventListener('wheel', onWheel, { passive: false })
    return () => d.removeEventListener('wheel', onWheel)
  }, [])

  const drag = (e: PointerEvent) => {
    const map = fingers.current
    const was = map.get(e.pointerId)
    if (!was) return
    const now = { x: e.clientX, y: e.clientY }
    const other = [...map].find(([id]) => id !== e.pointerId)?.[1]
    map.set(e.pointerId, now)
    const k = view.current.k
    if (!other) return move(k, 0, 0, now.x - was.x, now.y - was.y)
    const grow = Math.hypot(now.x - other.x, now.y - other.y) / (Math.hypot(was.x - other.x, was.y - other.y) || 1)
    move(k * grow, ...at((now.x + other.x) / 2, (now.y + other.y) / 2), (now.x - was.x) / 2, (now.y - was.y) / 2)
  }
  const lift = (e: PointerEvent) => fingers.current.delete(e.pointerId)

  return (
    <dialog ref={ref} className="zoom" onClose={(e) => { e.stopPropagation(); onClose() }} aria-label={alt}>
      <img
        ref={img}
        src={src}
        alt={alt}
        draggable={false}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
        }}
        onPointerMove={drag}
        onPointerUp={lift}
        onPointerCancel={lift}
        onDoubleClick={(e) => move(view.current.k > 1 ? 1 : 2.5, ...at(e.clientX, e.clientY))}
      />
      <button type="button" className="show-close" onClick={() => ref.current!.close()} aria-label={tr('Cerrar', 'Close')}><Icon name="close" /></button>
    </dialog>
  )
}

type Brush = (g: G, r: Rng, w: number, h: number) => void

/** Un lienzo chico que se pinta una vez. */
function Paint({ seed, w, h, paint }: { seed: number; w: number; h: number; paint: Brush }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const g = ref.current!.getContext('2d')!
    g.clearRect(0, 0, w, h)
    paint(g, rng(seed), w, h)
  })
  return <canvas ref={ref} width={w} height={h} aria-hidden="true" />
}

/** Una pelotita de óleo: toques cortos que giran sobre el centro. */
const dot = (colors: string[]): Brush => (g, r, w, h) => {
  for (let i = 0; i < 16; i++) {
    const a = r() * 6.28
    dab(g, r, w / 2 + Math.cos(a) * 5, h / 2 + Math.sin(a) * 5, 13, 8, a + 1.57, pick(r, colors), 0.95)
  }
}

/** Las capturas dentro del panel: pasan solas, las pelotitas eligen y con un toque se amplía. */
export function Shots({ shots, title }: { shots: string[]; title: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [at, setAt] = useState(0)
  const [zoom, setZoom] = useState(false)
  const painted = useRef(false)
  const alt = `${title}, ${tr('captura', 'screenshot')} ${at + 1}`

  useEffect(() => {
    const img = new Image()
    let stop = () => {}
    img.onload = () => {
      const c = canvas.current!
      // La primera se pinta directo.
      if (!painted.current || matchMedia('(prefers-reduced-motion: reduce)').matches) {
        painted.current = true
        return paintShot(c, img)
      }
      const next = document.createElement('canvas')
      paintShot(next, img)
      stop = brushIn(c, next)
    }
    img.src = shots[at]
    return () => { img.onload = null; stop() }
  }, [at, shots])

  // Pasan solas; elegir una o ampliarla vuelve a contar el tiempo.
  useEffect(() => {
    if (zoom || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setTimeout(() => setAt((at + 1) % shots.length), 4000)
    return () => clearTimeout(id)
  }, [at, zoom, shots])

  return (
    <div className="shots">
      <button type="button" className="shots-view" onClick={() => setZoom(true)} aria-label={tr('Ampliar la captura', 'Enlarge the screenshot')}>
        <canvas ref={canvas} role="img" aria-label={alt} />
      </button>
      <div className="shots-dots">
        {shots.map((shot, i) => (
          <button key={shot} type="button" aria-pressed={i === at} aria-label={`${tr('Captura', 'Screenshot')} ${i + 1}`} onClick={() => setAt(i)}>
            <Paint seed={11 + i} w={36} h={36} paint={i === at ? dot(['#f6dc9a', '#e9c06a', '#fff3cf']) : dot(['#6d7bc8', '#8c9ce6', '#4a5fcb'])} />
          </button>
        ))}
      </div>
      {zoom && <Zoom src={shots[at]} alt={alt} onClose={() => setZoom(false)} />}
    </div>
  )
}
