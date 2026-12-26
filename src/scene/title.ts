/** Pinturas de la pantalla de inicio: cielo, vórtice y ciudad. */
import { clamp, dab, lerp, line, noise, pick, ribbon, rng, spiral, strokeSpiral, type G, type Pt } from './brush'

/** Centro y radio del agujero negro, en fracción del alto de pantalla. */
export const HOLE = { y: 0.095, r: 0.108 }

/** Curva de un ala: del embudo central (t=0) hacia el borde superior (t=1). */
export function wingPoint(side: number, k: number, t: number, cx: number, H: number): Pt {
  const x = [side * 0.003, side * 0.004, side * lerp(0.105, 0.22, k), side * lerp(0.17, 1.12, k ** 0.8)]
  const y = [0.47, lerp(0.2, 0.3, k), lerp(0.25, 0.215, k), lerp(-0.14, 0.05, k)]
  const m = 1 - t
  const b = [m * m * m, 3 * m * m * t, 3 * m * t * t, t * t * t]
  return {
    x: cx + H * (x[0] * b[0] + x[1] * b[1] + x[2] * b[2] + x[3] * b[3]),
    y: H * (y[0] * b[0] + y[1] * b[1] + y[2] * b[2] + y[3] * b[3]),
  }
}

export type Tendril = { pts: Pt[]; gold: boolean; width: number }

/** Las raíces que salen del embudo. Con semilla fija: la capa animada usa las mismas. */
export function tendrils(W: number, H: number): Tendril[] {
  const r = rng(77)
  const cx = W / 2
  const out: Tendril[] = []
  const N = 19
  for (const side of [-1, 1]) {
    for (let i = 0; i < N; i++) {
      const f = i / (N - 1)
      const gold = i % 4 === 1
      const start = wingPoint(side, lerp(0.95, 0.2, f), lerp(0.62, 0.16, f), cx, H)
      let a = lerp(0.12, 1.35, f) + (r() - 0.5) * 0.25
      const steps = gold ? 92 : 74
      const length = H * lerp(0.72, 0.42, f) * (0.65 + r() * 0.5)
      const phase = r() * 100
      const curl = r() < 0.5 ? 1 : -1
      const p = { ...start }
      const pts: Pt[] = [{ ...p }]
      for (let s = 0; s < steps; s++) {
        const t = s / steps
        let step = length / steps
        if (gold && t > 0.55) {
          const q = (t - 0.55) / 0.45
          a += curl * lerp(0.1, 0.62, q)
          step *= lerp(1, 0.45, q)
        } else {
          a += (noise(phase + s * 0.13, i) - 0.5) * 0.34 + (lerp(0.42, 1.2, f) - a) * 0.035
        }
        p.x += Math.cos(a) * step * side
        p.y += Math.sin(a) * step
        pts.push({ ...p })
      }
      out.push({ pts, gold, width: H * (gold ? 0.0075 : 0.004 + r() * 0.009) })
    }
  }
  return out
}

export function paintSky(g: G, W: number, SH: number, H: number) {
  const r = rng(11)
  const cx = W / 2
  const base = g.createLinearGradient(0, 0, 0, SH)
  const stops: [number, string][] = [
    [0, '#0a1160'], [0.35, '#1a31b0'], [0.68, '#121a6a'], [0.92, '#080e3a'], [1.22, '#0f2566'], [1.5, '#1d46a8'],
  ]
  stops.forEach(([y, c]) => base.addColorStop(clamp((y * H) / SH), c))
  g.fillStyle = base
  g.fillRect(0, 0, W, SH)
  const glow = g.createRadialGradient(cx, H * 0.36, 0, cx, H * 0.36, H * 0.75)
  glow.addColorStop(0, 'rgba(58,92,240,.75)')
  glow.addColorStop(1, 'rgba(30,50,190,0)')
  g.fillStyle = glow
  g.fillRect(0, 0, W, H * 1.2)

  // Capa de óleo: pinceladas que irradian del vórtice y abajo se vuelven horizontales.
  const n = Math.round((W * SH) / 330)
  const upper = ['#0b1470', '#1d3bd0', '#2a55e8', '#3b2fa0', '#0a0f52', '#3f74e6']
  const lower = ['#0a1236', '#153a92', '#0c1c52', '#2257b8', '#2a2358', '#0f2a70']
  for (let i = 0; i < n; i++) {
    const x = r() * W
    const y = r() * SH
    const low = clamp((y / H - 0.55) / 0.35)
    const radial = Math.atan2(y - H * HOLE.y, x - cx)
    const wave = (noise(x * 0.004, y * 0.004) - 0.5) * 2.4
    const ang = lerp(radial, 0, low) + wave
    dab(g, r, x, y, 26 + r() * 80, 2 + r() * 7, ang, pick(r, r() < low ? lower : upper), 0.05 + r() * 0.16)
  }

  // Marcos cuadrados y espirales, casi borrados. Solo arriba: el cielo del menú va más limpio.
  for (let i = 0; i < 46; i++) {
    const side = r() < 0.5 ? -1 : 1
    const x = cx + side * (0.32 + r() * 0.75) * H
    const y = (0.16 + r() * 0.62) * H
    const s = H * (0.012 + r() * 0.028)
    g.globalAlpha = (0.16 + r() * 0.38) * (y < H * 0.46 ? 1 : 0)
    g.strokeStyle = pick(r, ['#3fb7d8', '#5a49c8', '#2f7de0', '#7d5bd0'])
    g.lineWidth = s * 0.26
    g.strokeRect(x, y, s, s)
    g.globalAlpha *= 0.4
    g.strokeRect(x + s * 0.7, y - s * 0.55, s * 0.7, s * 0.7)
  }
  for (let i = 0; i < 26; i++) {
    const x = cx + (r() < 0.5 ? -1 : 1) * (0.25 + r() * 0.7) * H
    const y = (0.15 + r() * 0.7) * H
    strokeSpiral(g, r, x, y, H * (0.018 + r() * 0.045), pick(r, ['#0a1050', '#4d7df0', '#2b2f96']), y < H * 0.52 ? 0.3 + r() * 0.3 : 0.1, 2.4)
  }

  g.globalAlpha = 1
  for (const side of [0, W]) {
    const v = g.createLinearGradient(side, 0, side ? W - H * 0.45 : H * 0.45, 0)
    v.addColorStop(0, 'rgba(4,7,44,.72)')
    v.addColorStop(1, 'rgba(4,7,44,0)')
    g.fillStyle = v
    g.fillRect(0, 0, W, SH)
  }
}

export function paintVortex(g: G, W: number, H: number) {
  const r = rng(23)
  const cx = W / 2

  tendrils(W, H).forEach((t) => {
    if (t.gold) {
      ribbon(g, r, t.pts, t.width, '#e09a2c', '#ffe9a6', 0.92)
      const end = t.pts[t.pts.length - 1]
      for (let i = 0; i < 8; i++) {
        g.fillStyle = pick(r, ['#ffd66b', '#f0a63a', '#fff1c4'])
        g.beginPath()
        g.arc(end.x + (r() - 0.5) * H * 0.09, end.y + (r() - 0.5) * H * 0.09, 0.8 + r() * 2.8, 0, 7)
        g.fill()
      }
    } else {
      ribbon(g, r, t.pts, t.width, pick(r, ['#2f6df2', '#3f8cf5', '#5a6cf0', '#7fa9ff']), '#bfe0ff', 0.62 + r() * 0.3)
      // Ramita secundaria.
      const s = t.pts[Math.floor(t.pts.length * (0.3 + r() * 0.3))]
      const dir = Math.sign(s.x - cx) || 1
      const pts = Array.from({ length: 28 }, (_, i) => ({
        x: s.x + dir * i * H * 0.0065,
        y: s.y + i * H * 0.0035 + Math.sin(i * 0.4 + r()) * H * 0.004,
      }))
      ribbon(g, r, pts, t.width * 0.45, '#4d86f5', '#cfe6ff', 0.5)
    }
  })

  // Alas: miles de toques que siguen la corriente.
  const count = Math.round(7600 * clamp(W / (H * 1.7), 0.5, 1.2))
  for (let i = 0; i < count; i++) {
    const side = r() < 0.5 ? -1 : 1
    const k = r()
    const t = r() ** 0.7
    const p = wingPoint(side, k, t, cx, H)
    const q = wingPoint(side, k, t + 0.01, cx, H)
    const ang = Math.atan2(q.y - p.y, q.x - p.x)
    const heat = noise(p.x * 0.009 + 40, p.y * 0.014) + noise(p.x * 0.03, p.y * 0.03) * 0.35
    const fade = 1 - clamp((t - 0.55) / 0.45) * 0.88
    const color =
      heat > 0.82 && t > 0.3
        ? pick(r, ['#ffd23f', '#f7a823', '#ffe887', '#e8862a'])
        : pick(r, ['#ffffff', '#e4e2f8', '#c9c5ee', '#a9b2ec', '#f5efff', '#8f97df'])
    const spread = H * 0.012 * t
    dab(g, r, p.x + (r() - 0.5) * spread, p.y + (r() - 0.5) * spread,
      H * (0.01 + r() ** 2 * 0.06) * (0.5 + t), H * (0.001 + r() ** 2 * 0.0062 * (0.35 + t)), ang, color, (0.35 + r() * 0.6) * fade)
  }

  // Hilo que cae hasta la ciudad.
  for (let i = 0; i < 520; i++) {
    const t = r()
    const y = H * lerp(0.4, 0.84, t)
    const w = H * lerp(0.012, 0.0025, t)
    dab(g, r, cx + (r() - 0.5) * w, y, H * (0.02 + r() * 0.04), 1 + r() * 1.6, Math.PI / 2, pick(r, ['#fff', '#dfe3ff', '#ffe9b0']), 0.75 * (1 - t * 0.5))
  }
  for (let i = 0; i < 300; i++) {
    const t = r()
    g.globalAlpha = 0.3 + r() * 0.6
    g.fillStyle = pick(r, ['#fff', '#ffe08a', '#bcd0ff'])
    const s = 0.6 + r() * 1.6
    g.fillRect(cx + (r() + r() - 1) * H * lerp(0.04, 0.2, t), H * lerp(0.36, 0.8, t), s, s)
  }
  g.globalAlpha = 1

  // Aro de luz alrededor del agujero.
  const cy = H * HOLE.y
  const R = H * HOLE.r
  for (let i = 0; i < 1500; i++) {
    const a = r() * Math.PI * 2
    const d = R * (0.98 + r() ** 1.5 * 0.42)
    const inner = d < R * 1.14
    const color = inner
      ? pick(r, ['#ffd23f', '#ffe887', '#f3a32a', '#fff6d0'])
      : pick(r, ['#ffffff', '#ebe8ff', '#cfcaf2', '#ffe9a0'])
    dab(g, r, cx + Math.cos(a) * d, cy + Math.sin(a) * d, H * (0.015 + r() * 0.03), H * (0.002 + r() * 0.005), a + Math.PI / 2 + 0.12, color, 0.45 + r() * 0.5)
  }
}

/** Disco negro (se pinta en un lienzo cuadrado que después gira). */
export function paintHole(g: G, S: number) {
  const r = rng(5)
  const c = S / 2
  const R = S / 2 - 3
  g.save()
  g.beginPath()
  for (let i = 0; i <= 90; i++) {
    const a = (i / 90) * Math.PI * 2
    const d = R * (0.965 + noise(Math.cos(a) * 4 + 9, Math.sin(a) * 4 + 9) * 0.035)
    g.lineTo(c + Math.cos(a) * d, c + Math.sin(a) * d)
  }
  g.clip()
  const f = g.createRadialGradient(c, c, 0, c, c, R)
  f.addColorStop(0, '#07060c')
  f.addColorStop(0.6, '#15131d')
  f.addColorStop(1, '#2a2632')
  g.fillStyle = f
  g.fillRect(0, 0, S, S)
  for (let i = 0; i < 620; i++) {
    const a = r() * 6.28
    const d = R * r() ** 0.55
    const off = noise(d * 0.05, a) * R * 0.1
    dab(g, r, c + Math.cos(a) * d + off, c + Math.sin(a) * d, R * (0.08 + r() * 0.24), 1 + r() * 4, a + 1.72,
      pick(r, ['#000', '#3a3642', '#524d59', '#1b1822', '#6f6a78']), 0.12 + r() * 0.3)
  }
  g.restore()
}

/* ------------------------------------------------------------------ */
/*  Ciudad                                                             */
/* ------------------------------------------------------------------ */

const NIGHT = ['#10155e', '#1b1f8c', '#2a2ab8', '#1a1450', '#3a2a94', '#0d1048', '#243fc0']
const LIT = ['#c98f2f', '#e0b45a', '#d8c9a8', '#a9b0dc', '#8a6a3a', '#e8dcc0']

type Paint = {
  g: G
  /** Azar del diseño: qué edificio va en cada lugar. */
  r: () => number
  /** Azar del pincel, aparte, para que retocar la pintura no mueva la ciudad. */
  q: () => number
  /** Color con la noche encima: los edificios de atrás y de los costados se hunden en el azul. */
  ink: (hex: string, light?: number) => string
  /** Los techos asoman por encima: les llega la luz del vórtice y casi no se apagan. */
  sky: (hex: string, light?: number) => string
}

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.length < 7 ? hex[(i + 1) / 2].repeat(2) : hex.slice(i, i + 2), 16))
/** `light` aclara (positivo) u oscurece (negativo) la carga del pincel. */
const dusk = (shade: number) => (hex: string, light = 0) =>
  `rgb(${channels(hex).map((v, i) => Math.round(lerp(clamp(v * (1 + light) + light * 26, 0, 255), [11, 15, 82][i], shade))).join(' ')})`

/** Contorno a pulso: une los puntos con tramos que tiemblan un poco. */
function shaky(g: G, pts: number[][], jitter: number) {
  g.beginPath()
  pts.forEach(([ax, ay], i) => {
    const [bx, by] = pts[(i + 1) % pts.length]
    for (let k = 0; k < 3; k++) {
      const x = lerp(ax, bx, k / 3), y = lerp(ay, by, k / 3)
      g.lineTo(x + (noise(x * 0.21, y * 0.17) - 0.5) * jitter, y + (noise(y * 0.19 + 7, x * 0.23) - 0.5) * jitter)
    }
  })
  g.closePath()
}

function windows({ g, r, q, ink }: Paint, x: number, y: number, w: number, h: number, lit: number) {
  const cell = Math.max(3.2, w / (3 + Math.floor(r() * 3)))
  for (let yy = y + cell * 0.4; yy < y + h - cell; yy += cell * 1.15) {
    for (let xx = x + cell * 0.2; xx < x + w - cell * 0.6; xx += cell) {
      if (r() < 0.3) continue
      const alpha = 0.35 + r() * 0.6
      const color = r() < lit ? pick(r, ['#ffd45a', '#f2a93a', '#fff0b8']) : pick(r, ['#070a38', '#4b5ce0', '#2b1f6c', '#6a87ee'])
      // Cada ventana es un toque de pincel, no un cuadrado.
      const s = cell * 0.6
      shaky(g, [[xx, yy], [xx + s, yy + (q() - 0.5) * s * 0.3], [xx + s * (0.9 + q() * 0.2), yy + s], [xx + s * 0.05, yy + s * (0.9 + q() * 0.25)]], s * 0.3)
      g.globalAlpha = Math.min(1, alpha + 0.12)
      g.fillStyle = ink(color)
      g.fill()
    }
  }
  g.globalAlpha = 1
}

function mosaic({ g, r, q, ink }: Paint, x: number, y: number, w: number, h: number, colors: string[]) {
  const s = Math.max(5, w / 3)
  for (let yy = y; yy < y + h; yy += s) {
    for (let xx = x; xx < x + w; xx += s) {
      const a = Math.min(s, x + w - xx)
      const b = Math.min(s, y + h - yy)
      const alpha = 0.35 + r() * 0.5
      const color = pick(r, colors)
      const corner = r() < 0.5
      shaky(g, corner ? [[xx, yy], [xx + a, yy], [xx, yy + b]] : [[xx + a, yy], [xx + a, yy + b], [xx, yy + b]], s * 0.16)
      g.globalAlpha = alpha
      g.fillStyle = ink(color)
      g.fill()
      // La carga del pincel, a lo largo del corte del mosaico.
      const slant = corner ? Math.atan2(b, -a) : Math.atan2(-b, a)
      const k = corner ? 0.34 : 0.66
      dab(g, q, xx + a * k, yy + b * k, s * 0.8, s * 0.3, slant, ink(color, q() < 0.5 ? 0.22 : -0.2), alpha * 0.8)
      if (r() < 0.22) {
        g.globalAlpha = alpha
        g.strokeStyle = ink(pick(r, ['#ffd98a', '#8fa8ff', '#05082e']))
        g.lineWidth = 1
        for (let t = 0.12; t < 0.5; t += 0.14) {
          shaky(g, [[xx + a * t, yy + b * t], [xx + a * (1 - t), yy + b * t], [xx + a * (1 - t), yy + b * (1 - t)], [xx + a * t, yy + b * (1 - t)]], s * 0.12)
          g.stroke()
        }
      }
    }
  }
  g.globalAlpha = 1
}

function building(p: Paint, x: number, base: number, w: number, h: number, warm: number) {
  const { g, r, q, ink, sky } = p
  const lit = r() < warm
  const body = pick(r, lit ? LIT : NIGHT)
  const top = base - h
  const wobble = Math.max(1.4, w * 0.07)
  // Pared: color de base y brochazos verticales, claros a la izquierda y oscuros a la derecha.
  shaky(g, [[x, top], [x + w, top], [x + w, base + 2], [x, base + 2]], wobble)
  g.fillStyle = ink(body)
  g.fill()
  const wall = (n: number, alpha: number) => {
    for (let i = 0; i < n; i++) {
      const k = q()
      const len = Math.min(h * 0.9, w * (0.5 + q() * 0.9))
      dab(g, q, x + w * (0.06 + k * 0.88), top + len * 0.45 + q() * Math.max(0, h - len * 0.8), len, w * (0.1 + q() * 0.16),
        Math.PI / 2 + (q() - 0.5) * 0.24, ink(body, (0.5 - k) * 0.55 + (q() - 0.5) * 0.55), alpha)
    }
  }
  wall(Math.min(26, 5 + Math.round((h / w) * 5)), 0.7)

  const roof = r()
  const roofColor = pick(r, r() < warm ? ['#d98a35', '#e8a94a', '#7b86d8'] : ['#1a1c74', '#33309c', '#10124e', '#4a5fd0'])
  g.fillStyle = sky(roofColor)
  if (roof < 0.4) {
    const rh = w * (0.7 + r() * 1.5)
    shaky(g, [[x - w * 0.06, top], [x + w / 2, top - rh], [x + w * 1.06, top]], wobble * 0.7)
    g.fill()
    // Tejado: los trazos bajan desde la punta.
    for (let i = 0; i < 15; i++) {
      const k = (i + q()) / 15
      const foot = x + w * lerp(0, 1, k)
      const t = 0.3 + q() * 0.5
      const px = lerp(x + w / 2, foot, t), py = lerp(top - rh, top, t)
      dab(g, q, px, py, rh * (0.3 + q() * 0.3), w * (0.05 + t * 0.1), Math.atan2(rh, foot - x - w / 2), sky(roofColor, k > 0.55 ? -0.2 - q() * 0.35 : q() * 0.5 - 0.05), 0.85)
    }
    dab(g, q, x + w / 2, top - rh - w * 0.17, w * 0.4, 1.6, Math.PI / 2, sky(lit ? '#fff0c0' : '#6f8cf4'), 0.9)
  } else if (roof < 0.58) {
    g.beginPath()
    g.moveTo(x, top)
    g.bezierCurveTo(x - w * 0.2, top - w * 0.6, x + w * 0.4, top - w * 0.7, x + w / 2, top - w * 1.25)
    g.bezierCurveTo(x + w * 0.6, top - w * 0.7, x + w * 1.2, top - w * 0.6, x + w, top)
    g.fill()
    // Cúpula: gajos que suben y se juntan en la aguja.
    for (let i = 0; i < 20; i++) {
      const k = (i + q()) / 20, t = q() * 0.75
      const half = 0.5 * (1 - t) ** 0.55 * (t < 0.3 ? 1.04 : 0.98)
      const side = k * 2 - 1
      dab(g, q, x + w * (0.5 + side * half * 0.92), top - w * (0.08 + t * 0.85), w * (0.22 + q() * 0.2), w * (0.06 + (1 - t) * 0.08),
        -Math.PI / 2 - side * (t < 0.25 ? -0.12 : 0.75), sky(roofColor, -side * 0.28 + (q() - 0.35) * 0.5), 0.8)
    }
    g.strokeStyle = sky('#ffdf95')
    for (const k of [0.3, 0.5, 0.7]) {
      g.globalAlpha = 0.4 + q() * 0.3
      g.lineWidth = 0.7 + q() * 0.9
      g.beginPath()
      g.moveTo(x + w * k, top)
      g.quadraticCurveTo(x + w * (k * 1.3 - 0.15) + (q() - 0.5) * 2, top - w * 0.6, x + w / 2, top - w * 1.2)
      g.stroke()
    }
  } else if (roof < 0.8) {
    for (let i = 0; i < 4; i += 2) {
      const a = x + (i * w) / 4
      shaky(g, [[a, top - w * 0.16], [a + w / 4, top - w * 0.16], [a + w / 4, top + 1], [a, top + 1]], wobble * 0.5)
      g.fill()
    }
  }
  g.globalAlpha = 1

  const style = r()
  if (style < 0.5) windows(p, x, top, w, h, lit ? 0.35 : 0.28 + warm * 0.4)
  else if (style < 0.85) mosaic(p, x, top, w, h, lit ? LIT : [...NIGHT, '#6a7df0'])
  else {
    const color = ink(lit ? '#7a5320' : '#6d86f0')
    for (let yy = top + 4; yy < base; yy += 5) {
      const slip = (r() - 0.5) * 3
      dab(g, q, x + w / 2, yy + slip / 2, w * 0.95, 1.5, Math.atan2(slip, w), color, 0.65)
    }
    g.strokeStyle = color
    g.globalAlpha = 0.85
    g.lineWidth = Math.max(1, w * 0.04)
    line(g, spiral(x + w / 2, top + w * 0.6, w * 0.36, 2.5, r() * 6))
    g.stroke()
  }
  // Lado en sombra y canto con luz, a brochazos sueltos que se montan sobre los adornos.
  for (let i = 0, n = Math.min(12, 3 + Math.round((h / w) * 2.4)); i < n; i++) {
    const y = top + ((i + q()) / n) * h
    dab(g, q, x + w * (0.76 + q() * 0.2), y, w * (0.6 + q() * 0.5), w * 0.2, Math.PI / 2 + (q() - 0.5) * 0.12, ink('#05072e'), 0.38)
    if (i % 2) dab(g, q, x + w * 0.03, y, w * (0.4 + q() * 0.6), 1.8, Math.PI / 2, ink('#c9d6ff'), 0.6)
  }
  g.globalAlpha = 1
}

/** El lienzo empieza en y = 0.52H de la pantalla. */
export function paintCity(g: G, W: number, CH: number, H: number) {
  const r = rng(91)
  const q = rng(17)
  const cx = W / 2
  const rows = [
    { base: 0.32, scale: 1.25, amp: 0.2, shade: 0.52 },
    { base: 0.36, scale: 1, amp: 0.16, shade: 0.24 },
    { base: 0.4, scale: 0.9, amp: 0.115, shade: 0.06 },
    { base: 0.44, scale: 0.85, amp: 0.075, shade: 0.03 },
  ]
  rows.forEach((row) => {
    let x = -10
    while (x < W) {
      const w = H * (0.017 + r() * 0.03) * row.scale
      const d = Math.abs(x + w / 2 - cx) / H
      const rise = 1 - clamp((d - 0.12) / 0.62) * 0.8
      const h = H * (0.03 + row.amp * rise * (0.35 + r() * 0.75))
      const warm = clamp(0.8 - d * 1.5, 0.05, 0.7)
      if (d < 0.82 && r() > (d - 0.45) * 1.6) {
        const shade = clamp(row.shade + (d - 0.3) * 0.75, 0, 0.8)
        building({ g, r, q, ink: dusk(shade), sky: dusk(shade * 0.3) }, x, H * row.base, w, h, warm)
      }
      x += w * (0.82 + r() * 0.3)
    }
  })
  // Luz del hilo sobre los techos del centro.
  const glow = g.createRadialGradient(cx, H * 0.3, 0, cx, H * 0.3, H * 0.26)
  glow.addColorStop(0, 'rgba(255,226,150,.38)')
  glow.addColorStop(1, 'rgba(255,226,150,0)')
  g.globalCompositeOperation = 'source-atop'
  g.fillStyle = glow
  g.fillRect(0, 0, W, CH)
  // La base se deshace en puntitos y niebla.
  g.globalCompositeOperation = 'destination-out'
  const fade = g.createLinearGradient(0, H * 0.33, 0, H * 0.45)
  fade.addColorStop(0, 'rgba(0,0,0,0)')
  fade.addColorStop(1, 'rgba(0,0,0,1)')
  g.fillStyle = fade
  g.fillRect(0, H * 0.33, W, CH)
  g.fillStyle = '#000'
  for (let i = 0; i < 2600; i++) {
    const t = r()
    g.fillRect(r() * W, H * lerp(0.31, 0.45, t), 1 + t * 3, 1 + t * 3)
  }
  g.globalCompositeOperation = 'source-over'
}
