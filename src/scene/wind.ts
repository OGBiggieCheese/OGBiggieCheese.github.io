/** Pintura que corre: pinceladas que avanzan con una corriente y estrellas que giran despacio. */
import { rng, type G, type Pt, type Rng } from './brush'
import { halo, type Field } from './oil'

type Gust = { pts: Pt[]; age: number; life: number; v: number; w: number; color: string }
type Spec = {
  n: number
  u: number
  field: Field
  /** Dónde nace una pincelada. */
  spot: (r: Rng) => Pt
  /** Dónde se corta. */
  out: (p: Pt) => boolean
  tones: (p: Pt) => readonly string[]
  /** Cuánto crece y se apura según el lugar: para el piso en perspectiva. */
  near?: (p: Pt) => number
  alpha?: number
}

export class Wind {
  private r = rng(90)
  private s: Spec
  private gusts: Gust[]

  constructor(s: Spec) {
    this.s = s
    this.gusts = Array.from({ length: s.n }, () => this.born(this.r()))
  }

  private born(head = 0): Gust {
    const { r, s } = this
    const p = s.spot(r), tones = s.tones(p)
    const life = 3.5 + r() * 4
    return { pts: [p], age: head * life, life, v: s.u * (2.6 + r() * 3.6), w: s.u * (0.22 + r() * 0.3), color: tones[Math.floor(r() * tones.length)] }
  }

  draw(g: G, dt: number) {
    const { u, field, out, near, alpha = 0.6 } = this.s
    g.lineCap = g.lineJoin = 'round'
    this.gusts.forEach((s, i) => {
      s.age += dt
      const tip = s.pts[s.pts.length - 1]
      const a = field(tip.x, tip.y), k = near ? near(tip) : 1
      const next = { x: tip.x + Math.cos(a) * s.v * k * dt, y: tip.y + Math.sin(a) * s.v * k * dt }
      // La punta avanza en cada cuadro; el resto del trazo guarda por dónde pasó.
      const prev = s.pts[s.pts.length - 2]
      if (prev && Math.hypot(tip.x - prev.x, tip.y - prev.y) < u * 0.8 * k) s.pts[s.pts.length - 1] = next
      else s.pts.push(next)
      if (s.pts.length > 13) {
        s.pts.shift()
        // Si quedó girando en el ojo de un remolino, se apaga antes de cerrar un anillo.
        if (Math.hypot(next.x - s.pts[0].x, next.y - s.pts[0].y) < u * 6 * k) s.age = Math.max(s.age, s.life - 0.9)
      }
      if (s.age > s.life || out(next)) return void (this.gusts[i] = this.born())
      const w = s.w * k
      g.globalAlpha = alpha * Math.min(1, s.age / 0.9, (s.life - s.age) / 0.9)
      g.strokeStyle = s.color
      g.lineWidth = w
      g.beginPath()
      for (const p of s.pts) g.lineTo(p.x, p.y)
      g.stroke()
      // Segunda cerda, al lado y más corta.
      const ox = -Math.sin(a) * w * 1.3, oy = Math.cos(a) * w * 1.3
      g.globalAlpha *= 0.6
      g.beginPath()
      for (let j = 2; j < s.pts.length - 1; j++) g.lineTo(s.pts[j].x + ox, s.pts[j].y + oy)
      g.stroke()
    })
    g.globalAlpha = 1
  }
}

/** Estrellas pintadas una vez que después giran y laten apenas. `s`: tamaño en píxeles. */
export class Stars {
  private stars: { x: number; y: number; half: number; art: HTMLCanvasElement; dir: number }[]

  constructor(list: readonly { x: number; y: number; s: number }[], rim: readonly string[]) {
    this.stars = list.map(({ x, y, s }, i) => {
      const art = document.createElement('canvas')
      const size = Math.ceil(s * 2.8)
      art.width = art.height = size
      halo(art.getContext('2d')!, rng(20 + i), size / 2, size / 2, s, ['#f6e3a6', '#e9c06a', '#fff4d2'], rim, 0.75)
      return { x, y, half: size / 2, art, dir: i % 2 ? 1 : -1 }
    })
  }

  draw(g: G, time: number) {
    this.stars.forEach((s, i) => {
      g.save()
      g.translate(s.x, s.y)
      g.rotate(time * 0.13 * s.dir + i)
      const breath = 1 + Math.sin(time * 0.9 + i * 2.1) * 0.06
      g.scale(breath, breath)
      g.drawImage(s.art, -s.half, -s.half)
      g.restore()
    })
  }
}
