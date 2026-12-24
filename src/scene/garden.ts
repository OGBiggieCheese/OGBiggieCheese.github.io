/** Detalles del menú: ciudad a lo lejos, flores en el piso, siluetas adelante y el círculo del hechizo. */
import { clamp, dab, lerp, pick, rng, spiral, line, strokeSpiral, type G, type Rng } from './brush'
import { glyphs } from './cityMap'
import { burst, daisy, spire } from './silver'

/** Torres apenas dibujadas detrás del panel, y el relleno del cielo. El lienzo mide W x 0.86H. */
export function paintSkyline(g: G, W: number, CH: number, H: number) {
  const r = rng(131)
  const cx = W / 2
  // Aros de compás alrededor del rosetón.
  g.strokeStyle = '#9db0ff'
  for (const [d, a] of [[0.35, 0.34], [0.375, 0.16], [0.47, 0.2], [0.62, 0.14]]) {
    g.globalAlpha = a
    g.lineWidth = 1
    g.beginPath()
    g.arc(cx, H * 0.03, H * d, 0, 7)
    g.stroke()
  }
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI
    const d = i % 6 ? 0.462 : 0.45
    g.globalAlpha = i % 6 ? 0.22 : 0.5
    g.beginPath()
    g.moveTo(cx + Math.cos(a) * H * d, H * 0.03 + Math.sin(a) * H * d)
    g.lineTo(cx + Math.cos(a) * H * 0.47, H * 0.03 + Math.sin(a) * H * 0.47)
    g.stroke()
  }
  // Dos filas de torres: la de atrás más alta y más tenue.
  for (const row of [
    { fill: '#1b2f9c', ink: '#0d1764', edge: '#5f7cf0', alpha: 0.5, low: 0.2, high: 0.36 },
    { fill: '#14227a', ink: '#5a78ee', edge: '#7d97ff', alpha: 0.75, low: 0.08, high: 0.24 },
  ]) {
    for (let x = -H * 0.02; x < W + H * 0.02; x += H * (0.022 + r() * 0.045)) {
      const d = clamp((Math.abs(x - cx) / H - 0.3) / 0.6)
      const h = H * lerp(row.low, row.high, r()) * lerp(0.55, 1, d)
      const w = H * (0.012 + r() * 0.02)
      g.globalAlpha = row.alpha
      g.fillStyle = row.fill
      g.strokeStyle = row.edge
      g.lineWidth = 0.7
      spire(g, x, H * 0.84, w, h, H * (0.03 + r() * 0.07), row.ink)
    }
  }
  // Se deshacen hacia abajo, entre las nubes.
  g.globalAlpha = 1
  g.globalCompositeOperation = 'destination-out'
  const fade = g.createLinearGradient(0, H * 0.62, 0, CH)
  fade.addColorStop(0, 'rgba(0,0,0,0)')
  fade.addColorStop(1, '#000')
  g.fillStyle = fade
  g.fillRect(0, H * 0.62, W, CH)
  g.globalCompositeOperation = 'source-over'

  // Letras, barras corridas y flores tenues a los costados del rosetón.
  // Penumbra detrás de los textos de arriba: tapa los cuadraditos del cielo.
  g.globalAlpha = 1
  for (const side of [-1, 1]) {
    g.save()
    g.translate(cx + side * H * 0.6, H * 0.158)
    g.scale(1, 0.3)
    const shade = g.createRadialGradient(0, 0, 0, 0, 0, H * 0.27)
    shade.addColorStop(0, 'rgba(10,20,108,.9)')
    shade.addColorStop(0.6, 'rgba(10,20,108,.7)')
    shade.addColorStop(1, 'rgba(10,20,108,0)')
    g.fillStyle = shade
    g.fillRect(-H * 0.27, -H * 0.27, H * 0.54, H * 0.54)
    g.restore()
  }
  // Nunca detrás del nombre, la disponibilidad, el título ni la ayuda.
  for (let i = 0; i < 14; i++) {
    const side = i % 2 ? 1 : -1
    const strip = i % 7 < 4
    const x = cx + side * H * (strip ? 0.36 + r() * 0.28 : 0.84 + r() * 0.12)
    const y = H * (strip ? r() * 0.035 : 0.23 + r() * 0.1)
    g.strokeStyle = '#a9b9ff'
    g.globalAlpha = 0.34
    for (let k = 0; k < 3; k++) glyphs(g, r, x, y + k * H * 0.013, H * 0.007, 7 + Math.floor(r() * 9))
    for (let k = 0; k < 4; k++) {
      g.globalAlpha = 0.16 + r() * 0.3
      g.fillStyle = pick(r, ['#4a63e0', '#8fa6ff', '#e9c06a', '#0a1258'])
      g.fillRect(x + (r() - 0.3) * H * 0.1, y + H * (0.042 + r() * 0.012), H * (0.01 + r() * 0.05), H * 0.003)
    }
  }
  for (const [x, y, s] of [[-0.86, 0.29, 0.03], [-0.4, 0.045, 0.02], [-0.4, 0.27, 0.024], [0.43, 0.25, 0.024], [0.85, 0.27, 0.032], [-0.94, 0.07, 0.036], [0.7, 0.045, 0.02]]) {
    daisy(g, cx + x * H, y * H, s * H, 8, '#b9c6ff', 0.4)
    burst(g, cx + x * H, y * H, s * H * 0.24, 8, 0.5, '#e9c06a', 0.7)
  }
}

const flower = (g: G, r: Rng, x: number, base: number, h: number, s: number, petal: string, heart: string, stem: string) => {
  const lean = (r() - 0.5) * h * 0.5
  const top = { x: x + lean, y: base - h }
  g.strokeStyle = g.fillStyle = stem
  g.globalAlpha = 0.95
  g.lineWidth = Math.max(1, s * 0.09)
  g.beginPath()
  g.moveTo(x, base)
  g.quadraticCurveTo(x - lean * 0.4, base - h * 0.55, top.x, top.y)
  g.stroke()
  for (const [t, dir] of [[0.35, 1], [0.55, -1]]) {
    const lx = x + lean * t * t, ly = base - h * t
    g.beginPath()
    g.moveTo(lx, ly)
    g.quadraticCurveTo(lx + dir * s * 0.55, ly - s * 0.75, lx + dir * s * 1.15, ly - s * 0.5)
    g.quadraticCurveTo(lx + dir * s * 0.6, ly - s * 0.1, lx, ly)
    g.fill()
  }
  daisy(g, top.x, top.y, s, 8, petal, 1)
  daisy(g, top.x, top.y, s * 0.62, 8, heart, 0.55)
  burst(g, top.x, top.y, s * 0.24, 9, 0.6, heart, 1)
}

/** Flores que salen del piso claro, más tupidas hacia los costados. El lienzo empieza en 0.5H del menú. */
export function paintGarden(g: G, W: number, H: number) {
  const r = rng(77)
  const cx = W / 2
  const list = Array.from({ length: Math.round((W / H) * 60) }, () => ({ x: r() * W, y: lerp(0.29, 0.47, r()), k: r() }))
    .filter((f) => Math.abs(f.x - cx) / H > 0.36 + r() * 0.32)
    // Con aire entre una y otra.
    .filter((f, i, all) => !all.slice(0, i).some((o) => Math.hypot(f.x - o.x, (f.y - o.y) * 2.2) < H * 0.055))
    .sort((a, b) => a.y - b.y)
  for (const f of list) {
    const near = (f.y - 0.29) / 0.18
    const y = f.y * H
    // Sombra corta sobre el piso.
    for (let i = 0; i < 4; i++) dab(g, r, f.x + H * 0.012, y, H * 0.05 * (0.5 + near), 2 + near * 3, 0, '#7f8ccb', 0.22)
    const [petal, heart] = pick(r, [['#2b46c6', '#f0c96f'], ['#ffffff', '#e0a63c'], ['#4d6ae6', '#ffffff'], ['#e8b34a', '#5b3210'], ['#1b2a80', '#8fa6ff']])
    flower(g, r, f.x, y, H * lerp(0.035, 0.085, near) * (0.7 + f.k * 0.6), H * lerp(0.011, 0.025, near) * (0.75 + f.k * 0.5), petal, heart, '#27367f')
  }
  // Cuadraditos en escalera que se desprenden del piso.
  for (let i = 0; i < 46; i++) {
    const side = r() < 0.5 ? -1 : 1
    const s = H * pick(r, [0.005, 0.008, 0.012])
    const x = cx + side * H * (0.42 + r() * 0.6), y = H * (0.24 + r() * 0.2)
    g.globalAlpha = 0.35 + r() * 0.5
    g.fillStyle = g.strokeStyle = pick(r, ['#e0a63c', '#4d6ae6', '#ffffff', '#1b2a80'])
    g.lineWidth = s * 0.22
    if (r() < 0.6) g.fillRect(x, y, s, s)
    else g.strokeRect(x, y, s, s)
  }
  g.globalAlpha = 1
}

/** Siluetas pegadas a la cámara, en las esquinas. Se desenfocan por CSS. El lienzo mide W x 0.46H. */
export function paintNear(g: G, W: number, CH: number, screen: number) {
  // En pantallas angostas se achican, para no tapar las tarjetas.
  const H = Math.min(screen, W * 0.95)
  const tall = (CH * H) / screen
  const r = rng(15)
  const dark = '#070a2e'
  const reach = Math.min(H * 0.3, W * 0.24)
  for (const side of [-1, 1]) {
    // El borde visible está a 40 px: el resto es margen para el paralaje.
    const X = (v: number) => (side < 0 ? 40 + v : W - 40 - v)
    // Un ramo que se abre en abanico desde la esquina: las varas nacen juntas y se curvan hacia adentro.
    const stems = [[0.02, 0.98, 0.1, 1], [0.1, 0.8, 0.32, 0], [0.16, 0.62, 0.56, 1], [0.3, 0.42, 0.78, 0], [0.4, 0.27, 0.98, 1], [-0.06, 0.74, 0.02, 0]]
    for (const [root, height, lean, bloom] of stems) {
      // En el celular, la vara más abierta pisaría el círculo del hechizo.
      if (W < 600 && lean > 0.7) continue
      const x0 = X((root + (r() - 0.5) * 0.05) * reach * 0.6)
      const h = tall * height * 0.94
      const tip = { x: X((root * 0.6 + lean * 0.8) * reach), y: CH - h }
      const bend = { x: x0, y: CH - h * 0.72 }
      const at = (q: number) => ({
        x: (1 - q) ** 2 * x0 + 2 * (1 - q) * q * bend.x + q * q * tip.x,
        y: (1 - q) ** 2 * CH + 2 * (1 - q) * q * bend.y + q * q * tip.y,
      })
      g.strokeStyle = g.fillStyle = dark
      g.lineCap = 'round'
      g.lineWidth = H * 0.0055
      g.beginPath()
      g.moveTo(x0, CH)
      g.quadraticCurveTo(bend.x, bend.y, tip.x, tip.y)
      g.stroke()
      const leaves = bloom ? 4 : 7
      for (let k = 1; k <= leaves; k++) {
        const q = 0.25 + (k / leaves) * (bloom ? 0.5 : 0.75)
        const p = at(q), n = at(Math.min(1, q + 0.03))
        const a = Math.atan2(n.y - p.y, n.x - p.x)
        const s = H * 0.05 * (1.15 - q * 0.6)
        g.save()
        g.translate(p.x, p.y)
        g.rotate(a + (k % 2 ? 0.75 : -0.75))
        g.beginPath()
        g.moveTo(0, 0)
        g.quadraticCurveTo(s * 0.45, -s * 0.34, s, 0)
        g.quadraticCurveTo(s * 0.45, s * 0.34, 0, 0)
        g.fill()
        g.restore()
      }
      if (!bloom) continue
      const s = H * (0.05 + r() * 0.012)
      daisy(g, tip.x, tip.y, s, 8, dark, 1)
      daisy(g, tip.x, tip.y, s * 0.74, 8, '#2438a0', 0.85)
      burst(g, tip.x, tip.y, s * 0.24, 9, 0.6, '#d9a441', 1)
    }
    // Penumbra redonda en la esquina, para que los tallos no floten.
    const R = reach * 1.5
    const f = g.createRadialGradient(X(-40), CH, 0, X(-40), CH, R)
    f.addColorStop(0, 'rgba(7,10,46,.85)')
    f.addColorStop(0.45, 'rgba(7,10,46,.42)')
    f.addColorStop(1, 'rgba(7,10,46,0)')
    g.fillStyle = f
    g.fillRect(X(-40) - R, CH - R, R * 2, R)
  }
}

/** El círculo de la explosión, visto de frente; se acuesta sobre el piso con CSS. */
export function paintSigil(g: G, S: number) {
  const r = rng(52)
  const c = S / 2
  const R = c * 0.96
  g.strokeStyle = g.fillStyle = '#d8371f'
  const ring = (d: number, w: number, a = 1) => {
    g.globalAlpha = a
    g.lineWidth = (w * S) / 900
    g.beginPath()
    g.arc(c, c, R * d, 0, 7)
    g.stroke()
  }
  ring(1, 9)
  ring(0.955, 3)
  ring(0.8, 6)
  ring(0.5, 6)
  ring(0.46, 2.5)
  // Letras entre los dos aros de afuera.
  for (let i = 0; i < 44; i++) {
    g.save()
    g.translate(c, c)
    g.rotate((i / 44) * Math.PI * 2)
    g.globalAlpha = 0.95
    glyphs(g, r, -R * 0.028, -R * 0.925, R * 0.085, 1)
    g.restore()
  }
  // Dos cuadrados girados.
  g.globalAlpha = 1
  g.lineWidth = (5 * S) / 900
  for (let k = 0; k < 2; k++) {
    g.beginPath()
    for (let i = 0; i <= 4; i++) {
      const a = (i / 4) * Math.PI * 2 + (k * Math.PI) / 4
      g.lineTo(c + Math.cos(a) * R * 0.8, c + Math.sin(a) * R * 0.8)
    }
    g.stroke()
  }
  g.strokeStyle = '#f0a13c'
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8
    const x = c + Math.cos(a) * R * 0.645, y = c + Math.sin(a) * R * 0.645
    strokeSpiral(g, r, x, y, R * 0.085, '#d8371f', 1, (4 * S) / 900)
    g.globalAlpha = 1
    g.lineWidth = (3 * S) / 900
    line(g, spiral(x, y, R * 0.105, 1, a))
    g.stroke()
  }
}
