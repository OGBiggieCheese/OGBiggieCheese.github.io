/** El plano de Perfil como hoja de papel: lo usan la página y la transición que lo despliega. */
import { places } from '../data/perfil'
import type { BuildingId } from './buildings'
import { dab, rng, type G } from './brush'
import { glyphs, paintMap } from './cityMap'

/** Dónde va cada edificio, en % del plano; `size` y `ring` en unidades del plano. */
type Spot = { x: number; y: number; size: number; ring: number }
const NONE = { x: 0, y: 0, size: 0, ring: 0 }
export const SPOTS: Record<'wide' | 'tall', Record<BuildingId, Spot>> = {
  wide: {
    catedral: { x: 44.5, y: 72, size: 54, ring: 23 },
    mansion: { x: 47, y: 29, size: 32, ring: 15 },
    reloj: { x: 69.5, y: 33, size: 43, ring: 25 },
    castillo: { x: 90, y: 33, size: 34, ring: 14 },
    observatorio: { x: 58.5, y: 59, size: 25, ring: 12 },
    casa: NONE,
  },
  tall: {
    catedral: { x: 27, y: 81, size: 48, ring: 21 },
    mansion: { x: 24, y: 33, size: 36, ring: 17 },
    reloj: { x: 73, y: 42, size: 46, ring: 24 },
    castillo: { x: 79, y: 80, size: 35, ring: 15 },
    observatorio: { x: 53, y: 59, size: 26, ring: 11 },
    casa: NONE,
  },
}

/** En cuántas partes se dobla la hoja. */
export const folds = (tall: boolean) => ({ cols: tall ? 2 : 4, rows: 2 })

/** Lugar que ocupa el plano en la pantalla (igual que `.map` y `.map-plane` en profile.scss). */
export function mapRect(W: number, H: number, tall: boolean) {
  if (tall) {
    const u = W < H ? Math.min(W, H * 0.47) / 100 : Math.min(H, W * 0.58) / 100
    return { x: -14, y: 0, w: W + 28, h: u * 122 + 28, u }
  }
  return { x: W * 0.07 - 14, y: H * 0.113 - 14, w: W * 0.93 + 28, h: H * 0.833 + 28, u: Math.min(H, W * 0.58) / 100 }
}

const canvas = (w: number, h: number) => {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w))
  c.height = Math.max(1, Math.round(h))
  return c
}

/** Marca de un pliegue: el papel se gasta en el filo, con cortes desparejos. */
function crease(g: G, x0: number, y0: number, x1: number, y1: number, seed: number) {
  const r = rng(seed)
  const L = Math.hypot(x1 - x0, y1 - y0)
  const dx = (x1 - x0) / L, dy = (y1 - y0) / L
  // Un lado toma luz y el otro queda en sombra.
  for (const [side, tone] of [[-1, '255,255,255'], [1, '20,28,54']] as const) {
    const w = 26 * side
    const f = g.createLinearGradient(x0, y0, x0 - dy * w, y0 + dx * w)
    f.addColorStop(0, `rgba(${tone},.2)`)
    f.addColorStop(1, `rgba(${tone},0)`)
    g.fillStyle = f
    g.beginPath()
    g.moveTo(x0, y0)
    g.lineTo(x1, y1)
    g.lineTo(x1 - dy * w, y1 + dx * w)
    g.lineTo(x0 - dy * w, y0 + dx * w)
    g.fill()
  }
  for (let d = 0; d < L;) {
    const step = 4 + r() * 22
    g.globalAlpha = 0.25 + r() * 0.5
    g.strokeStyle = r() < 0.75 ? '#e8ebf0' : '#39435f'
    g.lineWidth = 0.6 + r() * 1.5
    const o = (r() - 0.5) * 1.6
    g.beginPath()
    g.moveTo(x0 + dx * d - dy * o, y0 + dy * d + dx * o)
    g.lineTo(x0 + dx * (d + step) - dy * o, y0 + dy * (d + step) + dx * o)
    g.stroke()
    d += step * (r() < 0.8 ? 1 : 2)
  }
  g.globalAlpha = 1
}

let cache: { key: string; art: HTMLCanvasElement } | undefined
/** El plano pintado, con sus pliegues. Se guarda el último: la página reusa el de la transición. */
export function mapArt(w: number, h: number, u: number, tall: boolean) {
  const dpr = Math.min(devicePixelRatio || 1, 1.5)
  w = Math.round(w)
  h = Math.round(h)
  const key = [w, h, u.toFixed(2), dpr, tall].join()
  if (cache?.key === key) return cache.art
  const art = canvas(w * dpr, h * dpr)
  const g = art.getContext('2d')!
  g.scale(dpr, dpr)
  const spots = SPOTS[tall ? 'tall' : 'wide']
  paintMap(g, w, h, u, places.map((p) => ({ x: (spots[p.id].x / 100) * w, y: (spots[p.id].y / 100) * h, r: spots[p.id].ring * u })))
  const { cols, rows } = folds(tall)
  // Los pliegues caen en los cuartos de la pantalla, no del plano.
  const box = tall ? { x: 0, y: 0 } : mapRect(innerWidth, innerHeight, false)
  const [W, H] = tall ? [w, h] : [innerWidth, innerHeight]
  for (let i = 1; i < cols; i++) crease(g, (W * i) / cols - box.x, 0, (W * i) / cols - box.x, h, i)
  for (let j = 1; j < rows; j++) crease(g, 0, (H * j) / rows - box.y, w, (H * j) / rows - box.y, 9 + j)
  cache = { key, art }
  return art
}

const grain = (g: G, w: number, h: number, seed: number) => {
  const r = rng(seed)
  for (let i = 0; i < (w * h) / 420; i++) {
    g.globalAlpha = 0.03 + r() * 0.09
    g.fillStyle = r() < 0.6 ? '#1d2540' : '#fff'
    g.fillRect(r() * w, r() * h, 1 + r() * 3, 1)
  }
  g.globalAlpha = 1
}

/** La hoja entera, del tamaño de la pantalla: margen de papel, recuadro y plano. */
export function sheet(W: number, H: number, tall: boolean) {
  const c = canvas(W, H)
  const g = c.getContext('2d')!
  const box = mapRect(W, H, tall)
  const art = mapArt(box.w, box.h, box.u, tall)
  if (tall) {
    const k = Math.max(W / box.w, H / box.h)
    g.drawImage(art, (W - box.w * k) / 2, (H - box.h * k) / 2, box.w * k, box.h * k)
    return c
  }
  g.fillStyle = '#bfc5cf'
  g.fillRect(0, 0, W, H)
  grain(g, W, H, 3)
  g.drawImage(art, box.x, box.y, box.w, box.h)
  const r = rng(12)
  g.strokeStyle = '#27304a'
  for (const [o, w] of [[0, 2.2], [9, 0.8]]) {
    g.lineWidth = w
    g.strokeRect(box.x - o, box.y - o, box.w + 60, box.h + o * 2)
  }
  for (let i = 0; i < 60; i++) {
    g.fillStyle = i % 2 ? '#27304a' : '#e6e9ee'
    g.fillRect(box.x + (i * box.w) / 60, box.y - 8, box.w / 60, 6)
  }
  g.globalAlpha = 0.6
  for (let i = 0; i < 5; i++) glyphs(g, r, W * 0.075 + i * W * 0.19, H * 0.045, H * 0.02, 9)
  g.globalAlpha = 1
  return c
}

/** El dorso: papel liso, con lo impreso apenas transparentado. */
export function sheetBack(w: number, h: number) {
  const c = canvas(w, h)
  const g = c.getContext('2d')!
  const r = rng(8)
  g.fillStyle = '#cfd2d6'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 60; i++) dab(g, r, r() * w, r() * h, w * (0.1 + r() * 0.3), h * 0.02, -0.13 + (r() < 0.3 ? 1.57 : 0), r() < 0.5 ? '#bcc1ca' : '#dddfe1', 0.35)
  g.strokeStyle = '#6f7890'
  g.globalAlpha = 0.2
  g.lineWidth = 2
  for (const k of [0.3, 0.22]) {
    g.beginPath()
    g.arc(w * 0.6, h * 0.55, w * k, 0, 7)
    g.stroke()
  }
  g.globalAlpha = 1
  grain(g, w, h, 5)
  return c
}

/** La tapa del plano doblado. */
export function sheetCover(w: number, h: number, title: string) {
  const c = canvas(w, h)
  const g = c.getContext('2d')!
  const r = rng(31)
  const m = Math.min(w, h)
  g.fillStyle = '#182155'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 260; i++) dab(g, r, r() * w, r() * h, m * (0.08 + r() * 0.2), m * (0.01 + r() * 0.03), -0.7 + r() * 0.5, ['#121945', '#22307a', '#182155', '#2b3b8f'][Math.floor(r() * 4)], 0.5)
  // Dorado gastado: líneas que pierden tinta.
  g.strokeStyle = g.fillStyle = '#d3a856'
  const worn = (x0: number, y0: number, x1: number, y1: number, wide: number) => {
    const n = 26
    for (let i = 0; i < n; i++) {
      if (r() < 0.08) continue
      g.globalAlpha = 0.55 + r() * 0.45
      g.lineWidth = wide * (0.6 + r() * 0.6)
      g.beginPath()
      g.moveTo(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n)
      g.lineTo(x0 + ((x1 - x0) * (i + 1)) / n, y0 + ((y1 - y0) * (i + 1)) / n)
      g.stroke()
    }
  }
  for (const [o, wide] of [[0.05, 3], [0.075, 1]]) {
    const a = m * o
    worn(a, a, w - a, a, wide)
    worn(a, h - a, w - a, h - a, wide)
    worn(a, a, a, h - a, wide)
    worn(w - a, a, w - a, h - a, wide)
  }
  g.globalAlpha = 0.95
  g.textAlign = 'center'
  g.font = `700 ${m * 0.17}px "Cinzel Decorative", serif`
  g.fillText(title, w / 2, h * 0.5)
  glyphs(g, r, w / 2 - m * 0.17, h * 0.58, m * 0.035, 12)
  g.globalAlpha = 1
  grain(g, w, h, 6)
  return c
}
