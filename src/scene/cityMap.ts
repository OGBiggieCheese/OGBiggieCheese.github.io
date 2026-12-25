/** Plano de la ciudad: manzanas, avenidas, compases y rótulos inventados. */
import { building, SPRITE } from './buildings'
import { lerp, pick, rng, type G, type Rng } from './brush'
import { current, stroke } from './oil'

export type Anchor = { x: number; y: number; r: number }

/** Renglón de letras inventadas. */
export function glyphs(g: G, r: Rng, x: number, y: number, h: number, count: number) {
  g.lineWidth = Math.max(0.6, h * 0.12)
  g.lineCap = 'square'
  for (let i = 0; i < count; i++) {
    const w = h * 0.55
    if (r() > 0.14) {
      const cx = x + (r() < 0.5 ? 0 : w / 2)
      g.beginPath()
      g.moveTo(cx, y)
      g.lineTo(cx, y + h)
      for (let k = 0; k < 2; k++) {
        const a = pick(r, [0, 0.35, 0.65, 1])
        const b = pick(r, [0, 0.35, 0.65, 1])
        g.moveTo(cx, y + h * a)
        g.lineTo(x + w, y + h * b)
        if (r() < 0.5) g.lineTo(x + w, y + h * pick(r, [0, 0.5, 1]))
      }
      g.stroke()
    }
    x += h * 0.86
  }
}

function compass(g: G, x: number, y: number, r: number, ink: string) {
  g.strokeStyle = ink
  for (const [k, w] of [[1, 1.4], [0.93, 0.6], [0.7, 0.6], [0.5, 1]]) {
    g.lineWidth = w
    g.beginPath()
    g.arc(x, y, r * k, 0, 7)
    g.stroke()
  }
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2
    const long = i % 10 === 0
    g.lineWidth = long ? 1.4 : 0.6
    g.beginPath()
    g.moveTo(x + Math.cos(a) * r * 0.93, y + Math.sin(a) * r * 0.93)
    g.lineTo(x + Math.cos(a) * r * (long ? 0.86 : 0.9), y + Math.sin(a) * r * (long ? 0.86 : 0.9))
    g.stroke()
  }
  g.lineWidth = 0.7
  for (const a of [0, Math.PI / 2]) {
    g.beginPath()
    g.moveTo(x - Math.cos(a) * r * 1.25, y - Math.sin(a) * r * 1.25)
    g.lineTo(x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.25)
    g.stroke()
  }
}

/** Tonos de los campos: casi todos en plata azulada, y alguno segado. */
const FIELDS = [
  ['#6f7d99', '#8593ad', '#5c6b8b', '#98a4ba'], ['#5f6e8d', '#74839f', '#4d5c7e', '#8b98b0'],
  ['#a9b1bf', '#c6ccd6', '#939db0', '#d9dce1'], ['#6f7d99', '#5570a0', '#7d93bb', '#94a0b6'],
  ['#b5ae98', '#d3cab0', '#9d9a8f', '#c4bfae'],
]

/** `u` es el tamaño de referencia (1% del alto en escritorio). */
export function paintMap(g: G, W: number, H: number, u: number, anchors: Anchor[]) {
  const r = rng(71)
  const base = g.createRadialGradient(W * 0.52, H * 0.5, 0, W * 0.52, H * 0.5, Math.max(W, H) * 0.68)
  base.addColorStop(0, '#b9bfca')
  base.addColorStop(0.55, '#8e98ac')
  base.addColorStop(1, '#5a6580')
  g.fillStyle = base
  g.fillRect(0, 0, W, H)

  // Manzanas, sobre una cuadrícula apenas girada.
  g.save()
  g.translate(W / 2, H / 2)
  g.rotate(-0.13)
  const cell = u * 17
  const span = Math.ceil((W + H) / cell / 2) + 1
  for (let i = -span; i < span; i++) for (let j = -span; j < span; j++) {
    const x = i * cell, y = j * cell, w = cell * 0.84
    // Vista desde arriba, cada manzana es un campo: los surcos van en su propia dirección.
    if (Math.hypot(x + w / 2, y + w / 2) < Math.hypot(W, H) / 2 + cell) {
      const tones = pick(r, FIELDS)
      const way = pick(r, [0, Math.PI / 2, 0.5, -0.6]) + (r() - 0.5) * 0.3
      const bend = (r() - 0.5) * 0.09
      const furrow = (px: number, py: number) => way + ((px - x) + (py - y)) * bend / u
      g.save()
      g.beginPath()
      g.rect(x, y, w, w)
      g.clip()
      for (let k = 0; k < 46; k++) stroke(g, r, x + (r() * 1.3 - 0.3) * w, y + r() * w, u * (3 + r() * 4), u * (0.5 + r() * 0.7), furrow, tones, 0.5)
      g.restore()
    }
    g.globalAlpha = 0.42
    g.strokeStyle = '#dfe3ea'
    g.lineWidth = 1
    g.strokeRect(x, y, w, w)
    // Lotes adentro de cada manzana.
    for (let k = 0; k < 4; k++) {
      const s = w * (0.16 + r() * 0.24)
      const px = x + w * 0.07 + r() * (w * 0.84 - s), py = y + w * 0.07 + r() * (w * 0.84 - s)
      g.globalAlpha = 0.3
      if (r() < 0.25) {
        g.beginPath()
        g.arc(px + s / 2, py + s / 2, s / 2, 0, 7)
        g.stroke()
      } else {
        g.strokeRect(px, py, s, s * (0.5 + r() * 0.6))
        g.strokeRect(px + s * 0.12, py + s * 0.12, s * 0.76, s * 0.3)
      }
    }
  }
  g.restore()

  // Avenidas claras.
  g.lineCap = 'butt'
  const road = (x0: number, y0: number, x1: number, y1: number, w: number, a: number) => {
    for (const [k, c, al] of [[1, '#eceef2', a], [0.86, '#d3d7df', a], [0.05, '#7d879d', a * 0.6]] as const) {
      g.globalAlpha = al
      g.strokeStyle = c
      g.lineWidth = w * k
      g.beginPath()
      g.moveTo(x0, y0)
      g.lineTo(x1, y1)
      g.stroke()
    }
  }
  road(W * 0.36, -10, W * 0.8, H * 1.05, u * 6, 0.6)
  road(-10, H * 0.72, W * 1.02, H * 0.5, u * 5, 0.5)
  road(W * 0.2, H * 1.05, W * 0.62, -10, u * 3, 0.32)
  // Las avenidas se pintan a lo largo.
  for (const [x0, y0, x1, y1, w] of [[W * 0.36, -10, W * 0.8, H * 1.05, 5], [-10, H * 0.72, W * 1.02, H * 0.5, 4], [W * 0.2, H * 1.05, W * 0.62, -10, 2.4]]) {
    const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0)
    for (let i = 0; i < L / (u * 0.7); i++) {
      const d = r() * L, o = (r() - 0.5) * w * u
      stroke(g, r, x0 + Math.cos(a) * d - Math.sin(a) * o, y0 + Math.sin(a) * d + Math.cos(a) * o, u * (3 + r() * 5), u * (0.4 + r() * 0.5), () => a, ['#f4f3ee', '#dfe2e8', '#c5cbd8', '#efe6cf'], 0.42)
    }
  }

  // Zonas teñidas y compases alrededor de cada edificio.
  for (const { x, y, r: R } of anchors) {
    g.globalAlpha = 0.4
    g.fillStyle = '#5d6c8c'
    g.beginPath()
    g.arc(x, y, R, 0, 7)
    g.fill()
    g.globalAlpha = 0.34
    g.fillStyle = '#c3c9d5'
    g.beginPath()
    g.arc(x, y, R * 0.7, 0, 7)
    g.fill()
    // El aire gira alrededor de cada edificio, como la luz de un farol.
    const spin = current(() => 0, [{ x, y, r: R * 9 }])
    for (let i = 0; i < 300; i++) {
      const a = r() * Math.PI * 2, d = R * Math.sqrt(0.06 + r() * 0.8)
      const k = d / R
      stroke(g, r, x + Math.cos(a) * d, y + Math.sin(a) * d, u * (2 + r() * 4), u * (0.4 + r() * 0.6), spin,
        k < 0.62 ? ['#e6e6e2', '#c9d0dd', '#f1e7cb', '#aab5ca'] : ['#4a5c88', '#5f719b', '#394a76', '#7f8fb3'], 0.5)
    }
    g.globalAlpha = 0.75
    compass(g, x, y, R, '#27304a')
  }
  g.globalAlpha = 0.4
  g.strokeStyle = '#2b3550'
  g.setLineDash([u * 0.3, u * 0.9])
  g.lineWidth = 1
  g.beginPath()
  anchors.forEach((a, i) => (i ? g.lineTo(a.x, a.y) : g.moveTo(a.x, a.y)))
  g.stroke()
  g.setLineDash([])

  // Casitas de relleno.
  const house = building('casa')
  for (let i = 0; i < 40; i++) {
    const x = r() * W, y = r() * H, s = u * (8 + r() * 4) / 110
    if (anchors.some((a) => Math.hypot(a.x - x, a.y - y) < a.r * 0.95 + u * 5)) continue
    g.globalAlpha = 0.72
    g.drawImage(house, x - SPRITE.cx * s, y - SPRITE.cy * s, SPRITE.width * s, SPRITE.height * s)
  }

  // Rótulos.
  g.strokeStyle = '#2b3550'
  for (let i = 0; i < 16; i++) {
    g.save()
    g.translate(r() * W, r() * H)
    g.rotate(pick(r, [-0.13, -0.13, 1.44]))
    g.globalAlpha = 0.34
    glyphs(g, r, 0, 0, u * lerp(1, 2.2, r()), 8 + Math.floor(r() * 9))
    g.restore()
  }

  // Grano del papel.
  for (let i = 0; i < (W * H) / 130; i++) {
    g.globalAlpha = 0.04 + r() * 0.1
    g.fillStyle = r() < 0.55 ? '#1d2540' : '#ffffff'
    g.fillRect(r() * W, r() * H, 1 + r() * 1.6, 1)
  }
  g.globalAlpha = 1
}
