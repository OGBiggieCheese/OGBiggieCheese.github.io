/** Banco de nubes que la cámara atraviesa entre la portada y el menú. Arriba lo ilumina el eclipse; abajo ya tiene el rosa de la arena. */
import { clamp, lerp, noise, rng, type G } from './brush'
import { current, stroke, type Eye } from './oil'

/** Alto del banco, en altos de pantalla: tiene que taparla entera a mitad del viaje. */
export const BANK = 1.62
/** Se pinta en tandas, para no trabar la portada. */
const PARTS = 5

const TONES = [
  [['#fff1c9', '#f0cf7e', '#e4eaff'], ['#86a0f4', '#5f7dea', '#a9bbf8'], ['#2f4cc4', '#2239a4', '#3f5fd8']],
  [['#c9d6ff', '#94acf8', '#eef1ff'], ['#4362dc', '#3150ca', '#5f7dea'], ['#1c2f98', '#16247c', '#2741b4']],
  [['#fff1ee', '#f0cfdc', '#e2d8f4'], ['#a49fe0', '#8088d8', '#c3a6d6'], ['#4a59b8', '#3b4aa4', '#6d74ca']],
]

/** Los trabajos de pintura del banco, en orden. */
export function paintBank(g: G, W: number, H: number): (() => void)[] {
  const r = rng(58)
  const B = H * BANK
  const k = Math.min(H, W * 1.35)
  // Los bordes son copos de tamaños muy distintos, encimados.
  const edge: Eye[] = []
  for (const top of [true, false]) {
    for (let x = -k * 0.1; x < W + k * 0.1;) {
      const R = k * lerp(0.06, 0.24, r() ** 1.6)
      const y = k * (0.2 + (r() - 0.5) * 0.1) + R * 0.35
      edge.push({ x, y: top ? y : B - y, r: R, dir: r() < 0.5 ? 1 : -1 })
      x += R * (0.8 + r() * 0.5)
    }
  }
  // Adentro, pocos remolinos y grandes.
  const inner: Eye[] = []
  for (let y = k * 0.42, i = 0; y < B - k * 0.35; y += k * 0.25, i++) {
    for (let x = (i % 2 ? 0.15 : 0.55) * k + r() * k * 0.25; x < W + k * 0.2; x += k * (0.6 + r() * 0.4)) inner.push({ x, y: y + (r() - 0.5) * k * 0.14, r: k * (0.12 + r() * 0.13), dir: r() < 0.6 ? 1 : -1 })
  }
  const wind = current((x, y) => (noise(x / (k * 0.4), y / (k * 0.26)) - 0.5) * 1.9, [...inner, ...edge.map((e) => ({ ...e, r: e.r * 0.9 }))])
  const inside = (x: number, y: number) => (y > k * 0.24 && y < B - k * 0.24) || edge.some((e) => (x - e.x) ** 2 + (y - e.y) ** 2 < (e.r * 0.93) ** 2)

  const ground = () => {
    const f = g.createLinearGradient(0, 0, 0, B)
    f.addColorStop(0, '#3a58d0')
    f.addColorStop(0.45, '#22389f')
    f.addColorStop(1, '#6a72c8')
    g.fillStyle = f
    g.fillRect(0, k * 0.24, W, B - k * 0.48)
    for (const e of edge) {
      g.beginPath()
      g.arc(e.x, e.y, e.r * 0.87, 0, 7)
      g.fill()
    }
  }
  const count = Math.round(((W * B) / (k * k)) * 2500)
  const layer = (part: number) => () => {
    for (let i = 0; i < count / PARTS; i++) {
      const x = r() * W, y = r() * B
      if (!inside(x, y)) continue
      // Franjas de luz y sombra que se enroscan con cada remolino.
      let v = noise(x / (k * 0.13), y / (k * 0.075)) - 0.5
      for (const e of inner) {
        const dx = x - e.x, dy = y - e.y, d = Math.hypot(dx, dy) / e.r
        if (d < 2) v += Math.sin(d * 7 - (e.dir ?? 1) * Math.atan2(dy, dx)) * 0.3 * Math.exp(-d * d * 0.7)
      }
      // En los copos del borde la luz pega arriba.
      for (const e of edge) if (Math.hypot(x - e.x, y - e.y) < e.r) v += ((e.y - y) / e.r) * 0.16
      const tone = TONES[Math.floor(clamp(y / B + (noise(x / (k * 0.3), 5) - 0.5) * 0.3 + (r() - 0.5) * 0.12, 0, 0.999) * 3)]
      // Las últimas tandas son más finas y claras: el empaste de encima.
      const fine = part / (PARTS - 1)
      stroke(g, r, x, y, k * lerp(0.11, 0.06, fine) * (0.7 + r() * 0.6), k * lerp(0.02, 0.0085, fine) * (0.7 + r() * 0.6), wind, tone[v > 0.17 - fine * 0.04 ? 0 : v > -0.1 ? 1 : 2], 0.9)
    }
  }
  return [ground, ...Array.from({ length: PARTS }, (_, i) => layer(i))]
}

let shared: HTMLCanvasElement | undefined
/** La escena avisa cuándo sus nubes están listas (o cuándo las borra para repintarlas). */
export const shareBank = (c?: HTMLCanvasElement) => (shared = c)

function ownBank(W: number, H: number) {
  const c = document.createElement('canvas')
  c.width = W
  c.height = Math.round(H * BANK)
  return { c, jobs: paintBank(c.getContext('2d')!, W, H) }
}

/** Las nubes ya pintadas, para la vuelta al menú. */
export function bankArt(W: number, H: number) {
  if (!shared) {
    const { c, jobs } = ownBank(W, H)
    jobs.forEach((job) => job())
    shared = c
  }
  return shared
}

/** Entrando directo a una sección no hay escena: se pintan de a poco, con la página ya quieta. */
export function prepareBank() {
  let id = 0
  const { c, jobs } = ownBank(innerWidth, innerHeight)
  const next = () => {
    if (shared) return
    jobs.shift()!()
    if (jobs.length) id = window.setTimeout(next, 120)
    else shared = c
  }
  id = window.setTimeout(next, 2500)
  return () => clearTimeout(id)
}
