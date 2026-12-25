/** Pinturas del menú: rosetón, nubes, piso y banda dorada. */
import { clamp, dab, lerp, line, noise, pick, rng, spiral, strokeSpiral, type G } from './brush'

/** Rosetón de líneas doradas, como el grabado de un billete. */
export function paintDisc(g: G, S: number) {
  const r = rng(8)
  const c = S / 2
  const R = S / 2 - 4
  const f = g.createRadialGradient(c, c, 0, c, c, R)
  f.addColorStop(0, '#4a3f78')
  f.addColorStop(0.55, '#2c2458')
  f.addColorStop(1, '#17143c')
  g.fillStyle = f
  g.beginPath()
  g.arc(c, c, R, 0, 7)
  g.fill()

  const ellipses = (n: number, a: number, b: number, off: number, color: string, alpha: number) => {
    g.strokeStyle = color
    g.globalAlpha = alpha
    g.lineWidth = 0.8
    for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2
      g.beginPath()
      g.ellipse(c + Math.cos(t) * off * R, c + Math.sin(t) * off * R, a * R, b * R, t, 0, 7)
      g.stroke()
    }
  }
  ellipses(84, 0.27, 0.12, 0.7, '#e2bd72', 0.42)
  ellipses(64, 0.2, 0.17, 0.5, '#a99ae6', 0.36)
  ellipses(36, 0.26, 0.07, 0.27, '#f2dca0', 0.5)
  g.strokeStyle = '#e8c981'
  for (const [d, w, a] of [[0.995, 2.2, 0.9], [0.96, 0.8, 0.8], [0.43, 1.4, 0.8], [0.4, 0.7, 0.7], [0.12, 1.6, 0.9]]) {
    g.globalAlpha = a
    g.lineWidth = w
    g.beginPath()
    g.arc(c, c, R * d, 0, 7)
    g.stroke()
  }
  g.globalAlpha = 0.85
  g.fillStyle = '#f4dda2'
  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * Math.PI * 2
    g.beginPath()
    g.arc(c + Math.cos(a) * R * 0.978, c + Math.sin(a) * R * 0.978, i % 8 ? 1 : 2.6, 0, 7)
    g.fill()
  }
  for (let i = 0; i < 340; i++) {
    const a = r() * 6.28
    const d = R * Math.sqrt(r()) * 0.97
    dab(g, r, c + Math.cos(a) * d, c + Math.sin(a) * d, 12 + r() * 24, 2 + r() * 4, a + 1.57, pick(r, ['#120f36', '#6a5aa8', '#241d52']), 0.12)
  }
}

function cloud(g: G, r: () => number, x: number, y: number, s: number, fill: string[], edge: string[]) {
  const puffs = Array.from({ length: 13 }, (_, i) => {
    const t = ((i * 5) % 13) / 12
    return { x: x + (t - 0.5) * s * 3.2, y: y - Math.sin(t * Math.PI) * s * (0.45 + r() * 0.5), q: s * (0.2 + Math.sin(t * Math.PI) * 0.3 + r() * 0.12) }
  })
  // Un solo degradado para toda la nube: los globos se funden en una silueta.
  const f = g.createLinearGradient(0, y - s * 1.4, 0, y + s * 0.6)
  f.addColorStop(0, pick(r, fill))
  f.addColorStop(1, fill[0])
  g.fillStyle = f
  g.beginPath()
  puffs.forEach((p) => {
    g.moveTo(p.x + p.q, p.y)
    g.arc(p.x, p.y, p.q, 0, 7)
  })
  g.fill()
  // Pinceladas de volumen, más claras hacia arriba.
  puffs.forEach((p) => {
    for (let i = 0; i < 26; i++) {
      const a = -Math.PI * (0.1 + r() * 0.8)
      const d = p.q * Math.sqrt(r()) * 0.96
      const px = p.x + Math.cos(a) * d
      const py = p.y + Math.sin(a) * d
      const light = clamp((y - py) / (s * 1.3))
      dab(g, r, px, py, p.q * (0.3 + r() * 0.5), 1.5 + r() * 6, a + 1.57 + (r() - 0.5) * 0.5, pick(r, r() < light ? edge : fill), 0.12 + r() * 0.4 * (0.3 + light))
    }
    if (r() < 0.2) strokeSpiral(g, r, p.x, p.y, p.q * 0.6, pick(r, edge), 0.6, 1.5)
  })
  g.globalAlpha = 1
}

/** Nubes azules y doradas del horizonte. El lienzo empieza en 0.5H del menú. */
export function paintClouds(g: G, W: number, CH: number, H: number) {
  const r = rng(41)
  for (const row of [
    { y: 0.24, s: 0.07, fill: ['#0d2366', '#1c47a8', '#163a92'], edge: ['#2f6fd6', '#5f9cf0', '#0a1745'] },
    { y: 0.31, s: 0.085, fill: ['#14226a', '#2b3f9c', '#54478c'], edge: ['#e9954a', '#f5b552', '#d98a6a', '#4f86ea', '#8a78c8'] },
    { y: 0.39, s: 0.075, fill: ['#3a3f98', '#6a5eae', '#a676a2'], edge: ['#f4b06a', '#ffd6a0', '#f6b9ae', '#b9a4e4', '#f0a084'] },
  ]) {
    for (let x = -0.05 * H; x < W + 0.1 * H; x += H * row.s * (1.3 + r())) {
      const d = Math.abs(x - W / 2) / (W / 2)
      if (r() < 0.12) continue
      cloud(g, r, x, H * (row.y + 0.05 - d * 0.085 + (r() - 0.5) * 0.03), H * row.s * (0.7 + r() * 0.6), row.fill, row.edge)
    }
  }
  g.globalCompositeOperation = 'destination-over'
  const f = g.createLinearGradient(0, H * 0.2, 0, H * 0.4)
  f.addColorStop(0, 'rgba(20,56,150,0)')
  f.addColorStop(0.55, '#4a4a9c')
  f.addColorStop(1, '#a56c8e')
  g.fillStyle = f
  g.fillRect(0, 0, W, CH)
  g.globalCompositeOperation = 'source-over'
}

/** Mar de nubes rosado y piso claro. El lienzo empieza en 0.78H del menú. */
export function paintFloor(g: G, W: number, FH: number, H: number) {
  const r = rng(63)
  const top = (x: number) => H * (0.075 - noise(x / (H * 0.16), 3) * 0.05 - noise(x / (H * 0.05), 8) * 0.014)
  for (const [off, color, alpha] of [[-0.018, '#8b84c8', 0.55], [-0.006, '#d8a5bc', 0.8], [0.008, '#f0c9cf', 1]] as const) {
    g.globalAlpha = alpha
    g.fillStyle = color
    g.beginPath()
    g.moveTo(0, FH)
    for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, top(x + off * 9000) + off * H)
    g.lineTo(W, FH)
    g.fill()
  }
  g.globalAlpha = 1
  const f = g.createLinearGradient(0, H * 0.07, 0, H * 0.22)
  f.addColorStop(0, 'rgba(238,214,226,0)')
  f.addColorStop(0.45, '#e6dcec')
  f.addColorStop(1, '#c3c6e4')
  g.fillStyle = f
  g.fillRect(0, H * 0.05, W, FH)
  for (let i = 0; i < 1500; i++) {
    const y = H * lerp(0.07, 0.24, r())
    dab(g, r, r() * W, y, 40 + r() * 150, 1.5 + r() * 6, (r() - 0.5) * 0.1, pick(r, ['#fff', '#f3dfe6', '#b9bde4', '#d9cbe6', '#fbeef0']), 0.1 + r() * 0.24)
  }
  // Vetas de tinta en el piso, como papel marmolado visto de costado: se enroscan alrededor de Megumin.
  const vein = (x: number, y: number, size: number, turns: number, start: number, dir: number, color: string, alpha: number, wid: number) => {
    const pts = spiral(0, 0, size, turns, start, dir)
    const side = (k: number) => pts.map((p, i) => {
      const t = i / pts.length
      // Se afina en las puntas y respira en el medio.
      const w = wid * Math.sin(Math.PI * Math.min(1, t * 1.15)) ** 0.7 * (0.35 + noise(i * 0.09 + x, k * 3 + y) * 1.1)
      const d = Math.hypot(p.x, p.y) || 1
      const wob = 1 + (noise(i * 0.05 + y, x) - 0.5) * 0.22
      return { x: x + p.x * wob * (1 + (k * w) / d), y: y + p.y * wob * (1 + (k * w) / d) * 0.2 }
    })
    g.globalAlpha = alpha
    g.fillStyle = color
    line(g, [...side(1), ...side(-1).reverse()])
    g.fill()
  }
  const cx = W / 2
  for (const [x, y, size, turns, start, dir, color, alpha, wid] of [
    [-0.3, 0.158, 0.34, 1.7, 0.4, 1, '#6f79be', 0.68, 0.034], [-0.27, 0.16, 0.25, 1.5, 0.9, 1, '#ffffff', 0.75, 0.016],
    [0.4, 0.15, 0.36, 1.6, 2.7, -1, '#747cc0', 0.66, 0.032], [0.43, 0.152, 0.26, 1.4, 2.2, -1, '#fff4f2', 0.75, 0.018],
    [0.04, 0.198, 0.42, 1.2, 3.4, 1, '#6f7abb', 0.6, 0.028], [0.07, 0.2, 0.33, 1.1, 3.7, 1, '#e9b9bd', 0.6, 0.018],
    [-0.78, 0.17, 0.24, 1.6, 1.2, -1, '#7d86c4', 0.4, 0.02], [0.86, 0.18, 0.24, 1.6, 0.2, 1, '#7d86c4', 0.4, 0.02],
    [-0.62, 0.125, 0.16, 1.4, 2, 1, '#d99aa8', 0.5, 0.012], [0.7, 0.12, 0.17, 1.3, 1, -1, '#d99aa8', 0.5, 0.012],
  ] as const) vein(cx + x * H, y * H, size * H, turns, start, dir, color, alpha, wid * H)
  g.globalAlpha = 1
}

/** Banda dorada con mosaicos, arcos y espirales. */
export function paintGold(g: G, W: number, H: number) {
  const r = rng(19)
  const f = g.createLinearGradient(0, 0, 0, H)
  f.addColorStop(0, '#a86a1c')
  f.addColorStop(0.4, '#c98a2a')
  f.addColorStop(1, '#5b3210')
  g.fillStyle = f
  g.fillRect(0, 0, W, H)
  const tones = ['#e8b34a', '#f6d27a', '#8a5216', '#b87722', '#6a3b10', '#d79a34']
  for (let i = 0; i < W * 1.3; i++) {
    const s = 3 + r() * 10
    g.globalAlpha = 0.12 + r() * 0.35
    g.fillStyle = pick(r, tones)
    g.fillRect(r() * W, r() * H, s, s * (0.4 + r()))
  }
  // Damero en fuga desde el centro.
  const q = H / 11
  for (let y = 0; y < 11; y++) {
    for (let x = -9; x < 9; x++) {
      if ((x + y) % 2 || r() < 0.25 || Math.abs(x) < 3) continue
      g.globalAlpha = 0.45
      g.fillStyle = pick(r, ['#3a1f0a', '#f8dc92', '#5a3210'])
      g.fillRect(W / 2 + x * q, y * q, q, q)
    }
  }
  // Arcos.
  g.strokeStyle = '#ffe3a0'
  for (let i = 0; i < 5; i++) {
    const w = H * (0.2 + i * 0.075)
    g.globalAlpha = 0.75 - i * 0.1
    g.lineWidth = i % 2 ? 1 : 2.4
    g.beginPath()
    g.moveTo(W / 2 - w, H)
    g.lineTo(W / 2 - w, H * 0.5)
    g.arc(W / 2, H * 0.5, w, Math.PI, 0)
    g.lineTo(W / 2 + w, H)
    g.stroke()
  }
  for (let i = 0; i < W / 42; i++) strokeSpiral(g, r, r() * W, r() * H, H * (0.05 + r() * 0.13), pick(r, ['#ffe7a8', '#4a2809', '#f3c25c']), 0.55, 1.6)
  g.globalAlpha = 1
  const v = g.createLinearGradient(0, 0, 0, H)
  v.addColorStop(0, 'rgba(40,16,4,.5)')
  v.addColorStop(0.25, 'rgba(40,16,4,0)')
  v.addColorStop(0.8, 'rgba(20,10,20,.15)')
  v.addColorStop(1, 'rgba(12,14,46,.85)')
  g.fillStyle = v
  g.fillRect(0, 0, W, H)
}
