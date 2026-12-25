/** Ilustraciones de las tarjetas del menú: una miniatura de cada página. */
import { paintCutout } from './cutout'
import type { SectionId } from '../data/portfolio'
import { clamp, dab, lerp, pick, rng, strokeSpiral, type G, type Pt } from './brush'
import { building, SPRITE, type BuildingId } from './buildings'
import { burst, daisy, paintBloom, spire } from './silver'
import { paintHall, paintTree } from './vault'

type Box = { W: number; H: number; cx: number; S: number }

/** Perfil: la maqueta de la ciudad, de noche, con la luna detrás. */
function city(g: G, { W, H, cx, S }: Box) {
  const r = rng(5)
  const sky = g.createLinearGradient(0, 0, 0, H)
  sky.addColorStop(0, '#0d1f6b')
  sky.addColorStop(0.7, '#3f74d8')
  sky.addColorStop(1, '#a9c6f5')
  g.fillStyle = sky
  g.fillRect(0, 0, W, H)
  for (let i = 0; i < 260; i++) dab(g, r, r() * W, r() * H, S * (0.1 + r() * 0.25), S * (0.01 + r() * 0.04), (r() - 0.5) * 0.7, pick(r, ['#16309a', '#5a8df0', '#0a1552', '#89b0ff']), 0.2)
  g.fillStyle = '#e8efff'
  g.globalAlpha = 0.92
  g.beginPath()
  g.arc(cx + S * 0.06, S * 0.33, S * 0.27, 0, 7)
  g.fill()
  g.globalAlpha = 0.5
  g.strokeStyle = '#dbe6ff'
  g.lineWidth = 1
  for (const d of [0.32, 0.345, 0.47]) {
    g.beginPath()
    g.arc(cx + S * 0.06, S * 0.33, S * d, 0, 7)
    g.stroke()
  }
  g.globalAlpha = 0.75
  g.fillStyle = '#234399'
  g.strokeStyle = '#7fa4f2'
  for (let x = 0; x < W; x += S * (0.05 + r() * 0.06)) spire(g, x, H * 0.72, S * (0.03 + r() * 0.05), S * (0.08 + r() * 0.2), S * (0.05 + r() * 0.12), '#0f1f66')
  g.globalAlpha = 1
  const place = (id: BuildingId, x: number, y: number, size: number) => {
    const s = (S * size) / SPRITE.height
    g.drawImage(building(id), cx + S * x - SPRITE.cx * s, H * y - SPRITE.cy * s, SPRITE.width * s, SPRITE.height * s)
  }
  place('castillo', 0.08, 0.6, 1.25)
  // Bruma que separa los planos.
  const mist = g.createLinearGradient(0, H * 0.38, 0, H * 0.72)
  mist.addColorStop(0, 'rgba(120,165,245,0)')
  mist.addColorStop(1, 'rgba(120,165,245,.7)')
  g.fillStyle = mist
  g.fillRect(0, H * 0.38, W, H)
  place('reloj', -0.31, 0.66, 1.05)
  place('casa', 0.36, 0.68, 0.8)
}

/** Habilidades: el reloj solar, con un medallón por hora. */
function sundial(g: G, { W, H, cx, S }: Box) {
  const r = rng(9)
  g.fillStyle = '#120d1c'
  g.fillRect(0, 0, W, H)
  const cy = H * 0.74, R = S * 0.62
  const glow = g.createRadialGradient(cx, cy, 0, cx, cy, S)
  glow.addColorStop(0, 'rgba(255,190,80,.95)')
  glow.addColorStop(0.4, 'rgba(196,104,30,.7)')
  glow.addColorStop(1, 'rgba(40,20,50,0)')
  g.fillStyle = glow
  g.fillRect(0, 0, W, H)
  for (let i = 0; i < 240; i++) {
    const a = -r() * Math.PI, d = S * r() * 1.1
    dab(g, r, cx + Math.cos(a) * d, cy + Math.sin(a) * d, S * (0.05 + r() * 0.16), S * (0.01 + r() * 0.03), a + 1.57, pick(r, ['#ffcf70', '#7a3a18', '#2b1630', '#e08a30', '#1c1030']), 0.24)
  }
  burst(g, cx, cy, S * 0.4, 22, 0.34, '#ffdf9a', 0.85)
  const arc = (d: number, w: number, color: string) => {
    g.strokeStyle = color
    g.lineWidth = w
    g.beginPath()
    g.arc(cx, cy, R * d, 0, 7)
    g.stroke()
  }
  arc(0.86, S * 0.15, 'rgba(24,16,34,.92)')
  arc(1, 1.5, '#ffd98c')
  arc(0.72, 1.5, '#ffd98c')
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2, d = i % 6 ? 1.05 : 1.1
    g.globalAlpha = i % 6 ? 0.5 : 1
    g.lineWidth = 1
    g.beginPath()
    g.moveTo(cx + Math.cos(a) * R * 1.02, cy + Math.sin(a) * R * 1.02)
    g.lineTo(cx + Math.cos(a) * R * d, cy + Math.sin(a) * R * d)
    g.stroke()
  }
  g.globalAlpha = 1
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI * lerp(0.1, 0.9, i / 4)
    const x = cx + Math.cos(a) * R * 0.86, y = cy + Math.sin(a) * R * 0.86
    g.fillStyle = i === 3 ? '#ffc558' : '#2c1d3c'
    g.strokeStyle = '#ffd98c'
    g.lineWidth = 1.5
    g.beginPath()
    g.arc(x, y, S * 0.062, 0, 7)
    g.fill()
    g.stroke()
    burst(g, x, y, S * 0.042, 4, 0.3, i === 3 ? '#3a1f0a' : '#ffd98c', 1)
  }
  // Aguja hacia el medallón encendido.
  g.save()
  g.translate(cx, cy)
  g.rotate(-Math.PI * 0.7)
  g.fillStyle = '#1a1026'
  g.beginPath()
  g.moveTo(0, -S * 0.035)
  g.lineTo(R * 0.68, 0)
  g.lineTo(0, S * 0.035)
  g.fill()
  g.restore()
  daisy(g, cx, cy, S * 0.12, 12, '#fff0c8', 1)
}

/** Proyectos: el árbol de luz en el salón a oscuras. */
function tree(g: G, { W, H, cx, S }: Box) {
  const u = S / 66
  const base = { x: cx, y: H * 0.8 }
  paintHall(g, W, H, cx, base.y - u * 3, u)
  const glow = g.createRadialGradient(cx, H * 0.45, 0, cx, H * 0.45, S * 0.6)
  glow.addColorStop(0, 'rgba(150,110,255,.6)')
  glow.addColorStop(1, 'rgba(90,60,220,0)')
  g.fillStyle = glow
  g.fillRect(0, 0, W, H)
  const tips: Pt[] = [[-27, 27], [25, 32], [-22, 45], [21, 50], [-11, 58], [9, 62]].map(([x, y]) => ({ x: cx + x * u, y: base.y - y * u * clamp((H * 0.74) / (u * 62)) }))
  const c = document.createElement('canvas')
  const t = g.getTransform()
  c.width = g.canvas.width
  c.height = g.canvas.height
  const layer = c.getContext('2d')!
  layer.setTransform(t)
  paintTree(layer, base, H * 0.07, tips, u * 1.15)
  g.globalAlpha = 1
  g.drawImage(c, 0, 0, W, H)
  // En la punta de cada rama, un panel.
  const r = rng(2)
  for (const p of tips) {
    const s = S * 0.075
    g.save()
    g.translate(p.x, p.y)
    g.rotate((r() - 0.5) * 0.4)
    g.fillStyle = '#e9e2ff'
    g.strokeStyle = '#e9c06a'
    g.lineWidth = 1.5
    g.shadowColor = '#b79cff'
    g.shadowBlur = S * 0.08
    g.fillRect(-s * 0.7, -s / 2, s * 1.4, s)
    g.shadowBlur = 0
    g.strokeRect(-s * 0.7, -s / 2, s * 1.4, s)
    g.restore()
  }
}

/** Trayectoria: papel plateado, la flor y el camino de hitos. */
function trail(g: G, { W, H, cx, S }: Box) {
  const r = rng(12)
  const paper = g.createLinearGradient(0, 0, W, H)
  paper.addColorStop(0, '#f3f5f8')
  paper.addColorStop(1, '#a9b6cb')
  g.fillStyle = paper
  g.fillRect(0, 0, W, H)
  for (let i = 0; i < 220; i++) dab(g, r, r() * W, r() * H, S * (0.08 + r() * 0.2), S * (0.01 + r() * 0.05), r() * 6, pick(r, ['#ffffff', '#c3ccd9', '#8e9db8', '#dfe8ee']), 0.28)
  for (let i = 0; i < 5; i++) strokeSpiral(g, r, r() * W, r() * H * 0.6, S * (0.05 + r() * 0.08), '#8796b5', 0.5, 1.2)
  const size = Math.round(S * 1.05)
  const c = document.createElement('canvas')
  c.width = c.height = size * 2
  paintBloom(c.getContext('2d')!, size * 2)
  g.drawImage(c, cx + S * 0.12 - size / 2, H * 0.4 - size / 2, size, size)
  // El camino, con un disco por hito.
  const path = Array.from({ length: 31 }, (_, i) => {
    const t = i / 30
    return { x: cx + S * lerp(-0.56, 0.52, t), y: H * (lerp(0.74, 0.14, t) + Math.sin(t * 8) * 0.07) }
  })
  for (const [color, w] of [['#2b3a63', S * 0.034], ['#e9ebe8', S * 0.012]] as const) {
    g.strokeStyle = color
    g.lineWidth = w
    g.beginPath()
    path.forEach((p) => g.lineTo(p.x, p.y))
    g.stroke()
  }
  // Los mismos discos de papel que en la página.
  for (const [i, kind] of [[3, 'small'], [10, 'big'], [17, 'prize'], [24, 'small'], [30, 'big']] as const) {
    const d = Math.round(S * (kind === 'small' ? 0.13 : 0.18))
    const disc = document.createElement('canvas')
    disc.width = disc.height = d * 3
    paintCutout(disc.getContext('2d')!, d * 3, kind, i)
    g.drawImage(disc, path[i].x - d / 2, path[i].y - d / 2, d, d)
  }
}

const art: Record<SectionId, (g: G, box: Box) => void> = { perfil: city, habilidades: sundial, proyectos: tree, trayectoria: trail }

/** En una tarjeta apaisada el dibujo va a la derecha, para dejarle lugar al nombre. */
export function paintTile(g: G, id: SectionId, W: number, H: number) {
  const wide = W / H > 1.6
  art[id](g, { W, H, cx: W * (wide ? 0.72 : 0.5), S: wide ? H * 1.25 : Math.min(W, H) })
  g.globalAlpha = 1
}
