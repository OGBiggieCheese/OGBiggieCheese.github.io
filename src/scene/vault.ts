/** Fondo de Proyectos: un salón a oscuras con el piso iluminado, y el árbol de luz. */
import { glyphs } from './cityMap'
import { clamp, dab, lerp, line, noise, pick, rng, type G, type Pt } from './brush'
import { current, halo, stroke } from './oil'
import { spire } from './silver'

export function paintHall(g: G, W: number, H: number, cx: number, floor: number, u: number) {
  const r = rng(61)
  g.fillStyle = '#07070f'
  g.fillRect(0, 0, W, H)
  const glow = g.createRadialGradient(cx, floor - u * 34, 0, cx, floor - u * 34, u * 88)
  glow.addColorStop(0, 'rgba(52,64,150,.6)')
  glow.addColorStop(0.5, 'rgba(24,30,80,.4)')
  glow.addColorStop(1, 'rgba(8,8,20,0)')
  g.fillStyle = glow
  g.fillRect(0, 0, W, H)
  // El aire del salón gira alrededor de la copa, y a los costados se enrosca en remolinos.
  const crown = floor - u * 46
  const eyes = [{ x: cx, y: crown, r: u * 34, dir: 1 as const }]
  for (let y = crown - u * 8, side = 1; y > -u * 20; y -= u * 44, side = -side) {
    eyes.push({ x: cx - side * u * 66, y, r: u * 20, dir: 1 }, { x: cx + side * u * 72, y: y + u * 22, r: u * 17, dir: 1 })
    if (y < crown - u * 30) eyes.push({ x: cx + side * u * 24, y, r: u * 20, dir: 1 })
  }
  const air = current((x, y) => (noise(x / (u * 30), y / (u * 22)) - 0.5) * 1.6, eyes)
  const n = clamp((W * H) / 420, 700, 5200)
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = r() * H
    const k = noise(x / (u * 17), y / (u * 13)) * 0.7 + (H > W ? 0.14 : 0) + 0.45 * Math.exp(-(((x - cx) / (u * 60)) ** 2) - ((y - crown) / (u * 40)) ** 2)
    stroke(g, r, x, y, u * (4 + r() * 7), u * (0.6 + r() * 1.3), air,
      k > 0.66 ? ['#2b3a9c', '#1f2b78', '#3b4fc0', '#263488'] : k > 0.42 ? ['#1a2362', '#141b4c', '#222e7c', '#10153c'] : ['#0a0c22', '#0e1233', '#141a46'], 0.42)
  }
  // Faroles de luz en el fondo.
  const stars: { x: number; y: number }[] = []
  for (const [dx, dy, s] of [[-41, -36, 5], [40, -44, 6], [-84, -4, 4.5], [88, 6, 5], [-20, -48, 3.4], [63, -14, 3.6]]) {
    for (let y = crown + dy * u; y > -u * 10; y -= u * 96) {
      halo(g, r, cx + dx * u, y, u * s, ['#f6e3a6', '#e9c06a', '#fff4d2'], ['#5468d8', '#7f92f0', '#c9a65a'], 0.6)
      stars.push({ x: cx + dx * u, y })
    }
  }

  // Arcos ojivales del salón, apenas marcados.
  g.lineWidth = Math.max(1, u * 0.18)
  for (let row = floor; row > -u * 60; row -= u * 92) {
    for (let i = -4; i <= 4; i++) {
      const x = cx + i * u * 27, w = u * 9
      g.strokeStyle = '#6d7cc8'
      for (const s of [1, 0.84, 0.3]) {
        g.globalAlpha = 0.13 * s
        g.beginPath()
        g.moveTo(x - w * s, row)
        g.lineTo(x - w * s, row - u * 48)
        g.quadraticCurveTo(x - w * s, row - u * 62, x, row - u * (62 + 12 * s))
        g.quadraticCurveTo(x + w * s, row - u * 62, x + w * s, row - u * 48)
        g.lineTo(x + w * s, row)
        g.stroke()
      }
    }
  }
  // Círculos de compás y una corona de espinas.
  const my = floor - u * 46
  for (const [rad, a] of [[47, 0.3], [44.5, 0.14], [30, 0.16], [61, 0.1]]) {
    g.globalAlpha = a
    g.strokeStyle = '#8b9bf0'
    g.beginPath()
    g.arc(cx, my, rad * u, 0, 7)
    g.stroke()
  }
  for (let i = 0; i < 17; i++) {
    const a = lerp(-Math.PI * 0.98, -Math.PI * 0.02, i / 16)
    g.save()
    g.translate(cx + Math.cos(a) * u * 47, my + Math.sin(a) * u * 47)
    g.rotate(a + Math.PI / 2 + (r() - 0.5) * 0.5)
    g.globalAlpha = 0.3 + r() * 0.35
    g.fillStyle = pick(r, ['#3a47a4', '#262f78', '#5160c4'])
    const s = u * (2 + r() * 2.6)
    g.beginPath()
    g.moveTo(0, -s * 1.5)
    g.quadraticCurveTo(s * 0.12, 0, s, s * 0.6)
    g.quadraticCurveTo(0, s * 0.25, -s, s * 0.6)
    g.quadraticCurveTo(-s * 0.12, 0, 0, -s * 1.5)
    g.fill()
    g.restore()
  }

  // Ciudad lejana en el horizonte.
  g.lineWidth = 1
  for (let x = cx - Math.max(W, u * 190) / 2; x < cx + Math.max(W, u * 190) / 2; x += u * (2.2 + r() * 4)) {
    g.globalAlpha = 0.55
    g.fillStyle = '#1d2658'
    g.strokeStyle = '#2f3c82'
    spire(g, x, floor + u, u * (1.4 + r() * 2.4), u * (2 + r() * 7), u * (1.5 + r() * 5), '#0c102c')
  }

  // Piso: franjas de luz en perspectiva y bruma.
  const ground = g.createLinearGradient(0, floor - u * 7, 0, Math.min(H, floor + u * 22))
  ground.addColorStop(0, 'rgba(120,136,214,0)')
  ground.addColorStop(0.36, 'rgba(158,170,226,.92)')
  ground.addColorStop(0.62, 'rgba(94,104,176,.85)')
  ground.addColorStop(1, '#0c0d1c')
  g.globalAlpha = 1
  g.fillStyle = ground
  g.fillRect(0, floor - u * 7, W, H - floor + u * 7)
  g.save()
  g.beginPath()
  g.rect(0, floor + u * 0.5, W, H)
  g.clip()
  for (let i = -9; i <= 9; i++) {
    g.globalAlpha = i % 2 ? 0.2 : 0.42
    g.fillStyle = i % 2 ? '#2b3478' : '#dfe5ff'
    const a = i * u * 5, w = u * (i % 2 ? 2.2 : 0.7)
    g.beginPath()
    g.moveTo(cx + a * 0.3 - w * 0.2, floor)
    g.lineTo(cx + a * 0.3 + w * 0.2, floor)
    g.lineTo(cx + a * 5 + w * 4, floor + u * 34)
    g.lineTo(cx + a * 5 - w * 4, floor + u * 34)
    g.fill()
  }
  // El reflejo del árbol se abre hacia adelante, a pinceladas.
  const rays = (x: number, y: number) => Math.atan2(y - floor + u * 8, (x - cx) * 0.75)
  for (let i = 0; i < 900; i++) {
    const t = r() ** 1.4
    const x = cx + (r() - 0.5) * Math.min(W, u * 210), y = floor + u * lerp(0, 24, t)
    const lit = Math.exp(-(((x - cx) / (u * 34)) ** 2))
    stroke(g, r, x, y, u * lerp(2, 9, t), u * lerp(0.35, 1.5, t), rays, r() < 0.3 + lit * 0.4 ? ['#dfe5ff', '#b3c0f6', '#f7f4ea'] : ['#5f6fc8', '#3f4ca0', '#8492e0', '#2f3a86'], 0.4)
  }
  g.restore()
  for (let i = 0; i < 260; i++) {
    const t = r()
    dab(g, r, r() * W, floor + u * lerp(-4, 14, t), u * (8 + r() * 18), u * (0.6 + r() * 2.4), 0, pick(r, ['#c9d2fa', '#8896dc', '#e8ecff']), 0.09 * (1.2 - t))
  }
  const bottom = g.createLinearGradient(0, floor + u * 7, 0, floor + u * 16)
  bottom.addColorStop(0, 'rgba(7,7,15,0)')
  bottom.addColorStop(1, 'rgba(7,7,15,.92)')
  g.fillStyle = bottom
  g.fillRect(0, floor + u * 7, W, H)

  // Relleno del collage: barras corridas, letras y polvo.
  for (let k = 0; k < Math.max(8, (W * H) / (u * u * 1700)); k++) {
    const x = r() * W, y = r() * floor
    if (stars.some((s) => Math.abs(s.x - x - u * 5) < u * 12 && Math.abs(s.y - y) < u * 9)) continue
    g.strokeStyle = '#5b68b4'
    g.globalAlpha = 0.35
    for (let j = 0; j < 3; j++) glyphs(g, r, x, y + j * u * 1.5, u * 0.8, 8 + Math.floor(r() * 8))
    for (let j = 0; j < 6; j++) {
      g.globalAlpha = 0.2 + r() * 0.35
      g.fillStyle = pick(r, ['#2b3578', '#6573c8', '#c9a65a', '#1a2050'])
      g.fillRect(x + (r() - 0.5) * u * 24, y + u * (6 + r() * 8), u * (1 + r() * 7), u * (0.3 + r() * 0.5))
    }
  }
  for (let i = 0; i < (W * H) / 5200; i++) {
    g.globalAlpha = 0.2 + r() * 0.6
    g.fillStyle = r() < 0.15 ? '#e9c06a' : '#cdd6ff'
    const s = u * (0.1 + r() * 0.2)
    g.fillRect(r() * W, r() * floor, s, s)
  }
  g.globalAlpha = 1
}

const bezier = (a: Pt, b: Pt, c: Pt, d: Pt, t: number): Pt => {
  const m = 1 - t
  const k = [m * m * m, 3 * m * m * t, 3 * m * t * t, t * t * t]
  return { x: a.x * k[0] + b.x * k[1] + c.x * k[2] + d.x * k[3], y: a.y * k[0] + b.y * k[1] + c.y * k[2] + d.y * k[3] }
}

/** Tronco de `base` a `top` y una rama hasta cada punta. Todo en píxeles. */
export function paintTree(g: G, base: Pt, top: number, tips: Pt[], u: number) {
  const r = rng(17)
  const height = base.y - top
  const trunkAt = (t: number): Pt => ({ x: base.x + Math.sin(t * 5.2) * u * 1.6 * t, y: base.y - height * t })
  type Limb = { pts: Pt[]; w: (t: number) => number }
  const limbs: Limb[] = [{
    pts: Array.from({ length: 61 }, (_, i) => trunkAt(i / 60)),
    // Se ensancha al pie y termina en punta.
    w: (t) => u * (lerp(2.4, 1.1, t) * clamp((1 - t) / 0.16) ** 0.6 + 3.4 * (1 - clamp(t * height / (u * 26))) ** 2.2),
  }]
  for (const tip of tips) {
    // Cada rama nace un poco más abajo que su punta, sin bajar de cierto punto del tronco.
    const from = trunkAt(clamp((base.y - tip.y - u * 16) / height, Math.min(0.55, (u * 24) / height), 0.97))
    const dx = tip.x - from.x
    const up = Math.min(tip.y, from.y) - u * 9
    const b = { x: from.x + dx * 0.12, y: from.y - u * 11 }
    const c = { x: from.x + dx * 0.72, y: up }
    limbs.push({ pts: Array.from({ length: 49 }, (_, i) => bezier(from, b, c, tip, i / 48)), w: (t) => u * lerp(1.7, 0.3, t ** 0.8) })
    // Un zarcillo que se enrula.
    const s = bezier(from, b, c, tip, 0.45)
    const dir = Math.sign(dx) || 1
    let a = -Math.PI / 2 + dir * 0.7
    const p = { ...s }
    const curl: Pt[] = [{ ...p }]
    for (let i = 0; i < 44; i++) {
      a -= dir * lerp(0.02, 0.26, i / 44)
      p.x += Math.cos(a) * u * lerp(0.9, 0.35, i / 44)
      p.y += Math.sin(a) * u * lerp(0.9, 0.35, i / 44)
      curl.push({ ...p })
    }
    limbs.push({ pts: curl, w: (t) => u * lerp(0.6, 0.12, t) })
  }

  // Raíces que se abren sobre el piso.
  for (let i = 0; i < 9; i++) {
    const k = (i / 8) * 2 - 1
    const end = { x: base.x + k * u * (17 + r() * 9), y: base.y + u * (1 + (1 - Math.abs(k)) * 5) }
    const from = { x: base.x + k * u * 2.6, y: base.y - u * (1 + r() * 4) }
    limbs.push({
      pts: Array.from({ length: 31 }, (_, j) => {
        const p = bezier(from, { x: from.x + k * u * 4, y: base.y }, { x: end.x - k * u * 8, y: end.y - u }, end, j / 30)
        return { x: p.x, y: p.y + Math.sin(j * 0.55 + i) * u * 0.35 }
      }),
      w: (t) => u * lerp(1.3, 0.1, t),
    })
  }

  const light = g.createLinearGradient(0, base.y, 0, base.y - Math.min(height, u * 70))
  light.addColorStop(0, '#ffffff')
  light.addColorStop(0.25, '#cfd9ff')
  light.addColorStop(0.5, '#7f93f5')
  light.addColorStop(1, '#4356c8')
  const outline = (l: Limb) => {
    const left: Pt[] = [], right: Pt[] = []
    l.pts.forEach((p, i) => {
      const q = l.pts[Math.min(i + 1, l.pts.length - 1)], o = l.pts[Math.max(i - 1, 0)]
      const a = Math.atan2(q.y - o.y, q.x - o.x), w = l.w(i / (l.pts.length - 1))
      left.push({ x: p.x - Math.sin(a) * w, y: p.y + Math.cos(a) * w })
      right.unshift({ x: p.x + Math.sin(a) * w, y: p.y - Math.cos(a) * w })
    })
    line(g, [...left, ...right])
    g.closePath()
  }
  g.shadowColor = 'rgba(96,124,255,.9)'
  g.shadowBlur = u * 4
  g.fillStyle = light
  for (const l of [...limbs].reverse()) {
    outline(l)
    g.fill()
  }
  g.shadowBlur = 0
  // Vetas de luz a lo largo.
  for (const l of limbs) {
    const last = l.pts.length - 1
    for (let i = 0; i < 90; i++) {
      const t = r() * 0.97
      const p = l.pts[Math.floor(t * last)], q = l.pts[Math.floor(t * last) + 1]
      const a = Math.atan2(q.y - p.y, q.x - p.x)
      const off = (r() - 0.5) * 1.7 * l.w(t)
      dab(g, r, p.x - Math.sin(a) * off, p.y + Math.cos(a) * off, u * (1.5 + r() * 4), Math.max(0.6, l.w(t) * 0.18), a, pick(r, ['#ffffff', '#e4eaff', '#5a70ea', '#2f3fa8']), 0.35)
    }
  }
  // El pie se pierde en la bruma del piso.
  g.globalCompositeOperation = 'destination-out'
  const fog = g.createLinearGradient(0, base.y - u * 2, 0, base.y + u * 5)
  fog.addColorStop(0, 'rgba(0,0,0,0)')
  fog.addColorStop(1, '#000')
  g.fillStyle = fog
  g.fillRect(base.x - u * 60, base.y - u * 2, u * 120, u * 30)
  g.globalCompositeOperation = 'source-over'
}
