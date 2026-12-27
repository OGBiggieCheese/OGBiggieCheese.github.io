import { useEffect, useRef } from 'react'
import { dab, lerp, pick, rng, type G } from '../scene/brush'

const W = 64
const H = 34

/** Dos brazos en punta, con los mismos toques y tonos que las alas del eclipse. */
function paint(g: G) {
  const r = rng(31)
  for (const side of [-1, 1]) {
    const ang = Math.atan2(18, -side * 25)
    // Cada brazo se pinta solo de su lado: en la punta no asoman las colas de los trazos del otro.
    g.save()
    g.beginPath()
    g.rect(side < 0 ? 0 : W / 2, 0, W / 2, H)
    g.clip()
    for (let i = 0; i < 46; i++) {
      const t = r()
      const color = pick(r, ['#ffffff', '#ffffff', '#e4e2f8', '#c9c5ee', '#f5efff', '#ffe887'])
      dab(g, r, W / 2 + side * t * 25 + (r() - 0.5) * 2.5, lerp(26, 8, t) + (r() - 0.5) * 3, 5 + r() * 8, 1.2 + r() * 3 * (1 - t * 0.5), ang + (r() - 0.5) * 0.15, color, 0.55 + r() * 0.45)
    }
    g.restore()
  }
}

/** En la portada: avisa que se puede bajar. El clic lo atraviesa hasta el botón de entrar. */
export function ScrollHint() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = canvas.current!
    const dpr = Math.min(devicePixelRatio || 1, 2)
    c.width = W * dpr
    c.height = H * dpr
    const g = c.getContext('2d')!
    g.scale(dpr, dpr)
    paint(g)
  }, [])
  return <canvas className="scroll-hint" ref={canvas} aria-hidden="true" />
}
