/** Lo que comparten los objetos pintados: colores, formas lisas, pluma y óleo. */
import { clamp, lerp, noise, rng, type G } from '../src/scene/brush'

export type Stops = string | string[]
export const NIGHT = '#10173a'
export const IRON = ['#aeb8d2', '#66719a', '#2e3763', '#141b3e']
export const BRASS = ['#f3dc9c', '#cf9f48', '#8f6426', '#4f3515']
export const PAPER = ['#f6f1e2', '#e2dac6', '#b9b09e']

/** Rellena un trazo SVG con un color o con un degradado de `a` a `b`. */
export function fill(g: G, d: string | Path2D, c: Stops, a = [0, 0], b = [0, 100]) {
  if (typeof c === 'string') g.fillStyle = c
  else {
    const f = g.createLinearGradient(a[0], a[1], b[0], b[1])
    c.forEach((s, i) => f.addColorStop(i / (c.length - 1), s))
    g.fillStyle = f
  }
  g.fill(typeof d === 'string' ? new Path2D(d) : d)
}
export const ball = (g: G, x: number, y: number, r: number, c: string[]) => {
  const f = g.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.05, x, y, r)
  c.forEach((s, i) => f.addColorStop(i / (c.length - 1), s))
  g.fillStyle = f
  g.beginPath()
  g.arc(x, y, r, 0, 7)
  g.fill()
}
export const at = (g: G, x: number, y: number, a: number, job: () => void, k = 1) => {
  g.save()
  g.translate(x, y)
  g.rotate((a * Math.PI) / 180)
  g.scale(k, k)
  job()
  g.restore()
}
export const within = (g: G, d: string, job: () => void) => {
  g.save()
  g.clip(new Path2D(d))
  job()
  g.restore()
}
/** Línea a pluma, con el pulso de la mano: se engrosa y se afina. */
export function pen(g: G, pts: number[][], w = 0.8, color = NIGHT, alpha = 0.8) {
  g.strokeStyle = color
  g.lineCap = 'round'
  g.globalAlpha = alpha
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i]
    const n = Math.max(2, Math.ceil(Math.hypot(bx - ax, by - ay) / 3))
    for (let k = 0; k < n; k++) {
      const p = (t: number) => {
        const x = lerp(ax, bx, t), y = lerp(ay, by, t)
        return [x + (noise(x * 0.11, y * 0.13 + 4) - 0.5) * 1.1, y + (noise(y * 0.12 + 9, x * 0.1) - 0.5) * 1.1] as const
      }
      g.lineWidth = w * (0.55 + noise(ax + k * 0.45, by) * 0.9)
      g.beginPath()
      g.moveTo(...p(k / n))
      g.lineTo(...p((k + 1) / n))
      g.stroke()
    }
  }
  g.globalAlpha = 1
}
export const ring = (x: number, y: number, rx: number, ry: number, from = 0, to = Math.PI * 2) =>
  Array.from({ length: 41 }, (_, i) => { const a = lerp(from, to, i / 40); return [x + Math.cos(a) * rx, y + Math.sin(a) * ry] })

/* ---------- Pintura ---------- */

/** Repinta `src` con pinceladas que siguen la luz: tres pasadas, de pincel ancho a fino. */
export function oil(src: HTMLCanvasElement, k: number, seed: number) {
  const { width: W, height: H } = src
  const px = src.getContext('2d')!.getImageData(0, 0, W, H).data
  const r = rng(seed)
  const lum = (x: number, y: number) => {
    const i = (clamp(Math.round(y), 0, H - 1) * W + clamp(Math.round(x), 0, W - 1)) * 4
    return ((px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11) * px[i + 3]) / 255
  }
  const out = document.createElement('canvas')
  out.width = W
  out.height = H
  const g = out.getContext('2d')!
  // Una veladura del dibujo liso para que no queden huecos.
  g.globalAlpha = 0.9
  g.drawImage(src, 0, 0)
  g.lineCap = 'round'
  for (const [size, long, need, alpha] of [[5, 3.6, 0, 0.75], [2.6, 4, 7, 0.75], [1.25, 5, 20, 0.85]]) {
    const step = size * k * 0.62
    const spots: number[][] = []
    for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) spots.push([x + (r() - 0.5) * step, y + (r() - 0.5) * step])
    for (let i = spots.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [spots[i], spots[j]] = [spots[j], spots[i]] }
    for (const [x, y] of spots) {
      const i = (clamp(Math.round(y), 0, H - 1) * W + clamp(Math.round(x), 0, W - 1)) * 4
      if (px[i + 3] < 200) continue
      const d = size * k * 0.7
      const gx = lum(x + d, y) - lum(x - d, y), gy = lum(x, y + d) - lum(x, y - d)
      const force = Math.hypot(gx, gy)
      if (force < need) continue
      // A lo largo de la forma; donde todo es parejo, manda la mano.
      const flow = noise(x / (k * 38) + seed, y / (k * 38)) * 2.6 - 0.9
      const a = force > 5 ? Math.atan2(gx, -gy) : flow
      const len = size * k * long * (0.35 + r() * 0.4) * (force > 40 ? 0.55 : 1)
      const tint = (r() - 0.5) * 26
      g.globalAlpha = alpha * (0.6 + r() * 0.4)
      g.strokeStyle = `rgb(${px[i] + tint} ${px[i + 1] + tint} ${px[i + 2] + tint * 0.7})`
      const bend = (r() - 0.5) * len * 0.25
      const hairs = size > 2 ? 3 : 1
      for (let h = 0; h < hairs; h++) {
        const off = ((h + 0.5) / hairs - 0.5) * size * k * 0.9
        g.lineWidth = ((size * k) / hairs) * (0.7 + r() * 0.6)
        const ox = -Math.sin(a) * off, oy = Math.cos(a) * off
        const p = len * (0.4 + r() * 0.2)
        g.beginPath()
        g.moveTo(x + ox - Math.cos(a) * p, y + oy - Math.sin(a) * p)
        g.quadraticCurveTo(x + ox - Math.sin(a) * bend, y + oy + Math.cos(a) * bend, x + ox + Math.cos(a) * p, y + oy + Math.sin(a) * p)
        g.stroke()
      }
    }
  }
  // La pincelada puede pasarse apenas del borde, no más.
  g.globalAlpha = 1
  g.globalCompositeOperation = 'destination-in'
  const mask = document.createElement('canvas')
  mask.width = W
  mask.height = H
  const m = mask.getContext('2d')!
  for (let i = 0; i < 10; i++) m.drawImage(src, Math.cos(i * 0.628) * k * 0.7, Math.sin(i * 0.628) * k * 0.7)
  g.drawImage(mask, 0, 0)
  g.globalCompositeOperation = 'source-over'
  return out
}
