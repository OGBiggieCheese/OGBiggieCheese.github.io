/** Las losas de Premios: se dibuja un mapa de alturas en grises y se lo ilumina como si fuera piedra tallada. */
import { clamp, lerp, noise, rng, type G } from './brush'

export type StoneId = 'slapjam' | 'gamejam' | 'carrot'
/** Medidas del dibujo; la losa se calcula a tres píxeles por unidad. */
const W = 100
const H = 262
const K = 3

/** Tono de una altura: 0 hundido, 1 lo que más sobresale. */
const tone = (v: number) => `rgb(${Math.round(v * 255)},0,0)`
const shape = (g: G, d: string, v: number) => {
  g.fillStyle = tone(v)
  g.fill(new Path2D(d))
}
const ring = (g: G, x: number, y: number, r: number, w: number, v: number, a = 0, b = 7) => {
  g.strokeStyle = tone(v)
  g.lineWidth = w
  g.beginPath()
  g.arc(x, y, r, a, b)
  g.stroke()
}
/** Pluma, pétalo o chispa: una hoja que nace en (x, y), con un lomo más alto. */
const leaf = (g: G, x: number, y: number, len: number, wid: number, ang: number, v: number, ridge = 0.12) => {
  g.save()
  g.translate(x, y)
  g.rotate(ang)
  shape(g, `M0 0C${len * 0.25} ${-wid} ${len * 0.8} ${-wid * 0.8} ${len} 0C${len * 0.8} ${wid * 0.5} ${len * 0.3} ${wid * 0.6} 0 0z`, v)
  g.strokeStyle = tone(v + ridge)
  g.lineWidth = wid * 0.22
  g.beginPath()
  g.moveTo(len * 0.06, 0)
  g.quadraticCurveTo(len * 0.5, -wid * 0.25, len * 0.94, 0)
  g.stroke()
  g.restore()
}

/** Tema «Speed»: un vencejo en picada, y el aire que corta. */
function swift(g: G) {
  const r = rng(5)
  for (const [d, w] of [[62, 3], [70, 1.2], [88, 5], [97, 1.2]]) ring(g, 104, 26, d, w, 0.3)
  // El viento viene del rincón de arriba y se abre alrededor del pájaro.
  g.lineCap = 'round'
  for (let i = 0; i < 26; i++) {
    const q = i / 25
    g.strokeStyle = tone(0.2 + r() * 0.35)
    g.lineWidth = 0.7 + r() * 2.2
    g.beginPath()
    g.moveTo(lerp(40, 112, q), -6 + q * 20 + r() * 12)
    g.quadraticCurveTo(lerp(16, 112, q), lerp(90, 110, q), lerp(-24, 74, q) + r() * 8, lerp(180, 262, r()))
    g.stroke()
  }
  // El suelo se le acerca: surcos en perspectiva.
  for (let i = 0; i < 6; i++) ring(g, 30, 300, 48 + i * i * 2.1, 2 + i * 0.7, 0.34 + i * 0.03)
  const cx = 46, cy = 128, dir = 2.13
  g.save()
  g.translate(cx, cy)
  g.rotate(dir)
  g.fillStyle = tone(0.3)
  for (const side of [-1, 1]) {
    g.save()
    g.scale(1, side)
    // Ala en hoz: el brazo sale del hombro y las primarias, de la muñeca, casi paralelas.
    for (let i = 0; i < 9; i++) leaf(g, 13 - i * 0.9, 27 - i * 2, lerp(70, 34, (i / 8) ** 0.7), 3.6, lerp(2.16, 2.62, i / 8), 0.54 + i * 0.014)
    for (let i = 0; i < 9; i++) leaf(g, 9 - i * 0.7, 13 - i, 27 - i * 0.6, 3.2, 2.66 + i * 0.03, 0.62)
    for (let i = 0; i < 9; i++) leaf(g, 17 - i * 0.6, 27 - i * 2.6, 24 - i * 0.8, 3, 2.3 + i * 0.05, 0.72)
    for (let i = 0; i < 9; i++) leaf(g, 18.5 - i * 0.7, 27 - i * 2.7, 11, 2.6, 2.3 + i * 0.05, 0.82)
    // Cola ahorquillada.
    for (let i = 0; i < 4; i++) leaf(g, -20, 1 + i * 0.7, 26 + i * 6, 2.8, Math.PI - 0.05 - i * 0.1, 0.6 + i * 0.03)
    g.restore()
  }
  shape(g, 'M33 0C27-6 17-8 6-7.500-8-7-20-4-27 0-20 4-8 7 6 7.500 17 8 27 6 33 0z', 0.9)
  shape(g, 'M41 0C36-2.500 32-5 27-5.500 22-5 20-2 20 0 20 2 22 5 27 5.500 32 5 36 2.500 41 0z', 0.98)
  g.fillStyle = tone(0.45)
  g.beginPath()
  g.arc(29, -2.6, 1.3, 0, 7)
  g.fill()
  g.restore()
}

/** Tema «craftear»: el martillo cae sobre el yunque, con el sol de la bandera detrás. */
function forge(g: G) {
  const sx = 50, sy = 66
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2
    g.save()
    g.translate(sx, sy)
    g.rotate(a)
    // Uno recto y uno ondulado, como en el Sol de Mayo.
    if (i % 2) shape(g, 'M20-2.400L58 0 20 2.400z', 0.5)
    else shape(g, 'M20-2.600C28-7 32 2 40-3 46-6 50 0 56-1 50 3 46-1 41 2 33 7 28 0 20 2.600z', 0.44)
    g.restore()
  }
  g.fillStyle = tone(0.62)
  g.beginPath()
  g.arc(sx, sy, 21, 0, 7)
  g.fill()
  ring(g, sx, sy, 17.5, 1.4, 0.4)
  // Piso de tablas.
  for (let i = 0; i < 7; i++) {
    g.strokeStyle = tone(0.24)
    g.lineWidth = 1.2
    g.beginPath()
    g.moveTo(-5, 232 + i * i * 0.9)
    g.lineTo(105, 232 + i * i * 0.9)
    g.stroke()
  }
  // Tronco y yunque.
  shape(g, 'M27 208H77L82 262H22z', 0.5)
  for (let i = 0; i < 8; i++) {
    g.strokeStyle = tone(0.36)
    g.lineWidth = 1.1
    g.beginPath()
    g.moveTo(31 + i * 6, 211)
    g.quadraticCurveTo(29 + i * 6.4, 236, 27 + i * 7, 262)
    g.stroke()
  }
  shape(g, 'M4 160C16 158 24 158 30 157H92V167C82 169 72 172 68 180 66 187 70 193 80 197V208H26V197C38 193 42 188 40 181 36 172 18 172 4 160z', 0.84)
  shape(g, 'M30 157H92V162H30z', 0.97)
  // Chispas, desde el golpe.
  for (let i = 0; i < 17; i++) {
    const a = -Math.PI * (0.03 + (i / 16) * 0.94)
    if (i > 8 && i < 13) continue
    leaf(g, 50 + Math.cos(a) * 11, 154 + Math.sin(a) * 6, 13 + ((i * 7) % 5) * 5, 1.5, a, 0.7)
  }
  // Martillo.
  g.save()
  g.translate(49, 140)
  g.rotate(0.62)
  shape(g, 'M-3.200-10L-4.200-92C-4-96 4-96 4.200-92L3.200-10z', 0.8)
  for (let i = 0; i < 6; i++) shape(g, `M-4.600 ${-88 + i * 5}L4.600 ${-90 + i * 5}V${-87.4 + i * 5}L-4.600 ${-85.4 + i * 5}z`, 0.92)
  shape(g, 'M-21-12H12C18-12 22-8 28-3 22 0 18 5 12 6H-21z', 0.95)
  shape(g, 'M-26-14H-19V8H-26z', 1)
  g.restore()
}

/** Tema «vos o yo»: dos perfiles enfrentados y una sola zanahoria. */
function duel(g: G) {
  for (const [d, w] of [[44, 1.4], [50, 4.5], [57, 1.4]]) ring(g, 50, 92, d, w, 0.34)
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2
    g.strokeStyle = tone(0.32)
    g.lineWidth = 1.3
    g.beginPath()
    g.moveTo(50 + Math.cos(a) * 60, 92 + Math.sin(a) * 60)
    g.lineTo(50 + Math.cos(a) * (i % 3 ? 65 : 76), 92 + Math.sin(a) * (i % 3 ? 65 : 76))
    g.stroke()
  }
  const face = 'M-4 40C10 34 29 40 34 58 36 65 36 70 36 75L34.500 80 44.500 98C45 100.500 42 102 38.500 102L41.500 107.500 38 110.500 41 115 37 120C39 124 40 128 38 132 34 138 26 138 21 137 20 150 22 160 34 170 40 178 42 196 42 262H-4z'
  for (const side of [0, 1]) {
    g.save()
    if (side) {
      g.translate(100, 0)
      g.scale(-1, 1)
    }
    // Uno liso y saliente; el otro, hecho de surcos.
    shape(g, face, side ? 0.5 : 0.82)
    g.clip(new Path2D(face))
    if (side) {
      for (let i = 0; i < 60; i++) {
        g.strokeStyle = tone(0.76)
        g.lineWidth = 2
        g.beginPath()
        g.moveTo(-6, 34 + i * 4)
        g.quadraticCurveTo(20, 26 + i * 4, 48, 38 + i * 4)
        g.stroke()
      }
    } else {
      // Pelo y pliegues de la ropa.
      for (let i = 0; i < 9; i++) {
        g.strokeStyle = tone(i % 2 ? 0.96 : 0.6)
        g.lineWidth = 2.6
        g.beginPath()
        g.moveTo(30 - i * 2.5, 42 + i * 0.5)
        g.bezierCurveTo(14 - i * 2, 50 + i * 3, 20 - i * 2.4, 84, 6 - i * 2, 112 + i * 3)
        g.stroke()
      }
      for (let i = 0; i < 7; i++) leaf(g, 30 - i * 3, 172 + i * 5, 90, 3, 1.5 + i * 0.06, 0.7)
    }
    // Ojo.
    leaf(g, 24, 82, 10, 2.6, 0.08, side ? 0.95 : 0.45, -0.2)
    g.restore()
  }
  // La zanahoria, entre los dos.
  for (const a of [-2.35, -1.95, -1.57, -1.2, -0.8]) {
    leaf(g, 50, 172, 24 + Math.cos(a + 1.57) * 9, 4.6, a, 0.9)
  }
  shape(g, 'M39 176C41 168 59 168 61 176 63 194 56 222 50 240 44 222 37 194 39 176z', 1)
  for (let i = 0; i < 7; i++) {
    g.strokeStyle = tone(0.7)
    g.lineWidth = 1.2
    g.beginPath()
    const y = 180 + i * 7.5, w = 9 - i
    g.moveTo(50 - (i % 2 ? w : -1), y)
    g.quadraticCurveTo(50, y + 2.4, 50 + (i % 2 ? 1 : w), y)
    g.stroke()
  }
}

const motifs: Record<StoneId, (g: G) => void> = { slapjam: swift, gamejam: forge, carrot: duel }

/** Promedio de vecinos, en dos pasadas: redondea los cantos del relieve. */
function soften(src: Float32Array, w: number, h: number, q: number) {
  const mid = new Float32Array(src.length), out = new Float32Array(src.length)
  const n = q * 2 + 1
  for (let y = 0; y < h; y++) {
    let sum = 0
    for (let x = -q; x <= q; x++) sum += src[y * w + clamp(x, 0, w - 1)]
    for (let x = 0; x < w; x++) {
      mid[y * w + x] = sum / n
      sum += src[y * w + Math.min(w - 1, x + q + 1)] - src[y * w + Math.max(0, x - q)]
    }
  }
  for (let x = 0; x < w; x++) {
    let sum = 0
    for (let y = -q; y <= q; y++) sum += mid[clamp(y, 0, h - 1) * w + x]
    for (let y = 0; y < h; y++) {
      out[y * w + x] = sum / n
      sum += mid[Math.min(h - 1, y + q + 1) * w + x] - mid[Math.max(0, y - q) * w + x]
    }
  }
  return out
}

const smooth = (t: number) => t * t * (3 - 2 * t)

const cache = new Map<StoneId, HTMLCanvasElement>()

/** La losa terminada. `lx`: de qué lado le pega la luz (-1 izquierda, 1 derecha); de arriba, siempre. */
export function stone(id: StoneId, lx: number) {
  const done = cache.get(id)
  if (done) return done
  const w = W * K, h = H * K
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d', { willReadFrequently: true })!
  g.fillStyle = tone(0.16)
  g.fillRect(0, 0, w, h)
  g.scale(K, K)
  motifs[id](g)
  const image = g.getImageData(0, 0, w, h)
  const px = image.data
  const raw = new Float32Array(w * h)
  for (let i = 0; i < raw.length; i++) raw[i] = px[i * 4] / 255
  const fine = soften(raw, w, h, 1), wide = soften(raw, w, h, 5)
  const seed = id.length * 7 + id.charCodeAt(0)
  const height = new Float32Array(w * h)
  // Cuánto le falta a cada punto para el borde, que está roto a golpes.
  const rim = new Float32Array(w * h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      const near = Math.min(x, y, w - 1 - x, h - 1 - y)
      // Lascas grandes y pocas, sobre todo en las esquinas.
      const corner = clamp(1 - (Math.min(x, w - 1 - x) + Math.min(y, h - 1 - y)) / 46)
      const chip = noise(x / 40 + seed, y / 40) ** 2 * 8 + noise(x / 11, y / 11 + seed) * 2.5 + corner * 11 * noise(x / 15, y / 15 + seed * 3)
      rim[i] = near - chip
      const grain = noise(x / 2.1, y / 2.1 + seed) * 0.05 + noise(x / 9 + seed, y / 13) * 0.1
      // Listón liso alrededor del tallado.
      const frame = 0.74 * (1 - smooth(clamp((near - 13) / 4)))
      height[i] = Math.max(fine[i] * 0.55 + wide[i] * 0.6, frame) + grain + Math.min(0, rim[i] / 5 - 1) * 0.35
    }
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      const dx = height[y * w + Math.min(w - 1, x + 1)] - height[y * w + Math.max(0, x - 1)]
      const dy = height[Math.min(h - 1, y + 1) * w + x] - height[Math.max(0, y - 1) * w + x]
      const light = clamp(0.6 + (-dx * lx * 0.7 + dy * 0.9) * 3, 0.05, 1.4)
      // Lo hundido junta sombra y mugre; lo que sobresale está gastado y claro.
      const deep = clamp(height[i] / 1.05)
      const v = light * lerp(0.34, 1.58, smooth(deep)) * lerp(1.12, 0.84, y / h)
      px[i * 4] = clamp(v * 184 + 6, 0, 255)
      px[i * 4 + 1] = clamp(v * 187 + 9, 0, 255)
      px[i * 4 + 2] = clamp(v * 196 + 20, 0, 255)
      px[i * 4 + 3] = clamp(rim[i] + 0.5) * 255
    }
  }
  g.putImageData(image, 0, 0)
  cache.set(id, c)
  return c
}
