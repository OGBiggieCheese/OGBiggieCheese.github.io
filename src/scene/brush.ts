/** Herramientas de pintura: azar con semilla, ruido y pinceladas. */

export type G = CanvasRenderingContext2D
/** Los fondos no se redibujan más de unas 70 veces por segundo, aunque el monitor llegue a 144. */
export const TICK = 13
/** Desenfoque en píxeles del lienzo. En Safari viejo no existe: ahí lo hace el CSS. */
export const canBlur = typeof CanvasRenderingContext2D !== 'undefined' && 'filter' in CanvasRenderingContext2D.prototype

/** El telón de entrada avisa cuando terminó de abrirse: pintar en medio de los brochazos los traba. */
let open = () => {}
const veilGone = new Promise<void>((done) => (open = done))
export const unveiled = () => open()

/** Corre `job` pasados `ms` desde que se abrió el telón. Devuelve cómo cancelarlo. */
export function afterVeil(job: () => void, ms: number) {
  let id = 0
  let off = false
  void veilGone.then(() => {
    if (!off) id = window.setTimeout(job, ms)
  })
  return () => {
    off = true
    clearTimeout(id)
  }
}

/** Trabajo del menú: enseguida si se entró directo ahí; si no, un rato después de que aparece la portada. */
export function whenCalm(job: () => void, ms: number) {
  if (location.hash.startsWith('#menu')) return void job()
  // La mitad de la espera: el telón ya se llevó buena parte.
  return afterVeil(job, ms / 2)
}

export type Pt = { x: number; y: number }
export type Rng = () => number

export function rng(seed: number): Rng {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const pick = <T,>(r: Rng, list: readonly T[]) => list[Math.floor(r() * list.length)]

function hash(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return s - Math.floor(s)
}

/** Ruido suave en 0..1. */
export function noise(x: number, y: number) {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const u = (x - xi) ** 2 * (3 - 2 * (x - xi))
  const v = (y - yi) ** 2 * (3 - 2 * (y - yi))
  return lerp(
    lerp(hash(xi, yi), hash(xi + 1, yi), u),
    lerp(hash(xi, yi + 1), hash(xi + 1, yi + 1), u),
    v,
  )
}

/** Pincelada corta: varias cerdas paralelas, desparejas, un poco curvas. */
export function dab(
  g: G, r: Rng, x: number, y: number, len: number, wid: number, ang: number, color: string, alpha: number,
) {
  const c = Math.cos(ang)
  const s = Math.sin(ang)
  const bristles = wid > 2.4 ? 4 : 2
  const bend = (r() - 0.5) * len * 0.18
  g.strokeStyle = color
  g.lineCap = 'round'
  for (let i = 0; i < bristles; i++) {
    const off = ((i + 0.5) / bristles - 0.5) * wid
    const a = -len * (0.35 + r() * 0.2)
    const b = len * (0.35 + r() * 0.2)
    g.globalAlpha = alpha * (0.55 + r() * 0.45)
    g.lineWidth = (wid / bristles) * (0.8 + r() * 0.7)
    g.beginPath()
    g.moveTo(x + c * a - s * off, y + s * a + c * off)
    g.quadraticCurveTo(x - s * (off + bend), y + c * (off + bend), x + c * b - s * off, y + s * b + c * off)
    g.stroke()
  }
  g.globalAlpha = 1
}

export function line(g: G, pts: Pt[]) {
  g.beginPath()
  pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)))
}

/** Cinta que se afina hacia la punta, con rayitas cruzadas como un tejido. */
export function ribbon(g: G, r: Rng, pts: Pt[], width: number, body: string, light: string, alpha: number) {
  const left: Pt[] = []
  const right: Pt[] = []
  pts.forEach((p, i) => {
    const q = pts[Math.min(i + 1, pts.length - 1)]
    const o = pts[Math.max(i - 1, 0)]
    const a = Math.atan2(q.y - o.y, q.x - o.x)
    const w = width * (1 - i / pts.length) ** 0.8 * (0.75 + 0.5 * noise(i * 0.35, width * 9)) * 0.5 + 0.35
    left.push({ x: p.x - Math.sin(a) * w, y: p.y + Math.cos(a) * w })
    right.push({ x: p.x + Math.sin(a) * w, y: p.y - Math.cos(a) * w })
  })
  g.globalAlpha = alpha
  g.fillStyle = body
  line(g, [...left, ...right.reverse()])
  g.fill()
  right.reverse()
  g.strokeStyle = light
  g.lineWidth = 0.8
  for (let i = 0; i < pts.length; i++) {
    if (r() < 0.25) continue
    g.globalAlpha = alpha * (0.25 + r() * 0.65)
    g.beginPath()
    g.moveTo(left[i].x, left[i].y)
    g.lineTo(right[Math.min(i + 1, pts.length - 1)].x, right[Math.min(i + 1, pts.length - 1)].y)
    g.stroke()
  }
  g.globalAlpha = alpha * 0.8
  line(g, right)
  g.stroke()
  g.globalAlpha = 1
}

export function spiral(x: number, y: number, radius: number, turns: number, start: number, dir = 1): Pt[] {
  const n = Math.ceil(turns * 26)
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n
    const a = start + dir * t * turns * Math.PI * 2
    const d = radius * (1 - t) ** 0.85
    return { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d }
  })
}

/** Espiral pintada a mano: toques sueltos sobre un recorrido torcido, ninguna igual a otra. */
export function strokeSpiral(g: G, r: Rng, x: number, y: number, radius: number, color: string, alpha: number, w = 1.2) {
  // Toma tres valores del azar de la escena, ni más ni menos: así lo que viene después no se mueve.
  const a = r(), b = r(), c = r()
  const own = rng(Math.floor(a * 1e9))
  const pts = spiral(0, 0, radius * (0.8 + own() * 0.4), 1.3 + a * 2.2, b * 6.28, c < 0.5 ? 1 : -1)
  const tilt = own() * 3.14, squash = 0.6 + own() * 0.4
  const cos = Math.cos(tilt), sin = Math.sin(tilt)
  const path = pts.map((p, i) => {
    const k = 1 + (noise(i * 0.22, a * 90) - 0.5) * 0.5
    const px = p.x * k, py = p.y * k * squash
    return { x: x + px * cos - py * sin, y: y + px * sin + py * cos }
  })
  const step = Math.max(2, w * 2.2)
  let carry = 0
  for (let i = 1; i < path.length; i++) {
    const dx = path[i].x - path[i - 1].x, dy = path[i].y - path[i - 1].y
    const len = Math.hypot(dx, dy)
    const t = i / path.length
    for (; carry < len; carry += step * (0.7 + own() * 0.6)) {
      // De a ratos el pincel se levanta.
      if (own() < 0.1) continue
      const k = carry / len
      dab(g, own, path[i - 1].x + dx * k, path[i - 1].y + dy * k, step * 2.6, w * (2.3 - t * 1.5) * (0.7 + own() * 0.7), Math.atan2(dy, dx), color, Math.min(1, alpha * 1.25))
    }
    carry -= len
  }
}
