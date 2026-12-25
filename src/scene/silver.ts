/** Fondo de Trayectoria: un collage en plata que empieza en papel blanco y termina de noche. */
import { building, SPRITE, type BuildingId } from './buildings'
import { glyphs } from './cityMap'
import { clamp, dab, lerp, noise, pick, rng, type G, type Rng } from './brush'
import { current, halo, stroke } from './oil'

const sheet = (w: number, h: number) => {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.ceil(w))
  c.height = Math.max(1, Math.ceil(h))
  return [c, c.getContext('2d')!] as const
}

/** Torre en elevación, con aguja, ventanas ojivales y estrella. */
export function spire(g: G, x: number, base: number, w: number, h: number, tip: number, ink: string) {
  const y = base - h
  g.fillRect(x - w / 2, y, w, h)
  g.strokeRect(x - w / 2, y, w, h)
  g.fillRect(x - w * 0.6, y - w * 0.12, w * 1.2, w * 0.14)
  g.strokeRect(x - w * 0.6, y - w * 0.12, w * 1.2, w * 0.14)
  g.beginPath()
  g.moveTo(x - w * 0.56, y - w * 0.12)
  g.lineTo(x, y - tip)
  g.lineTo(x + w * 0.56, y - w * 0.12)
  g.closePath()
  g.fill()
  g.stroke()
  g.beginPath()
  g.moveTo(x, y - tip)
  g.lineTo(x + w * 0.12, y - w * 0.12)
  g.moveTo(x, y - tip - w * 0.45)
  g.lineTo(x, y - tip)
  g.moveTo(x - w * 0.16, y - tip - w * 0.2)
  g.lineTo(x + w * 0.16, y - tip - w * 0.2)
  g.stroke()
  const fill = g.fillStyle
  g.fillStyle = ink
  const cols = w > h * 0.4 ? 3 : w > h * 0.2 ? 2 : 1
  const rows = Math.max(1, Math.floor(h / (w * 0.95)))
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const cx = x + ((i + 0.5) / cols - 0.5) * w * 0.86
    const cy = y + ((j + 0.55) / rows) * h
    const ww = (w / cols) * 0.17
    g.beginPath()
    g.moveTo(cx - ww, cy + ww * 2)
    g.lineTo(cx - ww, cy - ww)
    g.quadraticCurveTo(cx - ww, cy - ww * 2.1, cx, cy - ww * 2.9)
    g.quadraticCurveTo(cx + ww, cy - ww * 2.1, cx + ww, cy - ww)
    g.lineTo(cx + ww, cy + ww * 2)
    g.fill()
  }
  g.fillStyle = fill
}

/** El castillo blanco, con la ciudad azulada atrás. `s` es el ancho total; la base queda en (x, y). */
export function castle(target: G, x: number, y: number, s: number) {
  const H = s * 0.95
  const [c, g] = sheet(s * 1.2, H)
  const r = rng(12)
  const floor = H * 0.8
  g.translate(s * 0.6, 0)
  g.lineWidth = Math.max(0.6, s * 0.0014)
  // Fondo: siluetas azules que se pierden.
  for (const [n, color, tall, a] of [[17, '#a9bccb', 0.3, 0.55], [13, '#7f97ac', 0.24, 0.6]] as const) {
    g.fillStyle = g.strokeStyle = color
    g.globalAlpha = a
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n - 0.5
      const h = s * tall * (0.45 + r() * 0.75) * (1 - Math.abs(t) * 0.9)
      spire(g, t * s * 1.05, floor - s * 0.04, s * (0.016 + r() * 0.02), h, s * (0.05 + r() * 0.07), color)
    }
  }
  g.globalAlpha = 1
  const wall = g.createLinearGradient(0, floor - s * 0.4, 0, floor + s * 0.1)
  wall.addColorStop(0, '#ffffff')
  wall.addColorStop(1, '#dfe4e9')
  g.fillStyle = wall
  g.strokeStyle = '#8b97a6'
  const ink = '#a9b4c0'
  for (const side of [-1, 1]) {
    g.fillRect(side > 0 ? s * 0.1 : -s * 0.5, floor - s * 0.085, s * 0.4, s * 0.12)
    g.strokeRect(side > 0 ? s * 0.1 : -s * 0.5, floor - s * 0.085, s * 0.4, s * 0.12)
    for (let i = 0; i < 18; i++) g.strokeRect(side * (s * 0.115 + i * s * 0.0215) - s * 0.005, floor - s * 0.1, s * 0.01, s * 0.015)
    spire(g, side * s * 0.47, floor + s * 0.03, s * 0.036, s * 0.17, s * 0.09, ink)
    spire(g, side * s * 0.36, floor + s * 0.03, s * 0.028, s * 0.14, s * 0.1, ink)
    spire(g, side * s * 0.245, floor + s * 0.03, s * 0.05, s * 0.18, s * 0.1, ink)
    spire(g, side * s * 0.15, floor + s * 0.03, s * 0.04, s * 0.25, s * 0.13, ink)
  }
  g.beginPath()
  g.moveTo(-s * 0.13, floor + s * 0.05)
  g.lineTo(-s * 0.13, floor - s * 0.13)
  g.lineTo(0, floor - s * 0.25)
  g.lineTo(s * 0.13, floor - s * 0.13)
  g.lineTo(s * 0.13, floor + s * 0.05)
  g.closePath()
  g.fill()
  g.stroke()
  spire(g, 0, floor - s * 0.16, s * 0.085, s * 0.24, s * 0.17, ink)
  spire(g, -s * 0.075, floor + s * 0.03, s * 0.026, s * 0.24, s * 0.09, ink)
  spire(g, s * 0.075, floor + s * 0.03, s * 0.026, s * 0.24, s * 0.09, ink)
  // Rosetón y portal.
  g.fillStyle = '#c4cdd6'
  for (const [cy, rad] of [[floor - s * 0.105, s * 0.034], [floor + s * 0.02, s * 0.03]]) {
    g.beginPath()
    g.arc(0, cy, rad, 0, 7)
    g.fill()
    g.stroke()
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2
      g.beginPath()
      g.moveTo(0, cy)
      g.lineTo(Math.cos(a) * rad, cy + Math.sin(a) * rad)
      g.stroke()
    }
  }
  // Abajo se deshace en pinceladas.
  g.globalCompositeOperation = 'destination-out'
  for (let i = 0; i < 260; i++) {
    const t = r()
    dab(g, r, (r() - 0.5) * s * 1.2, floor + s * (0.12 - t * t * 0.16), s * (0.03 + r() * 0.07), s * (0.01 + r() * 0.02), (r() - 0.5) * 0.3, '#000', 1)
  }
  target.drawImage(c, x - s * 0.6, y - floor)
}

export function burst(g: G, x: number, y: number, r: number, n: number, inner: number, color: string, alpha: number) {
  g.globalAlpha = alpha
  g.fillStyle = color
  g.beginPath()
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2
    const d = i % 2 ? r * inner : r * (i % 4 ? 0.82 : 1)
    g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d)
  }
  g.fill()
  g.globalAlpha = 1
}
export function daisy(g: G, x: number, y: number, r: number, n: number, color: string, alpha: number) {
  g.globalAlpha = alpha
  g.fillStyle = color
  for (let i = 0; i < n; i++) {
    g.save()
    g.translate(x, y)
    g.rotate((i / n) * Math.PI * 2)
    g.beginPath()
    g.moveTo(r * 0.2, 0)
    g.quadraticCurveTo(r * 0.62, -r * 0.24, r, 0)
    g.quadraticCurveTo(r * 0.62, r * 0.24, r * 0.2, 0)
    g.fill()
    g.restore()
  }
  g.globalAlpha = 1
}

/** Recorte de foto: un edificio en grises sobre papel gastado. */
function clipping(g: G, r: Rng, x: number, y: number, w: number, h: number, id: BuildingId, dark: boolean) {
  g.save()
  g.beginPath()
  g.rect(x, y, w, h)
  g.fillStyle = dark ? '#2a3357' : '#eceef0'
  g.fill()
  g.clip()
  for (let i = 0; i < 150; i++) {
    const px = x + r() * w, py = y + r() * h
    dab(g, r, px, py, w * 0.12, h * 0.05, r() * 6, noise(px / w * 5, py / h * 5) > 0.5 ? (dark ? '#46538a' : '#9aa1ab') : (dark ? '#1c2342' : '#ffffff'), 0.5)
  }
  const s = (Math.max(h * 2.1, w * 1.5)) / SPRITE.height
  g.globalAlpha = 0.92
  g.drawImage(building(id), x + w / 2 - SPRITE.cx * s, y + h * 0.82 - SPRITE.cy * s, SPRITE.width * s, SPRITE.height * s)
  g.restore()
  g.strokeStyle = dark ? '#6d7bb5' : '#a5acb5'
  g.lineWidth = 1
  g.strokeRect(x, y, w, h)
}

/**
 * Pinta el fondo. `tall`: el camino baja en vez de ir a la derecha.
 * `u` es la unidad de medida de la página.
 */
export function paintPaper(g: G, W: number, H: number, u: number, tall: boolean) {
  const r = rng(33)
  const L = tall ? H : W
  /** De (avance, costado) en 0..1 a la pantalla. */
  const at = (t: number, s: number): [number, number] => (tall ? [s * W, t * H] : [t * W, s * H])

  g.fillStyle = '#e3e5e7'
  g.fillRect(0, 0, W, H)
  // Aguadas celestes y blancas.
  for (let i = 0; i < 620; i++) {
    const x = r() * W, y = r() * H
    const n = noise(x / (u * 26) + 3, y / (u * 20))
    dab(g, r, x, y, u * (8 + r() * 16), u * (3 + r() * 6), (r() - 0.5) * 0.5, n > 0.56 ? '#bccfda' : n > 0.4 ? '#eff1f2' : '#d3d7db', 0.2)
  }
  // Un cielo pálido que da vueltas alrededor de las torres.
  const pale = tall
    ? [{ x: W * 0.12, y: u * 30, r: u * 18 }, { x: W * 0.9, y: u * 62, r: u * 16 }, { x: W * 0.15, y: u * 150, r: u * 22 }, { x: W * 0.85, y: u * 235, r: u * 22 }]
    : [{ x: u * 40, y: H * 0.36, r: u * 15 }, { x: u * 100, y: H * 0.27, r: u * 17 }, { x: u * 52, y: H * 0.8, r: u * 15 }, { x: u * 112, y: H * 0.74, r: u * 19 }, { x: u * 150, y: H * 0.36, r: u * 18 }]
  const breeze = current((x, y) => (noise(x / (u * 34), y / (u * 24)) - 0.5) * 1.3, pale)
  const many = clamp((W * H * 0.7) / (u * u * 7), 800, 4200)
  for (let i = 0; i < many; i++) {
    const [x, y] = at(r() * 0.72, r())
    const n = noise(x / (u * 15) + 3, y / (u * 11))
    stroke(g, r, x, y, u * (3 + r() * 5), u * (0.5 + r() * 0.9), breeze, n > 0.6 ? ['#a5bfd2', '#bccfdd', '#8fa9c6'] : n > 0.38 ? ['#ffffff', '#f3f3ef', '#d5dfe6'] : ['#cdd4db', '#e9e6da', '#b9c4d2'], 0.4)
  }
  g.strokeStyle = '#c0c6cc'
  g.lineWidth = 1
  g.globalAlpha = 0.45
  for (let k = 0; k * u * 13 < Math.max(W, H); k++) {
    g.beginPath()
    g.moveTo(k * u * 13, 0)
    g.lineTo(k * u * 13, H)
    g.moveTo(0, k * u * 13)
    g.lineTo(W, k * u * 13)
    g.stroke()
  }
  g.globalAlpha = 1

  // Mitad clara.
  const s = tall ? u * 105 : u * 80
  const [cx, cy] = tall ? [W * 0.5, u * 78] : [u * 68, H * 0.52]
  castle(g, cx, cy, s)
  const corner = at(0, tall ? 0.02 : 0.1)
  burst(g, corner[0], tall ? u * 22 : corner[1], u * 15, 26, 0.5, '#6d747e', 0.55)
  if (!tall) {
    clipping(g, r, u * 19, H * 0.24, u * 12, u * 12, 'mansion', false)
    daisy(g, u * 31.5, H * 0.26, u * 4.4, 16, '#8c98bd', 0.85)
    clipping(g, r, u * 77, H * 0.635, u * 7, u * 12, 'reloj', true)
    daisy(g, u * 73, H * 0.8, u * 2.8, 8, '#2d3550', 0.95)
  }
  // Trébol en un disco.
  const [tx, ty] = tall ? [W * 0.86, u * 104] : [u * 15.5, H * 0.62]
  g.globalAlpha = 0.5
  g.fillStyle = '#99a3b0'
  g.beginPath()
  g.arc(tx, ty, u * 7, 0, 7)
  g.fill()
  daisy(g, tx, ty, u * 6.6, 4, '#e6e8ea', 0.95)

  // Ruinas al revés: columnas partidas debajo del castillo.
  g.strokeStyle = '#a3adb8'
  for (const [dx, dy, a, w, h] of [[27, 15, -0.24, 5, 10]]) {
    g.save()
    g.translate(cx + dx * u, cy + dy * u)
    g.rotate(a)
    g.globalAlpha = 0.75
    g.fillStyle = '#f2f3f4'
    g.fillRect((-w / 2) * u, (-h / 2) * u, w * u, h * u)
    g.strokeRect((-w / 2) * u, (-h / 2) * u, w * u, h * u)
    for (let i = 1; i < 6; i++) {
      g.beginPath()
      g.moveTo((-w / 2 + (w * i) / 6) * u, (-h / 2) * u)
      g.lineTo((-w / 2 + (w * i) / 6) * u, (h / 2) * u)
      g.stroke()
    }
    g.fillRect((-w / 2 - 0.8) * u, (-h / 2) * u, (w + 1.6) * u, 1.6 * u)
    g.strokeRect((-w / 2 - 0.8) * u, (-h / 2) * u, (w + 1.6) * u, 1.6 * u)
    g.restore()
  }

  // Cae la noche, a pinceladas.
  const start = tall ? 0.58 : 0.61
  const end = start + 0.2
  const dusk = tall ? g.createLinearGradient(0, L * start, 0, L * end) : g.createLinearGradient(L * start, 0, L * end, 0)
  dusk.addColorStop(0, 'rgba(18,24,46,0)')
  dusk.addColorStop(0.55, 'rgba(18,24,46,.72)')
  dusk.addColorStop(1, 'rgba(15,20,40,.98)')
  for (let i = 0; i < 560; i++) {
    const t = r()
    const [x, y] = at(lerp(start - 0.05, end, t), r())
    dab(g, r, x, y, u * (5 + r() * 11), u * (1.4 + r() * 4), tall ? (r() - 0.5) * 0.4 : Math.PI / 2 + (r() - 0.5) * 0.7, pick(r, ['#5b6684', '#39436a', '#1b2342']), 0.02 + t * t * 0.55)
  }
  g.fillStyle = dusk
  g.fillRect(0, 0, W, H)

  // Noche: nubes, estrellas y recortes azules.
  for (let i = 0; i < 260; i++) {
    const [x, y] = at(lerp(end - 0.03, 1, r()), r())
    const n = noise(x / (u * 22), y / (u * 13) + 8)
    dab(g, r, x, y, u * (8 + r() * 15), u * (2 + r() * 5), (r() - 0.5) * 0.4, n > 0.52 ? '#27326a' : '#0f1530', 0.22)
  }
  // La noche estrellada del final.
  const deep = [[0.85, 0.24], [0.94, 0.66], [0.99, 0.18]].map(([t, c]) => { const [x, y] = at(t, c); return { x, y, r: u * 20 } })
  const nightAir = current((x, y) => (noise(x / (u * 30), y / (u * 20)) - 0.5) * 1.5, deep)
  for (let i = 0; i < 1500; i++) {
    const t = r()
    const [x, y] = at(lerp(end - 0.1, 1, t), r())
    const n = noise(x / (u * 14), y / (u * 10) + 8)
    stroke(g, r, x, y, u * (4 + r() * 6), u * (0.6 + r() * 1.1), nightAir, n > 0.55 ? ['#33459c', '#2a3a86', '#4a60c4'] : ['#1a2454', '#141b40', '#232f6c'], 0.42 * clamp(t * 6))
  }
  for (const [t, c, s] of [[0.835, 0.12, 5], [0.9, 0.4, 4], [0.97, 0.52, 6], [0.93, 0.9, 4.5]]) halo(g, r, ...at(t, c), u * s, ['#f6e3a6', '#e9c06a', '#fff4d2'], ['#5468d8', '#7f92f0', '#c9a65a'], 0.7)
  for (let i = 0; i < 150; i++) {
    const [x, y] = at(lerp(end - 0.04, 1, r()), r())
    g.globalAlpha = 0.25 + r() * 0.65
    g.fillStyle = r() < 0.2 ? '#e9c06a' : '#cfd8ff'
    const q = u * (0.12 + r() * 0.2)
    g.fillRect(x, y, q, q)
  }
  g.globalAlpha = 1
  for (const [t, c, w, h, id] of [[0.79, 0.2, 9, 9, 'castillo'], [0.87, 0.78, 20, 8, 'catedral'], [0.955, 0.3, 7, 11, 'observatorio']] as const) {
    if (tall && t < 0.85) continue
    const [x, y] = at(t, c)
    clipping(g, r, x - (w * u) / 2, y - (h * u) / 2, w * u, h * u, id, true)
  }
  burst(g, ...at(start + 0.03, 0.1), u * 11, 28, 0.46, '#4c5674', 0.5)
  daisy(g, ...at(0.83, 0.42), u * 4, 8, '#3f4d8c', 0.7)

  // Bruma clara abajo (en horizontal), como arena iluminada.
  if (!tall) {
    const mist = g.createLinearGradient(0, H * 0.74, 0, H)
    mist.addColorStop(0, 'rgba(190,198,220,0)')
    mist.addColorStop(1, 'rgba(206,212,228,.8)')
    g.fillStyle = mist
    g.fillRect(0, H * 0.74, W, H * 0.26)
  }

  // Letras sueltas, píxeles y nombre recortado.
  for (let i = 0; i < 5; i++) {
    const t = r()
    const [x, y] = at(t, 0.12 + r() * 0.8)
    g.strokeStyle = t > start + 0.08 ? '#6b78ad' : '#7c8592'
    g.globalAlpha = 0.45
    for (let k = 0; k < 3; k++) glyphs(g, r, x, y + k * u * 1.5, u * 0.8, 9 + Math.floor(r() * 8))
  }
  for (let k = 0; k < 4; k++) {
    const t = r()
    const [x, y] = at(t, r())
    const night = t > start + 0.08
    for (let i = 0; i < 12; i++) {
      g.globalAlpha = 0.16 + r() * 0.3
      g.fillStyle = night ? pick(r, ['#33407c', '#1a2148', '#5565a8']) : pick(r, ['#8f969f', '#f7f8f8', '#6d7580'])
      g.fillRect(x + Math.floor(r() * 5) * u * 1.7, y + Math.floor(r() * 4) * u * 1.7, u * 1.7, u * 1.7)
    }
  }
  g.globalAlpha = 1

  // Grano.
  const grains = clamp((W * H) / 110, 0, 26000)
  for (let i = 0; i < grains; i++) {
    g.globalAlpha = 0.04 + r() * 0.12
    g.fillStyle = r() < 0.5 ? '#1b2238' : '#ffffff'
    g.fillRect(r() * W, r() * H, 1 + r() * 1.8, 1)
  }
  g.globalAlpha = 1
}

/** La flor gigante. `heart`: con el estallido dorado; en la página lo lleva el hito «Hoy». */
export function paintBloom(g: G, S: number, heart = true) {
  const r = rng(4)
  const R = S / 2
  const n = 14
  g.translate(R, R)
  for (let i = 0; i < n; i++) {
    const [c, p] = sheet(R, R * 0.4)
    const h = R * 0.4
    const inner = R * 0.22, outer = R * 0.985
    const shape = new Path2D()
    shape.moveTo(inner, h / 2)
    shape.bezierCurveTo(R * 0.46, h * 0.16, R * 0.72, h * 0.08, outer - R * 0.02, h * 0.3)
    shape.lineTo(outer, h * 0.62)
    shape.bezierCurveTo(R * 0.78, h * 0.95, R * 0.46, h * 0.84, inner, h / 2)
    shape.closePath()
    const f = p.createLinearGradient(inner, 0, outer, 0)
    const tone = 0.5 + 0.5 * Math.sin((i / n) * Math.PI * 2 - 2.2)
    // Azul en todos: más claros arriba, para que se recorten tanto del papel como de la noche.
    f.addColorStop(0, tone > 0.5 ? '#4f5fa8' : '#434f90')
    f.addColorStop(1, tone > 0.5 ? '#6174c6' : '#4757a2')
    p.fillStyle = f
    p.fill(shape)
    // Vetas, solo adentro del pétalo.
    p.globalCompositeOperation = 'source-atop'
    // Manchas grandes de acuarela, y arriba nervaduras finas que siguen la forma.
    for (let k = 0; k < 130; k++) {
      const x = lerp(inner, outer, r()), y = r() * h
      const n = noise(x / (R * 0.12) + i * 7, y / (R * 0.07))
      dab(p, r, x, y, R * (0.06 + r() * 0.1), R * (0.02 + r() * 0.04), (r() - 0.5) * 0.6, n > 0.52 ? '#93a0c8' : '#262c42', 0.09)
    }
    // Pintura cargada, a lo largo del pétalo.
    const grow = (x: number, y: number) => Math.cos(clamp((x - inner) / (outer - inner)) * Math.PI * 0.66) * (y / h - 0.5) * 0.9
    for (let k = 0; k < 230; k++) {
      const y = r() * h
      // La luz pega de un lado.
      const lit = y / h + (r() - 0.5) * 0.5 < 0.42
      stroke(p, r, lerp(inner, outer, r()) - R * 0.04, y, R * (0.05 + r() * 0.09), R * (0.007 + r() * 0.011), grow, lit ? ['#8fa2ea', '#6f86de', '#b9c6f4', '#5a70cc'] : ['#3a4896', '#2c3878', '#4c5cb4', '#5f6fc8'], 0.5)
    }
    p.lineWidth = Math.max(0.6, R * 0.0016)
    for (let k = 0; k < 34; k++) {
      const v = (k + r()) / 34 - 0.5
      const from = lerp(inner, outer, r() * 0.5), to = lerp(from, outer, 0.4 + r() * 0.6)
      const bow = (x: number) => h / 2 + v * h * 0.86 * Math.sin(clamp((x - inner) / (outer - inner)) * Math.PI * 0.66)
      p.globalAlpha = 0.1 + r() * 0.2
      p.strokeStyle = pick(r, ['#c3cce8', '#1f2540', '#8794c4'])
      p.beginPath()
      for (let q = 0; q <= 12; q++) p.lineTo(lerp(from, to, q / 12), bow(lerp(from, to, q / 12)))
      p.stroke()
    }
    // La base se oscurece y una orilla recibe luz.
    const shade = p.createLinearGradient(inner, 0, outer, 0)
    shade.addColorStop(0, 'rgba(18,22,44,.6)')
    shade.addColorStop(0.45, 'rgba(18,22,44,0)')
    p.globalAlpha = 1
    p.fillStyle = shade
    p.fillRect(0, 0, R, h)
    const edge = p.createLinearGradient(0, 0, 0, h)
    edge.addColorStop(0.08, 'rgba(190,202,236,.3)')
    edge.addColorStop(0.45, 'rgba(190,202,236,0)')
    p.fillStyle = edge
    p.fillRect(0, 0, R, h)
    p.strokeStyle = 'rgba(206,218,255,.55)'
    p.lineWidth = Math.max(1, R * 0.005)
    p.stroke(shape)
    p.globalAlpha = 1
    g.save()
    g.rotate((i / n) * Math.PI * 2 + 0.05)
    g.drawImage(c, 0, -h / 2)
    g.restore()
  }
  // El corazón, dorado: ahí llega el camino.
  const glow = g.createRadialGradient(0, 0, R * 0.12, 0, 0, R * 0.42)
  glow.addColorStop(0, 'rgba(255,238,196,.95)')
  glow.addColorStop(0.35, 'rgba(208,204,250,.5)')
  glow.addColorStop(1, 'rgba(150,166,240,0)')
  g.fillStyle = glow
  g.fillRect(-R / 2, -R / 2, R, R)
  burst(g, 0, 0, R * 0.25, 26, 0.6, '#2c3774', 1)
  if (!heart) return
  burst(g, 0, 0, R * 0.19, 26, 0.62, '#e2b95c', 1)
  burst(g, 0, 0, R * 0.14, 22, 0.6, '#fff1c4', 0.95)
}
