/** Óleo a la manera de Van Gogh: pinceladas cargadas que siguen una corriente y giran alrededor de los remolinos. */
import { lerp, pick, type G, type Rng } from './brush'

/** Dirección de la pincelada en un punto. */
export type Field = (x: number, y: number) => number
/** Remolino: centro, radio y sentido de giro. */
export type Eye = { x: number; y: number; r: number; dir?: 1 | -1 }

/** Corriente que sigue `base` y se curva al pasar cerca de cada remolino. */
export const current = (base: Field, eyes: readonly Eye[]): Field => (x, y) => {
  const a = base(x, y)
  let vx = Math.cos(a), vy = Math.sin(a)
  for (const e of eyes) {
    const dx = x - e.x, dy = y - e.y
    const d = Math.hypot(dx, dy) || 1
    const k = 4 * Math.exp(-((d / e.r) ** 2) * 1.6) * (e.dir ?? 1)
    vx += (-dy / d) * k
    vy += (dx / d) * k
  }
  return Math.atan2(vy, vx)
}

/** Una pincelada: el trazo dobla con la corriente, y cada cerda sale de un tono apenas distinto. */
export function stroke(g: G, r: Rng, x: number, y: number, len: number, wid: number, field: Field, tones: readonly string[], alpha: number) {
  const steps = 5
  const pts: [number, number, number][] = []
  let px = x, py = y
  for (let i = 0; i <= steps; i++) {
    const a = field(px, py)
    pts.push([px, py, a])
    px += (Math.cos(a) * len) / steps
    py += (Math.sin(a) * len) / steps
  }
  const main = pick(r, tones)
  g.lineCap = 'round'
  g.lineJoin = 'round'
  const n = wid > 3 ? 4 : 2
  for (let i = 0; i < n; i++) {
    const off = ((i + 0.5) / n - 0.5) * wid
    g.strokeStyle = r() < 0.72 ? main : pick(r, tones)
    g.globalAlpha = alpha * (0.6 + r() * 0.4)
    g.lineWidth = (wid / n) * (0.75 + r() * 0.6)
    g.beginPath()
    // Las cerdas no arrancan ni terminan juntas.
    const end = steps - (r() < 0.35 ? 1 : 0)
    for (let k = r() < 0.35 ? 1 : 0; k <= end; k++) g.lineTo(pts[k][0] - Math.sin(pts[k][2]) * off, pts[k][1] + Math.cos(pts[k][2]) * off)
    g.stroke()
  }
  g.globalAlpha = 1
}

/** Estrella: un corazón macizo de luz y, alrededor, coronas de pinceladas que se pierden en la noche. */
export function halo(g: G, r: Rng, x: number, y: number, size: number, heart: readonly string[], rim: readonly string[], alpha: number) {
  const around: Field = (px, py) => Math.atan2(py - y, px - x) + Math.PI / 2
  // De afuera hacia adentro: la luz queda arriba.
  for (let ring = 7; ring >= 0; ring--) {
    const t = ring / 7
    const d = size * t
    const n = Math.round(4 + ring * 3.4)
    for (let i = 0; i < n; i++) {
      if (r() < (t - 0.5) * 0.7) continue
      const a = ((i + r() * 0.8) / n) * Math.PI * 2
      const q = d * (0.93 + r() * 0.14)
      stroke(g, r, x + Math.cos(a) * q, y + Math.sin(a) * q, size * (0.12 + t * 0.3), size * lerp(0.2, 0.12, t), around, t < 0.45 ? heart : rim, Math.min(1, alpha * lerp(1.5, 0.45, t)))
    }
  }
  for (let i = 0; i < 7; i++) stroke(g, r, x + (r() - 0.6) * size * 0.2, y + (r() - 0.5) * size * 0.2, size * 0.16, size * 0.12, () => 0.4, ['#fffbe9', heart[0]], 0.95)
}
