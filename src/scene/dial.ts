/** Fondo de Habilidades: un reloj solar con un collage en el centro. */
import { building, SPRITE, type BuildingId } from './buildings'
import { glyphs } from './cityMap'
import { clamp, dab, lerp, noise, pick, rng, strokeSpiral, type G } from './brush'
import { current, halo, stroke } from './oil'
import { burst, daisy, spire } from './silver'

/**
 * `cx, cy`: centro del reloj. `a0`: ángulo donde empieza la media luna (mide PI).
 * `R`: radio del borde de afuera. `tall`: la media luna mira a la derecha.
 */
export function paintDial(g: G, W: number, H: number, cx: number, cy: number, R: number, u: number, tall: boolean) {
  const r = rng(44)
  const a0 = tall ? -Math.PI / 2 : Math.PI
  g.fillStyle = '#0a0d18'
  g.fillRect(0, 0, W, H)
  const night = g.createLinearGradient(0, 0, 0, H)
  night.addColorStop(0, '#0a0f1a')
  night.addColorStop(0.62, '#101c4c')
  night.addColorStop(1, '#0d1224')
  g.fillStyle = night
  g.fillRect(0, 0, W, H)
  const n = clamp((W * H) / 1100, 400, 1900)
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = r() * H
    const k = noise(x / (u * 18), y / (u * 11))
    dab(g, r, x, y, u * (5 + r() * 11), u * (1 + r() * 4), (k - 0.5) * 2, k > 0.56 ? '#1c3178' : k > 0.4 ? '#0d1530' : '#06080f', 0.2)
  }
  // La noche corre alrededor del reloj y se enrosca a los costados.
  const eyes = tall
    ? [{ x: W * 0.95, y: cy - R * 1.12, r: u * 15 }, { x: W * 0.9, y: cy + R * 1.2, r: u * 15 }]
    : [{ x: cx - u * 84, y: cy - u * 44, r: u * 17 }, { x: cx + u * 84, y: cy - u * 50, r: u * 19 }, { x: cx + u * 116, y: cy - u * 14, r: u * 14 }, { x: cx - u * 116, y: cy - u * 12, r: u * 14 }]
  const air = current((x, y) => (Math.hypot(x - cx, y - cy) < R * 1.35 && (tall || y < cy) ? Math.atan2(y - cy, x - cx) + Math.PI / 2 : (noise(x / (u * 30), y / (u * 18)) - 0.5) * 1.2), eyes)
  for (let i = 0; i < clamp((W * H) / 700, 700, 3000); i++) {
    const x = r() * W, y = r() * H
    const k = noise(x / (u * 15), y / (u * 10) + 2)
    stroke(g, r, x, y, u * (4 + r() * 7), u * (0.6 + r() * 1.2), air, k > 0.58 ? ['#2a45ac', '#1f3690', '#3c5ed0'] : k > 0.4 ? ['#16235e', '#1b2c74', '#111a46'] : ['#0a0f24', '#0e1534', '#121b46'], 0.4)
  }
  const stars = tall ? [[34, -60, 4]] : [[-70, -36, 4.5], [-94, -28, 3.4], [72, -34, 5.5], [98, -40, 4], [-58, -47, 3], [104, -20, 3.4]]
  for (const [dx, dy, s] of stars) halo(g, r, cx + dx * u, cy + dy * u, u * s, ['#f6e3a6', '#e9c06a', '#fff4d2'], ['#4a68d8', '#7f98f0', '#c9a65a'], 0.7)
  // Nubes con un borde de atardecer, abajo a los costados.
  for (let i = 0; i < 90; i++) {
    const side = r() < 0.5 ? r() * 0.24 : 1 - r() * 0.24
    const x = side * cx * (tall ? 4 : 2), y = cy + (r() - 0.3) * u * 22
    strokeSpiral(g, r, x, y, u * (1.5 + r() * 3.5), pick(r, ['#2c479c', '#8a5a48', '#c08a5e', '#1b2d6c']), 0.35, u * 0.35)
  }

  // La media luna: sector oscuro, cuña de cielo y anillo de piedra.
  const wedge = (from: number, to: number, r0: number, r1: number) => {
    g.beginPath()
    g.arc(cx, cy, r1, from, to)
    g.arc(cx, cy, r0, to, from, true)
    g.closePath()
  }
  g.save()
  wedge(a0, a0 + Math.PI, 0, R * 0.76)
  g.fillStyle = '#0b1226'
  g.fill()
  g.clip()
  for (let i = 0; i < 420; i++) {
    const a = a0 + r() * Math.PI, d = R * 0.76 * Math.sqrt(r())
    dab(g, r, cx + Math.cos(a) * d, cy + Math.sin(a) * d, u * (4 + r() * 9), u * (1 + r() * 3), a + 1.6, a - a0 < 1.35 ? pick(r, ['#1f4fc4', '#173a98', '#2c66e0', '#122c74']) : pick(r, ['#0b1024', '#1a1f3c', '#241d38']), 0.3)
  }
  // Encima, pintura cargada: de día azul encendido, de noche violeta.
  const orbit = (x: number, y: number) => Math.atan2(y - cy, x - cx) + Math.PI / 2
  for (let i = 0; i < 900; i++) {
    const a = a0 + r() * Math.PI, d = R * 0.77 * Math.sqrt(r())
    const day = a - a0 < 1.35 + (r() - 0.5) * 0.3
    stroke(g, r, cx + Math.cos(a) * d, cy + Math.sin(a) * d, u * (3 + r() * 5), u * (0.5 + r()), orbit, day ? ['#2c66e0', '#1f4fc4', '#5a8cf4', '#173a98'] : ['#2b2658', '#1f2350', '#3d3474', '#4a3f7c', '#161a3a'], 0.45)
  }
  g.restore()
  wedge(a0, a0 + Math.PI, R * 0.76, R * 0.96)
  g.fillStyle = 'rgba(12,13,18,.9)'
  g.fill()
  g.save()
  g.clip()
  for (let i = 0; i < 340; i++) {
    const a = a0 + r() * Math.PI, d = R * lerp(0.75, 0.97, r())
    dab(g, r, cx + Math.cos(a) * d, cy + Math.sin(a) * d, u * (2 + r() * 6), u * (0.5 + r() * 2), a + Math.PI / 2, pick(r, ['#2a2c36', '#0a0a0e', '#3b3d49', '#1d2340']), 0.3)
  }
  g.restore()
  // Marcas de las horas.
  for (let i = 0; i <= 60; i++) {
    const a = a0 + (i / 60) * Math.PI
    const d = i % 5 ? 0.985 : 0.965
    g.globalAlpha = i % 5 ? 0.35 : 0.75
    g.strokeStyle = '#cfd6ea'
    g.lineWidth = 1
    g.beginPath()
    g.moveTo(cx + Math.cos(a) * R * d, cy + Math.sin(a) * R * d)
    g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R)
    g.stroke()
  }
  g.globalAlpha = 1

  /* ---------- Collage ---------- */
  const X = (v: number) => cx + v * u
  const Y = (v: number) => cy + v * u
  const photo = (x: number, y: number, w: number, h: number, top: string, bottom: string, id?: BuildingId) => {
    g.save()
    g.beginPath()
    g.rect(X(x), Y(y), w * u, h * u)
    g.clip()
    const f = g.createLinearGradient(0, Y(y), 0, Y(y + h))
    f.addColorStop(0, top)
    f.addColorStop(1, bottom)
    g.fillStyle = f
    g.fillRect(X(x), Y(y), w * u, h * u)
    for (let i = 0; i < 70; i++) dab(g, r, X(x + r() * w), Y(y + r() * h), u * (2 + r() * 5), u * (0.4 + r() * 1.4), (r() - 0.5) * 0.6, r() < 0.5 ? '#ffffff' : '#05060c', 0.09)
    if (id) {
      const s = (h * u * 1.9) / SPRITE.height
      g.drawImage(building(id), X(x + w / 2) - SPRITE.cx * s, Y(y + h * 0.86) - SPRITE.cy * s, SPRITE.width * s, SPRITE.height * s)
    }
    g.restore()
    g.globalAlpha = 0.6
    g.strokeStyle = '#8c93ab'
    g.lineWidth = 1
    g.strokeRect(X(x), Y(y), w * u, h * u)
    g.globalAlpha = 1
  }
  if (tall) {
    photo(-2, -40, 20, 13, '#1d4fc0', '#e6c778')
    photo(4, -20, 17, 13, '#4b5060', '#14161e', 'catedral')
    photo(1, 20, 21, 12, '#2a1d44', '#7a3d52', 'observatorio')
  } else {
    // Atardecer con la ciudad en silueta.
    photo(-28, -9, 21, 9, '#1c62d4', '#f0d58c')
    g.save()
    g.beginPath()
    g.rect(X(-28), Y(-9), 21 * u, 9 * u)
    g.clip()
    g.fillStyle = g.strokeStyle = '#0c1230'
    for (let x = -28; x < -7; x += 1.3 + r() * 1.4) spire(g, X(x), Y(0), u * (0.8 + r() * 1.2), u * (1 + r() * 2.4), u * (1 + r() * 2), '#0c1230')
    g.restore()
    photo(-12, -17, 11, 13, '#8f96a6', '#22242e', 'reloj')
    photo(1, -26, 20, 9, '#1a1530', '#5b2f56')
    photo(5, -17, 17, 9.5, '#23264a', '#0e1022', 'catedral')
    photo(9, -6.500, 13, 6.500, '#565c6c', '#1a1c25', 'mansion')
  }
  // Flores grises, un sol azul y papeles de color.
  const at = tall ? [[2, -26], [16, -8], [18, 12], [3, 34], [12, -44]] : [[-13, -20], [-8, -27], [-20, -12], [17, -20], [22, -10], [-4, -31], [12.5, -26.5]]
  for (const [x, y] of at) {
    daisy(g, X(x), Y(y), u * (2.2 + r() * 2), 9 + Math.floor(r() * 6), pick(r, ['#c9cdd8', '#8f96a8', '#e6e4dc']), 0.9)
    burst(g, X(x), Y(y), u * 0.8, 10, 0.5, '#3a3f50', 1)
    g.strokeStyle = '#9aa1b4'
    g.globalAlpha = 0.6
    g.beginPath()
    g.moveTo(X(x), Y(y))
    g.quadraticCurveTo(X(x + 1), Y(y + 5), X(x - 1.5), Y(y + 9))
    g.stroke()
    g.globalAlpha = 1
  }
  // El destello sale de la punta del bastón.
  const [sx, sy] = tall ? [36, -6.5] : [7.4, -17.4]
  burst(g, X(sx), Y(sy), u * 8, 13, 0.3, '#2746e8', 0.95)
  daisy(g, X(sx), Y(sy), u * 2.6, 14, '#dfe3f0', 1)
  for (let i = 0; i < 46; i++) {
    const a = a0 + r() * Math.PI, d = R * 0.52 * Math.sqrt(r())
    const s = u * pick(r, [0.6, 0.9, 1.3])
    g.globalAlpha = 0.5 + r() * 0.5
    g.fillStyle = g.strokeStyle = pick(r, ['#0a0b12', '#0a0b12', '#3a56d8', '#d9b566', '#cfd4e4'])
    g.lineWidth = s * 0.25
    if (r() < 0.6) g.fillRect(cx + Math.cos(a) * d, cy + Math.sin(a) * d, s, s)
    else g.strokeRect(cx + Math.cos(a) * d, cy + Math.sin(a) * d, s * 1.3, s * 1.3)
  }
  g.globalAlpha = 1

  // Debajo de la línea: banda gris y una escalera que baja.
  if (!tall) {
    // Se deshace a los costados, sin borde.
    const band = g.createLinearGradient(X(-72), 0, X(72), 0)
    for (const [at, a] of [[0, 0], [0.22, 0.82], [0.78, 0.82], [1, 0]]) band.addColorStop(at, `rgba(20,22,30,${a})`)
    g.fillStyle = band
    g.fillRect(X(-72), Y(0), u * 144, u * 17)
    for (let i = 0; i < 300; i++) dab(g, r, X((r() + r() - 1) * 66), Y(r() * 17), u * (3 + r() * 8), u * (0.6 + r() * 2), (r() - 0.5) * 0.5, pick(r, ['#3a3f52', '#12131a', '#2a3466', '#4a4038']), 0.16)
    for (let i = 0; i < 13; i++) {
      const x = lerp(-24, 1, 1 - i / 12), y = lerp(1, 27, i / 12)
      g.fillStyle = i % 2 ? '#2a2c31' : '#383a3c'
      g.fillRect(X(x), Y(y), u * 13, u * 2.2)
      g.fillStyle = '#15161a'
      g.fillRect(X(x), Y(y + 1.4), u * 13, u * 0.8)
      for (let k = 0; k < 16; k++) stroke(g, r, X(x + r() * 11), Y(y + 0.2 + r() * 1.1), u * (1 + r() * 2), u * (0.2 + r() * 0.3), () => (r() - 0.5) * 0.1, ['#5b6078', '#43485c', '#7d83a0', '#2c3040'], 0.55)
    }
    g.strokeStyle = '#c2c8d8'
    g.lineWidth = 1
    g.globalAlpha = 0.75
    g.beginPath()
    g.moveTo(0, Y(0))
    g.lineTo(W, Y(0))
    g.stroke()
    g.globalAlpha = 0.6
  }
  // El borde de abajo se apaga, con una regla.
  const dusk = g.createLinearGradient(0, H - u * 14, 0, H)
  dusk.addColorStop(0, 'rgba(8,9,16,0)')
  dusk.addColorStop(1, 'rgba(8,9,16,.95)')
  g.fillStyle = dusk
  g.fillRect(0, H - u * 14, W, u * 14)
  g.fillStyle = '#8f98b4'
  if (!tall) for (let i = -30; i <= 30; i++) {
    g.globalAlpha = i % 5 ? 0.3 : 0.7
    g.fillRect(X(i * 1.6), H - u * (i % 5 ? 2.2 : 2.7), 1.5, u * (i % 5 ? 0.7 : 1.2))
  }
  for (let i = 0; i < 9; i++) {
    g.strokeStyle = '#7f89ab'
    g.globalAlpha = 0.4
    let x = r() * W, y = r() * H
    // Los apuntes van en el cielo: nunca sobre el reloj ni las placas.
    for (let k = 0; k < 40 && (Math.hypot(x + u * 5 - cx, y - cy) < R * 1.2 || (!tall && y > cy - u * 4) || y < u * 14 || stars.some(([dx, dy]) => Math.abs(cx + dx * u - x - u * 5) < u * 12 && Math.abs(cy + dy * u - y) < u * 9)); k++) [x, y] = [r() * W, r() * H]
    for (let k = 0; k < 3; k++) glyphs(g, r, x, y + k * u * 1.4, u * 0.75, 8 + Math.floor(r() * 8))
  }
  if (tall) {
    // La media luna se apoya en una línea, como en horizontal.
    g.globalAlpha = 0.75
    g.fillStyle = '#c2c8d8'
    g.fillRect(cx, 0, 1, H)
  }
  for (let i = 0; i < (W * H) / 9000; i++) {
    g.globalAlpha = 0.2 + r() * 0.5
    g.fillStyle = '#dfe5ff'
    g.fillRect(r() * W, r() * cy, u * 0.16, u * 0.16)
  }
  g.globalAlpha = 1
}

/** Metal pintado de las dos placas de abajo. */
export function plateArt() {
  const c = document.createElement('canvas')
  c.width = 420
  c.height = 210
  const g = c.getContext('2d')!
  const r = rng(6)
  g.fillStyle = '#1b1d2a'
  g.fillRect(0, 0, 420, 210)
  for (let i = 0; i < 620; i++) {
    const x = r() * 460 - 40, y = r() * 210
    const t = x / 420 + (r() - 0.5) * 0.25
    stroke(g, r, x, y, 26 + r() * 40, 4 + r() * 6, (px, py) => -0.35 + Math.sin(px / 90 + py / 60) * 0.35, t < 0.36 ? ['#191b26', '#242836', '#10121a'] : t < 0.7 ? ['#3a4164', '#4a527a', '#2b3154'] : ['#2a3a8c', '#3448a8', '#1f2b6c'], 0.6)
  }
  return c.toDataURL('image/jpeg', 0.85)
}
