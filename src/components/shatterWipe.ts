/** Entrada a Proyectos: la pantalla se raja en facetas y la luz de las grietas baja hasta donde nace el árbol. */
import { clamp, lerp, pick, rng, type G } from '../scene/brush'
import { TALL } from './useTall'
import { animate, nextFrame, wait, type Point } from './wipeKit'

const DARK = '#07070f'
type Crack = { a: Point; b: Point; near: number; far: number }
type Facet = { pts: Point[]; at: number; tint: string }

const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
const mid = (pts: Point[]): Point => ({
  x: pts.reduce((s, p) => s + p.x, 0) / pts.length,
  y: pts.reduce((s, p) => s + p.y, 0) / pts.length,
})

/** Dónde queda el pie del árbol en ProjectsPage. En vertical está más abajo de lo que se ve. */
function treeFoot(W: number, H: number): Point {
  const u = Math.min(H / 100, (W * 0.58) / 100)
  return { x: W / 2, y: matchMedia(TALL).matches ? H : H / 2 + u * 37 }
}

export async function shatterWipe(g: G, W: number, H: number, from: Point, swap: () => void) {
  const r = rng(29)
  const size = Math.max(62, Math.min(W, H) / 5.5)
  const foot = treeFoot(W, H)
  const reach = Math.hypot(Math.max(from.x, W - from.x), Math.max(from.y, H - from.y))
  const u = Math.min(W, H) / 100

  /* ---------- Facetas ---------- */
  const cols = Math.ceil(W / size) + 2
  const rows = Math.ceil(H / size) + 2
  const grid = Array.from({ length: rows + 1 }, (_, j) => Array.from({ length: cols + 1 }, (_, i): Point => ({
    x: (i - 1 + (j % 2) * 0.4 + (r() - 0.5) * 0.75) * size,
    y: (j - 1 + (r() - 0.5) * 0.75) * size,
  })))
  const facets: Facet[] = []
  const cracks: Crack[] = []
  const crack = (p: Point, q: Point) => {
    // La luz corre siempre alejándose del clic.
    const [a, b] = dist(p, from) < dist(q, from) ? [p, q] : [q, p]
    cracks.push({ a, b, near: (dist(a, from) / reach) * 0.56, far: (dist(b, from) / reach) * 0.56 + 0.05 })
  }
  const facet = (...pts: Point[]) => facets.push({
    pts,
    at: (dist(mid(pts), from) / reach) * 0.56 + 0.1 + r() * 0.09,
    tint: pick(r, ['#27348f', '#1c2668', '#27348f', '#3f50c0', '#e9e4d6', '#b9b4a6', '#d2a650']),
  })
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= cols; i++) {
      const p = grid[j][i]
      const right = grid[j][i + 1], down = grid[j + 1]?.[i], cross = grid[j + 1]?.[i + 1]
      if (right) crack(p, right)
      if (down) crack(p, down)
      if (!cross) continue
      if (r() < 0.5) {
        crack(p, cross)
        facet(p, right, cross)
        facet(p, cross, down)
      } else facet(p, right, cross, down)
    }
  }

  const beam = (points: Point[], alpha: number, width = 1) => {
    if (alpha <= 0) return
    g.beginPath()
    points.forEach((p) => g.lineTo(p.x, p.y))
    g.strokeStyle = '#4a62ff'
    g.globalAlpha = alpha * 0.32
    g.lineWidth = u * 1.1 * width
    g.stroke()
    g.strokeStyle = '#e4ebff'
    g.globalAlpha = alpha
    g.lineWidth = Math.max(1.2, u * 0.2 * width)
    g.stroke()
    g.globalAlpha = 1
  }
  g.lineCap = g.lineJoin = 'round'

  /* ---------- 1. Se raja desde el clic y los pedazos se apagan ---------- */
  await animate(900, (t) => {
    g.clearRect(0, 0, W, H)
    for (const f of facets) {
      const k = clamp((t - f.at) / 0.24)
      if (k === 0) continue
      g.beginPath()
      f.pts.forEach((p) => g.lineTo(p.x, p.y))
      g.closePath()
      g.globalAlpha = clamp(k * 3)
      g.fillStyle = f.tint
      g.fill()
      g.globalAlpha = clamp((k - 0.3) / 0.7)
      g.fillStyle = DARK
      g.fill()
      g.globalAlpha = 1
    }
    for (const c of cracks) {
      const k = clamp((t - c.near) / (c.far - c.near))
      if (k === 0) continue
      beam([c.a, { x: lerp(c.a.x, c.b.x, k), y: lerp(c.a.y, c.b.y, k) }], 1 - clamp((t - c.far) / 0.5) * 0.45)
    }
  })

  /* ---------- 2. La luz baja por donde van a ir las ramas ---------- */
  const seed = (s: number) => {
    const R = u * 15 * s
    const glow = g.createRadialGradient(foot.x, foot.y, 0, foot.x, foot.y, R)
    glow.addColorStop(0, '#ffffff')
    glow.addColorStop(0.14, 'rgba(214,224,255,.95)')
    glow.addColorStop(0.4, 'rgba(84,108,255,.38)')
    glow.addColorStop(1, 'rgba(60,80,240,0)')
    g.fillStyle = glow
    g.fillRect(foot.x - R, foot.y - R, R * 2, R * 2)
  }
  const visible = cracks.filter(({ a, b }) => Math.max(a.x, b.x) > 0 && Math.min(a.x, b.x) < W && Math.max(a.y, b.y) > 0 && Math.min(a.y, b.y) < H)
  const falls = visible.map((c) => {
    const start = mid([c.a, c.b])
    return { c, start, bend: { x: lerp(foot.x, start.x, 0.12), y: lerp(start.y, foot.y, 0.12) }, at: (dist(start, foot) / Math.hypot(W, H)) * 0.4 + r() * 0.12 }
  })
  const along = (f: (typeof falls)[number], t: number): Point => {
    const m = 1 - t
    return {
      x: m * m * f.start.x + 2 * m * t * f.bend.x + t * t * foot.x,
      y: m * m * f.start.y + 2 * m * t * f.bend.y + t * t * foot.y,
    }
  }
  await animate(780, (t) => {
    g.fillStyle = DARK
    g.fillRect(0, 0, W, H)
    for (const f of falls) {
      const k = clamp((t - f.at) / 0.48)
      beam([f.c.a, f.c.b], 0.55 * (1 - clamp(k * 5)))
      if (k === 0 || k === 1) continue
      const head = k ** 1.7
      const tail = Math.max(0, head - 0.2)
      beam([0, 0.25, 0.5, 0.75, 1].map((q) => along(f, lerp(tail, head, q))), clamp(k * 6) * 0.9, 1 + head)
    }
    seed(clamp((t - 0.25) / 0.75) ** 2)
  })

  // Queda solo la semilla: montar la vista nueva puede tardar sin que se note.
  swap()
  await wait(60)
  await nextFrame()

  /* ---------- 3. La semilla se abre sobre el piso y deja ver la escena ---------- */
  await animate(720, (t) => {
    g.globalCompositeOperation = 'source-over'
    g.clearRect(0, 0, W, H)
    g.fillStyle = DARK
    g.fillRect(0, 0, W, H)
    // Primero se estira como una línea de horizonte, después crece hacia arriba.
    const wide = 1 - (1 - t) ** 3
    const R = Math.hypot(W, H) * 1.15
    const sx = Math.max(0.001, wide), sy = Math.max(0.001, t ** 2.2)
    g.save()
    g.globalCompositeOperation = 'destination-out'
    g.translate(foot.x, foot.y)
    g.scale(sx, sy)
    const hole = g.createRadialGradient(0, 0, 0, 0, 0, R)
    hole.addColorStop(0, '#000')
    hole.addColorStop(0.72, '#000')
    hole.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = hole
    g.fillRect(-R, -R, R * 2, R * 2)
    g.restore()
    const fade = 1 - t
    beam([{ x: foot.x - W * 0.6 * wide, y: foot.y }, { x: foot.x + W * 0.6 * wide, y: foot.y }], fade ** 1.5, 1 + t * 2)
    g.globalAlpha = fade
    seed(1 + t * 0.8)
    g.globalAlpha = 1
  })
  g.clearRect(0, 0, W, H)
}
