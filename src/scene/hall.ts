/** Fondo de Premios: el eclipse de la portada, apagado, y Buenos Aires en línea fina como en un plano. */
import { clamp, noise, rng, type G } from './brush'
import { current, stroke } from './oil'
import { glyphs } from './cityMap'
import { HOLE, paintHole, paintVortex } from './title'

export function paintAwards(g: G, W: number, H: number) {
  const f = g.createRadialGradient(W / 2, H * 0.3, 0, W / 2, H * 0.3, Math.max(W * 0.62, H * 0.7))
  f.addColorStop(0, '#202b86')
  f.addColorStop(0.45, '#141a5c')
  f.addColorStop(1, '#07081a')
  g.fillStyle = f
  g.fillRect(0, 0, W, H)
  const layer = document.createElement('canvas')
  layer.width = W
  layer.height = H
  paintVortex(layer.getContext('2d')!, W, H)
  g.globalAlpha = 0.62
  g.drawImage(layer, 0, 0)
  const S = Math.round(H * HOLE.r * 2)
  layer.width = layer.height = S
  paintHole(layer.getContext('2d')!, S)
  g.globalAlpha = 1
  g.drawImage(layer, W / 2 - S / 2, H * HOLE.y - S / 2)
  // De la mitad para abajo se hace de noche.
  const night = g.createLinearGradient(0, H * 0.3, 0, H * 0.82)
  night.addColorStop(0, 'rgba(7,8,20,0)')
  night.addColorStop(0.75, 'rgba(7,8,20,.82)')
  night.addColorStop(1, '#07080f')
  g.fillStyle = night
  g.fillRect(0, H * 0.3, W, H)
  // Esa noche también es pintura: olas que se enroscan a los costados.
  const q = rng(27), m = Math.min(H, W * 1.5)
  const tide = current((x, y) => (noise(x / (m * 0.24), y / (m * 0.14)) - 0.5) * 0.9, [
    { x: W / 2 - m * 0.72, y: H * 0.7, r: m * 0.17 }, { x: W / 2 + m * 0.76, y: H * 0.62, r: m * 0.17 }, { x: W / 2 + m * 0.36, y: H * 0.95, r: m * 0.13 },
  ])
  for (let i = 0; i < 1100; i++) {
    const t = q()
    const y = H * (0.42 + t * 0.58), x = q() * W
    const k = noise(x / (m * 0.13), y / (m * 0.08))
    stroke(g, q, x, y, m * (0.03 + q() * 0.06), m * (0.004 + q() * 0.008), tide, k > 0.56 ? ['#222e7c', '#1a2362', '#2b3a96'] : ['#0e1233', '#141a48', '#0a0c22'], 0.4 * clamp(t * 4))
  }

  // La ciudad: x en altos de pantalla desde el centro, y hacia arriba desde el piso.
  // En vertical va al pie, debajo de los textos.
  const base = H * (W < H ? 0.935 : 0.785)
  const k = Math.min(H, W * 1.5)
  const X = (x: number) => W / 2 + x * k, Y = (y: number) => base - y * k
  const ink = (pts: number[][], a = 0.75, w = 1.1) => {
    g.globalAlpha = a
    g.lineWidth = w
    g.beginPath()
    pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))))
    g.stroke()
  }
  const arc = (x: number, y: number, r: number, a = 0.6, from = Math.PI, to = 0) => {
    g.globalAlpha = a
    g.lineWidth = 1
    g.beginPath()
    g.arc(X(x), Y(y), r * k, from, to)
    g.stroke()
  }
  g.strokeStyle = g.fillStyle = '#c9d2f6'
  ink([[-0.355, 0], [0.265, 0]], 0.9, 1.4)
  ink([[-0.355, -0.008], [0.265, -0.008]], 0.35)
  // Obelisco.
  ink([[-0.016, 0], [-0.011, 0.172], [0, 0.19], [0.011, 0.172], [0.016, 0]], 0.95, 1.4)
  ink([[-0.011, 0.172], [0.011, 0.172]])
  ink([[0, 0], [0, 0.19]], 0.3)
  // Congreso: cúpula con su aguja y las columnas.
  ink([[-0.3, 0], [-0.3, 0.034], [-0.145, 0.034], [-0.145, 0]])
  ink([[-0.25, 0.034], [-0.25, 0.05], [-0.195, 0.05], [-0.195, 0.034]])
  for (let i = 0; i <= 12; i++) ink([[-0.292 + i * 0.0116, 0], [-0.292 + i * 0.0116, 0.028]], 0.4, 0.8)
  arc(-0.2225, 0.05, 0.0235, 0.85)
  arc(-0.2225, 0.05, 0.014, 0.35)
  ink([[-0.2265, 0.073], [-0.2265, 0.084], [-0.2225, 0.106], [-0.2185, 0.084], [-0.2185, 0.073]])
  // Palacio Barolo, con el faro.
  ink([[-0.108, 0], [-0.108, 0.082], [-0.095, 0.082], [-0.095, 0.11], [-0.086, 0.118], [-0.086, 0.132], [-0.078, 0.142], [-0.07, 0.132], [-0.07, 0.118], [-0.061, 0.11], [-0.061, 0.082], [-0.048, 0.082], [-0.048, 0]])
  for (let i = 1; i < 7; i++) ink([[-0.108, i * 0.0118], [-0.048, i * 0.0118]], 0.28, 0.8)
  // Puente de la Mujer.
  ink([[0.08, 0.012], [0.262, 0.012]], 0.8)
  ink([[0.168, 0.012], [0.108, 0.118], [0.18, 0.012]], 0.95, 1.4)
  for (let i = 0; i < 13; i++) {
    const q = i / 12
    ink([[0.108 + (1 - q) * 0.046, 0.118 - (1 - q) * 0.07], [0.186 + q * 0.07, 0.012]], 0.38, 0.7)
  }
  // Planetario.
  arc(0.045, 0.026, 0.021, 0.7, Math.PI * 0.94, Math.PI * 0.06)
  ink([[0.018, 0.022], [0.072, 0.022]], 0.7)
  ink([[0.034, 0.022], [0.03, 0], [0.045, 0.02], [0.06, 0], [0.056, 0.022]], 0.6)
  // Trazos de compás y cotas, como en un plano.
  for (const [x, r] of [[-0.2225, 0.16], [0, 0.19], [0.108, 0.118], [0.19, 0.075]]) arc(x, 0, r, 0.22, Math.PI, 0)
  g.setLineDash([3, 5])
  for (const [x, y] of [[-0.2225, 0.15], [0, 0.23], [0.108, 0.16]]) ink([[x, 0], [x, y]], 0.4, 1)
  g.setLineDash([])
  const r = rng(12)
  for (let x = -0.35; x < 0.262; x += 0.01) ink([[x, -0.008], [x, -0.008 - (r() < 0.2 ? 0.009 : 0.004)]], 0.35, 0.8)
  glyphs(g, r, X(-0.12), Y(-0.045), clamp(k * 0.02, 9, 26), 9)
  g.globalAlpha = 1
}
