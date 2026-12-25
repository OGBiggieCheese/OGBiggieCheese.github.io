/** Maquetas de los edificios del mapa: un mini motor 3D (caras planas, sin librerías). */
import { clamp, lerp, rng, type G } from './brush'
import { stroke } from './oil'

export type BuildingId = 'catedral' | 'mansion' | 'reloj' | 'castillo' | 'observatorio' | 'casa'
type V = [number, number, number]
type Face = { pts: V[]; windows?: [number, number]; tone: number; clock?: boolean }
type Part = { faces: Face[]; key: V }

/** Medidas del dibujo; el centro de la base cae en (CX, CY). */
export const SPRITE = { width: 300, height: 340, cx: 150, cy: 246 }
const DENSITY = 2

/* ---------- Formas ---------- */
type Opt = { windows?: [number, number]; tone?: number; rot?: number; clock?: boolean }

/** Prisma, tronco o cono de `n` lados. */
function tower(n: number, cx: number, cy: number, r0: number, r1: number, z0: number, z1: number, o: Opt = {}): Part {
  const ring = (r: number, z: number): V[] =>
    Array.from({ length: n }, (_, i) => {
      const a = ((i + 0.5) / n) * Math.PI * 2 + (o.rot ?? 0)
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]
    })
  const a = ring(r0, z0)
  const b = ring(r1, z1)
  const tone = o.tone ?? 0
  const faces: Face[] = a.map((p, i) => {
    const j = (i + 1) % n
    return { pts: r1 ? [p, a[j], b[j], b[i]] : [p, a[j], b[i]], windows: o.windows, tone, clock: o.clock }
  })
  if (r1) faces.push({ pts: b, tone: tone + 0.06 })
  return { faces, key: [cx, cy, z0] }
}
function box(cx: number, cy: number, w: number, d: number, z0: number, z1: number, o: Opt & { cols?: number; rows?: number } = {}): Part {
  const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - d / 2, y1 = cy + d / 2
  const tone = o.tone ?? 0
  const rows = o.rows ?? 2
  const n = (len: number): [number, number] | undefined => (o.cols === 0 ? undefined : [Math.max(1, Math.round(len / (o.cols ?? 9))), rows])
  const side = (a: V, b: V, len: number): Face => ({ pts: [a, b, [b[0], b[1], z1], [a[0], a[1], z1]], windows: n(len), tone })
  return {
    key: [cx, cy, z0],
    faces: [
      side([x0, y0, z0], [x1, y0, z0], w), side([x1, y0, z0], [x1, y1, z0], d),
      side([x1, y1, z0], [x0, y1, z0], w), side([x0, y1, z0], [x0, y0, z0], d),
      { pts: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], tone: tone + 0.05 },
    ],
  }
}
/** Techo a dos aguas, con la cumbrera a lo largo de `y`. */
function gable(cx: number, cy: number, w: number, d: number, z: number, h: number, tone = -0.2): Part {
  const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - d / 2, y1 = cy + d / 2, t = z + h
  return {
    key: [cx, cy, z],
    faces: [
      { pts: [[x1, y0, z], [x1, y1, z], [cx, y1, t], [cx, y0, t]], tone },
      { pts: [[x0, y1, z], [x0, y0, z], [cx, y0, t], [cx, y1, t]], tone },
      { pts: [[x1, y1, z], [x0, y1, z], [cx, y1, t]], tone: 0.06 },
      { pts: [[x0, y0, z], [x1, y0, z], [cx, y0, t]], tone: 0 },
    ],
  }
}
function dome(cx: number, cy: number, r: number, z: number, tone = -0.12): Part[] {
  return Array.from({ length: 5 }, (_, i) => {
    const a = (i / 5) * (Math.PI / 2), b = ((i + 1) / 5) * (Math.PI / 2)
    return tower(16, cx, cy, r * Math.cos(a), i === 4 ? 0 : r * Math.cos(b), z + r * Math.sin(a), z + r * Math.sin(b), { tone })
  })
}
const pinnacle = (x: number, y: number, r: number, z0: number, z1: number, tip: number) => [
  tower(6, x, y, r, r, z0, z1, { tone: 0.04 }),
  tower(6, x, y, r * 1.35, 0, z1, z1 + tip, { tone: -0.22 }),
]
const four = (dx: number, dy: number, f: (x: number, y: number) => Part[]) => [f(-dx, -dy), f(dx, -dy), f(-dx, dy), f(dx, dy)].flat()

/* ---------- Edificios ---------- */
const models: Record<BuildingId, { turn: number; parts: () => Part[] }> = {
  catedral: {
    turn: -0.52,
    parts: () => [
      box(0, 0, 92, 128, 0, 5, { cols: 0, tone: -0.12 }),
      box(0, -10, 70, 92, 5, 30, { cols: 11, rows: 1 }),
      box(0, -10, 36, 96, 30, 56, { cols: 9, rows: 1 }),
      gable(0, -10, 40, 98, 56, 24),
      box(0, -28, 84, 26, 5, 50, { cols: 9, rows: 2 }),
      ...four(33, 40, (x, y) => pinnacle(x, y - 10, 4, 5, 46, 20)),
      box(0, 42, 34, 32, 5, 92, { cols: 8, rows: 5 }),
      ...four(15, 14, (x, y) => pinnacle(x, y + 42, 3.4, 84, 104, 20)),
      tower(8, 0, 42, 15, 13, 92, 118, { windows: [1, 1] }),
      tower(8, 0, 42, 16, 0, 118, 190, { tone: -0.2 }),
      ...pinnacle(-25, 48, 6, 5, 62, 34),
      ...pinnacle(25, 48, 6, 5, 62, 34),
    ],
  },
  reloj: {
    turn: 0.42,
    parts: () => [
      tower(32, 0, 0, 76, 74, 0, 7, { tone: -0.1 }),
      tower(32, 0, 0, 58, 56, 7, 14, { tone: -0.02 }),
      ...four(42, 42, (x, y) => pinnacle(x, y, 3.4, 7, 24, 9)),
      box(0, 0, 46, 46, 14, 34, { cols: 9, rows: 1 }),
      box(0, 0, 32, 32, 34, 118, { cols: 9, rows: 6 }),
      box(0, 0, 39, 39, 118, 124, { cols: 0, tone: 0.08 }),
      tower(4, 0, 0, 23, 23, 124, 150, { rot: 0, clock: true, tone: 0.03 }),
      tower(4, 0, 0, 27, 27, 150, 154, { rot: 0, tone: 0.08 }),
      tower(4, 0, 0, 25, 8, 154, 176, { rot: 0, tone: -0.22 }),
      tower(8, 0, 0, 7, 7, 176, 188, { windows: [1, 1] }),
      tower(8, 0, 0, 9, 0, 188, 212, { tone: -0.2 }),
    ],
  },
  mansion: {
    turn: 0.5,
    parts: () => [
      box(0, 0, 132, 92, 0, 4, { cols: 0, tone: -0.14 }),
      box(-32, -6, 46, 72, 4, 40, { rows: 3 }),
      gable(-32, -6, 50, 76, 40, 20),
      box(16, -14, 52, 34, 4, 30, { rows: 2 }),
      gable(16, -14, 56, 38, 30, 15),
      box(44, 6, 30, 60, 4, 46, { rows: 3 }),
      gable(44, 6, 34, 64, 46, 19),
      box(-42, -22, 7, 7, 44, 68, { cols: 0 }),
      box(50, 20, 6, 6, 50, 74, { cols: 0 }),
      tower(8, -6, 14, 12, 12, 4, 58, { windows: [1, 3] }),
      tower(8, -6, 14, 15, 0, 58, 88, { tone: -0.22 }),
    ],
  },
  castillo: {
    turn: 0.3,
    parts: () => [
      tower(12, 0, 0, 66, 60, 0, 10, { tone: -0.14 }),
      tower(8, 0, 0, 44, 42, 10, 42, { windows: [3, 2] }),
      ...four(34, 34, (x, y) => [
        tower(10, x, y, 11, 11, 8, 62, { windows: [1, 3] }),
        tower(10, x, y, 14, 13, 62, 67, { tone: 0.08 }),
        tower(10, x, y, 13, 0, 67, 104, { tone: -0.2 }),
      ]),
      tower(8, 0, 0, 25, 23, 42, 92, { windows: [2, 3] }),
      tower(8, 0, 0, 27, 27, 92, 97, { tone: 0.08 }),
      ...four(14, 14, (x, y) => pinnacle(x, y, 4, 92, 112, 20)),
      tower(8, 0, 0, 14, 13, 97, 128, { windows: [1, 2] }),
      tower(8, 0, 0, 17, 0, 128, 178, { tone: -0.2 }),
    ],
  },
  observatorio: {
    turn: -0.35,
    parts: () => [
      box(0, 0, 126, 96, 0, 4, { cols: 0, tone: -0.14 }),
      box(-8, -26, 104, 26, 4, 34, { rows: 2 }),
      box(-46, 8, 28, 60, 4, 34, { rows: 2 }),
      box(-8, -26, 90, 14, 34, 38, { cols: 0, tone: -0.1 }),
      tower(16, 30, 10, 31, 30, 4, 38, { windows: [1, 2] }),
      tower(16, 30, 10, 33, 33, 38, 42, { tone: 0.08 }),
      ...dome(30, 10, 28, 42),
      tower(8, 30, 10, 4, 0, 69, 82, { tone: 0.1 }),
    ],
  },
  casa: {
    turn: 0.25,
    parts: () => [
      box(-24, 0, 44, 58, 0, 30, { rows: 2 }),
      gable(-24, 0, 48, 62, 30, 16),
      box(28, 6, 44, 44, 0, 24, { rows: 2 }),
      gable(28, 6, 48, 48, 24, 14),
      box(-30, -14, 6, 6, 32, 54, { cols: 0 }),
    ],
  },
}

/* ---------- Dibujo ---------- */
/** De la sombra a la luz: tinta azul, acero y marfil. */
const RAMP: V[] = [[26, 32, 52], [78, 90, 118], [156, 163, 182], [226, 219, 211]]
function shade(v: number) {
  const t = clamp(v) * (RAMP.length - 1)
  const i = Math.min(RAMP.length - 2, Math.floor(t))
  const c = RAMP[i].map((a, k) => Math.round(lerp(a, RAMP[i + 1][k], t - i)))
  return `rgb(${c.join()})`
}
const path = (g: G, pts: [number, number][]) => {
  g.beginPath()
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
  g.closePath()
}

function render(id: BuildingId) {
  const { turn, parts } = models[id]
  const canvas = document.createElement('canvas')
  canvas.width = SPRITE.width * DENSITY
  canvas.height = SPRITE.height * DENSITY
  const g = canvas.getContext('2d')!
  const r = rng(id.length * 31)
  const c = Math.cos(turn), s = Math.sin(turn)
  const spin = ([x, y, z]: V): V => [x * c - y * s, x * s + y * c, z]
  // Vista desde arriba en ángulo: el alto y el fondo se acortan parecido.
  const flat = ([x, y, z]: V): [number, number] => [SPRITE.cx + x + z * 0.06, SPRITE.cy + y * 0.68 - z * 0.8]

  // Sombra: la luz viene de adelante a la derecha.
  const dark = document.createElement('canvas')
  dark.width = canvas.width
  dark.height = canvas.height
  const d = dark.getContext('2d')!
  d.scale(DENSITY, DENSITY)
  d.fillStyle = '#1b2238'
  const list = parts()
  for (const p of list) for (const f of p.faces) {
    path(d, f.pts.map(spin).map(([x, y, z]) => flat([x - z * 0.5, y - z * 0.2, 0])))
    d.fill()
  }
  g.globalAlpha = 0.72
  g.drawImage(dark, 0, 0)
  g.globalAlpha = 1
  g.scale(DENSITY, DENSITY)

  const depth = (p: Part) => spin(p.key)[1] + p.key[2] * 1.6
  for (const p of list.sort((a, b) => depth(a) - depth(b))) {
    const faces = p.faces.map((f) => {
      const w = f.pts.map(spin)
      return { f, w, q: w.map(flat), y: w.reduce((t, v) => t + v[1] * 0.68 + v[2] * 0.5, 0) / w.length }
    })
    for (const { f, w, q } of faces.sort((a, b) => a.y - b.y)) {
      let area = 0
      q.forEach(([x, y], i) => {
        const [nx, ny] = q[(i + 1) % q.length]
        area += x * ny - nx * y
      })
      const [a, b, e] = w
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [e[0] - a[0], e[1] - a[1], e[2] - a[2]]
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
      const len = Math.hypot(...n) || 1
      n = n.map((k) => k / len)
      // Cara de atrás: no se ve.
      if (n[1] * 0.76 + n[2] * 0.65 <= 0.001 || !area) continue
      const light = clamp(n[0] * 0.5 + n[1] * 0.38 + n[2] * 0.62, 0) * 0.78 + 0.2 + f.tone
      const [x0, y0] = q[0]
      const top = q[q.length - 1]
      const fill = g.createLinearGradient(x0, y0, top[0], top[1] - 0.1)
      fill.addColorStop(0, shade(light - 0.14))
      fill.addColorStop(1, shade(light + 0.05))
      g.fillStyle = fill
      path(g, q)
      g.fill()
      // Cada cara se pinta a lo largo: las paredes hacia arriba, los techos siguiendo el alero.
      const size = Math.sqrt(Math.abs(area) / 2)
      if (size > 5) {
        const wall = Math.abs(n[2]) < 0.3
        const [ax, ay] = wall ? [top[0] - x0, top[1] - y0] : [q[1][0] - x0, q[1][1] - y0]
        const way = Math.atan2(ay, ax)
        const xs = q.map((p) => p[0]), ys = q.map((p) => p[1])
        const left = Math.min(...xs), high = Math.min(...ys)
        const wide = Math.max(...xs) - left, deep = Math.max(...ys) - high
        g.save()
        path(g, q)
        g.clip()
        for (let i = 0; i < Math.min(60, size * 1.6); i++) stroke(g, r, left + r() * wide, high + r() * deep, 5 + r() * 9, 1.2 + r() * 1.6, () => way + 0.06, [shade(light + 0.12), shade(light - 0.12), shade(light + 0.02)], 0.5)
        g.restore()
        path(g, q)
      }
      g.strokeStyle = light > 0.5 ? 'rgba(38,46,72,.5)' : 'rgba(200,208,226,.22)'
      g.lineWidth = 0.6
      g.stroke()

      if (q.length !== 4) continue
      const at = (s: number, t: number): [number, number] => [
        lerp(lerp(q[0][0], q[1][0], s), lerp(q[3][0], q[2][0], s), t),
        lerp(lerp(q[0][1], q[1][1], s), lerp(q[3][1], q[2][1], s), t),
      ]
      if (f.clock) {
        const [px, py] = at(0.5, 0.5)
        g.fillStyle = shade(light + 0.3)
        g.beginPath()
        g.ellipse(px, py, 7.5, 8, 0, 0, 7)
        g.fill()
        g.strokeStyle = '#1c2338'
        g.lineWidth = 1.2
        g.stroke()
        path(g, [[px, py - 6], [px, py], [px + 4, py + 2], [px, py]])
        g.stroke()
      } else if (f.windows) {
        const [cols, rows] = f.windows
        for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
          const sx = (i + 0.5) / cols, tz = (j + 0.5) / rows
          const hw = 0.2 / cols, hh = 0.29 / rows
          path(g, [at(sx - hw, tz - hh), at(sx + hw, tz - hh), at(sx + hw, tz + hh * 0.7), at(sx, tz + hh * 1.15), at(sx - hw, tz + hh * 0.7)])
          g.fillStyle = shade(light - 0.42)
          g.fill()
          path(g, [at(sx - hw * 1.3, tz - hh), at(sx + hw * 1.3, tz - hh), at(sx + hw * 1.3, tz - hh * 1.2), at(sx - hw * 1.3, tz - hh * 1.2)])
          g.fillStyle = shade(light + 0.18)
          g.fill()
        }
      }
    }
  }
  // Grano de grabado, solo sobre lo ya dibujado.
  g.globalCompositeOperation = 'source-atop'
  for (let i = 0; i < 5200; i++) {
    const dim = r() < 0.6
    g.globalAlpha = 0.05 + r() * 0.2
    g.fillStyle = dim ? '#161c30' : '#fff7ea'
    g.fillRect(r() * SPRITE.width, r() * SPRITE.height, 0.5 + r() * 1.8, 0.5 + r() * 0.8)
  }
  return canvas
}

const cache = new Map<BuildingId, HTMLCanvasElement>()
export function building(id: BuildingId) {
  let c = cache.get(id)
  if (!c) cache.set(id, (c = render(id)))
  return c
}
export const buildingIds = Object.keys(models) as BuildingId[]
