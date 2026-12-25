/** Lo que se mueve en Habilidades: la rueda del día y la noche, el viento pintado y las estrellas. */
import { clamp, lerp, noise, rng, type G } from './brush'
import { current, halo, stroke, type Field } from './oil'

export type Dial = { W: number; H: number; cx: number; cy: number; R: number; u: number; tall: boolean }
/** Radio de la rueda, en radios del reloj. */
export const WHEEL = 0.775

/** La noche corre alrededor del reloj y se enrosca a los costados. */
export function dialWind({ W, cx, cy, R, u, tall }: Dial): Field {
  const eyes = tall
    ? [{ x: W * 0.95, y: cy - R * 1.12, r: u * 15 }, { x: W * 0.9, y: cy + R * 1.2, r: u * 15 }]
    : [{ x: cx - u * 84, y: cy - u * 44, r: u * 17 }, { x: cx + u * 84, y: cy - u * 50, r: u * 19 }, { x: cx + u * 116, y: cy - u * 14, r: u * 14 }, { x: cx - u * 116, y: cy - u * 12, r: u * 14 }]
  return current((x, y) => {
    // Cerca del reloj da la vuelta con él; más lejos se suelta, sin un corte que amontone las pinceladas.
    const near = clamp(2.6 - (Math.hypot(x - cx, y - cy) / R) * 1.3) * (tall ? 1 : clamp((cy - y) / (u * 14)))
    const a = (noise(x / (u * 30), y / (u * 18)) - 0.5) * 1.2, b = Math.atan2(y - cy, x - cx) + Math.PI / 2
    return Math.atan2(lerp(Math.sin(a), Math.sin(b), near), lerp(Math.cos(a), Math.cos(b), near))
  }, eyes)
}

/** Dónde va cada estrella y su tamaño, en unidades desde el centro del reloj. */
export const dialStars = (tall: boolean) => (tall ? [[34, -60, 4]] : [[-70, -36, 4.5], [-94, -28, 3.4], [72, -34, 5.5], [98, -40, 4], [-58, -47, 3], [104, -20, 3.4]])

/** Tonos del cielo en cada hora de la vuelta: día, atardecer, noche y amanecer. */
const HOURS = [
  { at: 0.4, tones: ['#2c66e0', '#1f4fc4', '#5a8cf4', '#3f78ea'] },
  { at: 0.47, tones: ['#4a5cc4', '#8a6fb8', '#d99a86', '#5a8cf4'] },
  { at: 0.52, tones: ['#6a4a90', '#a3587e', '#e0a065', '#4a3f7c'] },
  { at: 0.9, tones: ['#2b2658', '#1f2350', '#3d3474', '#161a3a'] },
  { at: 0.95, tones: ['#3d3f86', '#6d5a9c', '#c98a94', '#2b2658'] },
  { at: 1, tones: ['#4a78d8', '#e6b98a', '#8f9ae0', '#2c66e0'] },
]

/** La rueda entera: gira detrás del horizonte y va pasando del día a la noche. */
export function paintWheel(g: G, S: number) {
  const r = rng(71)
  const c = S / 2, R = c
  g.beginPath()
  g.arc(c, c, R, 0, 7)
  g.fillStyle = '#1a2354'
  g.fill()
  g.clip()
  const orbit: Field = (x, y) => Math.atan2(y - c, x - c) + Math.PI / 2
  for (let i = 0; i < 3600; i++) {
    const t = r(), d = R * 1.02 * Math.sqrt(r())
    const v = (t + (r() - 0.5) * 0.045 + 1) % 1
    const { tones } = HOURS.find((h) => v < h.at) ?? HOURS[0]
    const a = t * Math.PI * 2
    stroke(g, r, c + Math.cos(a) * d, c + Math.sin(a) * d, R * lerp(0.07, 0.17, r()), R * lerp(0.011, 0.034, r()), orbit, tones, 0.72)
  }
  // De noche hay estrellas; de día, un sol.
  for (let i = 0; i < 9; i++) {
    const a = (0.57 + (i / 9) * 0.31) * Math.PI * 2, d = R * (0.45 + ((i * 0.37) % 1) * 0.45)
    halo(g, r, c + Math.cos(a) * d, c + Math.sin(a) * d, R * (0.028 + r() * 0.03), ['#f6e3a6', '#e9c06a', '#fff4d2'], ['#7f86d8', '#a99be0', '#c9a65a'], 0.75)
  }
  const sun = 0.2 * Math.PI * 2
  halo(g, r, c + Math.cos(sun) * R * 0.68, c + Math.sin(sun) * R * 0.68, R * 0.17, ['#ffe9a8', '#f3c95f', '#fff6d8'], ['#f0cf7e', '#8fb2ff', '#cfe0ff'], 0.8)
  // El aro del reloj le da sombra: ahí caen los nombres.
  const shade = g.createRadialGradient(c, c, R * 0.55, c, c, R)
  shade.addColorStop(0, 'rgba(8,12,40,.1)')
  shade.addColorStop(0.6, 'rgba(8,12,40,.36)')
  shade.addColorStop(1, 'rgba(8,12,40,.8)')
  g.fillStyle = shade
  g.fillRect(0, 0, S, S)
}

type Gust = { pts: { x: number; y: number }[]; age: number; life: number; v: number; w: number; color: string }

/** Pinceladas que avanzan con el viento y estrellas que giran despacio. */
export class DialSky {
  private gusts: Gust[] = []
  private stars: { x: number; y: number; s: number; art: HTMLCanvasElement; dir: number }[] = []
  private wind: Field
  private r = rng(90)
  private d: Dial

  constructor(d: Dial) {
    this.d = d
    this.wind = dialWind(d)
    this.stars = dialStars(d.tall).map(([dx, dy, s], i) => {
      const art = document.createElement('canvas')
      const size = Math.ceil(s * d.u * 2.8)
      art.width = art.height = size
      halo(art.getContext('2d')!, rng(20 + i), size / 2, size / 2, s * d.u, ['#f6e3a6', '#e9c06a', '#fff4d2'], ['#4a68d8', '#7f98f0', '#c9a65a'], 0.75)
      return { x: d.cx + dx * d.u, y: d.cy + dy * d.u, s: size, art, dir: i % 2 ? 1 : -1 }
    })
    const n = Math.min(300, Math.round((d.W * d.H) / (d.u * d.u * 60)))
    this.gusts = Array.from({ length: n }, () => this.born(this.r()))
  }

  /** Nace en cualquier lugar del cielo, nunca sobre el reloj. */
  private born(head = 0): Gust {
    const { W, H, cx, cy, R, u, tall } = this.d
    const r = this.r
    const spot = () => ({ x: r() * W, y: r() * (tall ? H : cy + u * 4) })
    let p = spot()
    while (Math.hypot(p.x - cx, p.y - cy) < R * 1.02) p = spot()
    const { x, y } = p
    const k = noise(x / (u * 15), y / (u * 10) + 2)
    const tones = k > 0.55 ? ['#5f82f2', '#8fa9ff', '#3c5ed0'] : ['#2f4cb8', '#3c5ed0', '#263d9c']
    const life = 3.5 + r() * 4
    return { pts: [{ x, y }], age: head * life, life, v: u * (2.6 + r() * 3.6), w: u * (0.22 + r() * 0.3), color: tones[Math.floor(r() * 3)] }
  }

  draw(g: G, dt: number, time: number) {
    const { W, H, cx, cy, R, u } = this.d
    g.clearRect(0, 0, W, H)
    g.lineCap = g.lineJoin = 'round'
    this.gusts.forEach((s, i) => {
      s.age += dt
      const tip = s.pts[s.pts.length - 1]
      const a = this.wind(tip.x, tip.y)
      const next = { x: tip.x + Math.cos(a) * s.v * dt, y: tip.y + Math.sin(a) * s.v * dt }
      // La punta avanza en cada cuadro; el resto del trazo guarda por dónde pasó.
      const prev = s.pts[s.pts.length - 2]
      if (prev && Math.hypot(tip.x - prev.x, tip.y - prev.y) < u * 0.8) s.pts[s.pts.length - 1] = next
      else s.pts.push(next)
      if (s.pts.length > 13) s.pts.shift()
      if (s.age > s.life || Math.hypot(next.x - cx, next.y - cy) < R * 1.005) return void (this.gusts[i] = this.born())
      g.globalAlpha = 0.6 * Math.min(1, s.age / 0.9, (s.life - s.age) / 0.9)
      g.strokeStyle = s.color
      g.lineWidth = s.w
      g.beginPath()
      for (const p of s.pts) g.lineTo(p.x, p.y)
      g.stroke()
      // Segunda cerda, al lado y más corta.
      const ox = -Math.sin(a) * s.w * 1.3, oy = Math.cos(a) * s.w * 1.3
      g.globalAlpha *= 0.6
      g.beginPath()
      for (let k = 2; k < s.pts.length - 1; k++) g.lineTo(s.pts[k].x + ox, s.pts[k].y + oy)
      g.stroke()
    })
    this.stars.forEach((s, i) => {
      g.save()
      g.translate(s.x, s.y)
      g.rotate(time * 0.13 * s.dir + i)
      const breath = 1 + Math.sin(time * 0.9 + i * 2.1) * 0.06
      g.scale(breath, breath)
      g.globalAlpha = 1
      g.drawImage(s.art, -s.s / 2, -s.s / 2)
      g.restore()
    })
    g.globalAlpha = 1
  }
}
