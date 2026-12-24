/** Capa animada: corriente del vórtice, pulsos en las raíces y motas doradas. */
import { lerp, rng, pick, type G, type Pt } from './brush'
import { tendrils, wingPoint, type Tendril } from './title'

type Flow = { side: number; k: number; t: number; v: number; color: string; w: number }
type Pulse = { path: Tendril; t: number; v: number }
type Mote = { x: number; y: number; v: number; s: number; a: number; color: string }

export class Live {
  private flows: Flow[] = []
  private pulses: Pulse[] = []
  private motes: Mote[] = []
  private W: number
  private H: number

  constructor(W: number, H: number) {
    this.W = W
    this.H = H
    const r = rng(3)
    this.flows = Array.from({ length: 300 }, () => ({
      side: r() < 0.5 ? -1 : 1, k: r(), t: r(), v: 0.05 + r() * 0.08,
      color: pick(r, ['#ffffff', '#ffe68f', '#ffc23f', '#d9d6ff', '#ffffff']), w: 0.8 + r() * 2.2,
    }))
    const paths = tendrils(W, H)
    this.pulses = paths.map((path) => ({ path, t: r(), v: 0.09 + r() * 0.12 }))
    this.motes = Array.from({ length: 54 }, () => ({
      x: r(), y: r(), v: 0.008 + r() * 0.02, s: 1.5 + r() * 4, a: r() * 6, color: pick(r, ['#ffd977', '#fff2c8', '#a9c3ff']),
    }))
  }

  /** `lift`: cuántos píxeles subió la capa del vórtice por el movimiento de cámara. */
  draw(g: G, dt: number, time: number, lift: number) {
    const { W, H } = this
    g.clearRect(0, 0, W, H)
    g.lineCap = 'round'
    if (lift < H * 0.86) {
      g.save()
      g.translate(0, -lift)
      for (const f of this.flows) {
        f.t -= dt * f.v * (1.5 - Math.max(f.t, 0) * 0.7)
        if (f.t < -0.6) f.t = 1
        let a: Pt
        let b: Pt
        if (f.t >= 0) {
          a = wingPoint(f.side, f.k, f.t, W / 2, H)
          b = wingPoint(f.side, f.k, Math.min(1, f.t + 0.02), W / 2, H)
        } else {
          const y = H * (0.47 - f.t * 0.6)
          a = { x: W / 2 + (f.k - 0.5) * 5, y }
          b = { x: a.x, y: y - H * 0.03 }
        }
        g.globalAlpha = 0.75 * Math.min(1, (1 - f.t) * 5, (f.t + 0.6) * 4)
        g.strokeStyle = f.color
        g.lineWidth = f.w * (f.t > 0 ? 0.6 + f.t : 0.5)
        g.beginPath()
        g.moveTo(a.x, a.y)
        g.lineTo(b.x, b.y)
        g.stroke()
      }
      for (const p of this.pulses) {
        p.t = (p.t + dt * p.v) % 1.25
        if (p.t >= 1) continue
        const n = p.path.pts.length - 1
        const i = Math.floor(p.t * n)
        g.globalAlpha = Math.sin(p.t * Math.PI) * 0.9
        g.strokeStyle = p.path.gold ? '#fff3bf' : '#e3f3ff'
        g.lineWidth = lerp(3.2, 1.2, p.t)
        g.beginPath()
        for (let j = Math.max(0, i - 5); j <= i; j++) {
          const q = p.path.pts[j]
          if (j === Math.max(0, i - 5)) g.moveTo(q.x, q.y)
          else g.lineTo(q.x, q.y)
        }
        g.stroke()
      }
      g.restore()
    }
    for (const m of this.motes) {
      m.y = (m.y + dt * m.v) % 1
      const y = (((m.y * H - lift * 0.9) % H) + H) % H
      const x = m.x * W + Math.sin(time * 0.4 + m.a) * 18
      g.save()
      g.translate(x, y)
      g.rotate(time * 0.3 + m.a)
      g.globalAlpha = 0.35 + 0.35 * Math.sin(time + m.a * 3)
      g.fillStyle = m.color
      g.fillRect(-m.s / 2, -m.s / 2, m.s, m.s)
      g.restore()
    }
    g.globalAlpha = 1
  }
}
