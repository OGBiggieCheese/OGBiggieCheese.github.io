/**
 * El disco del menú: planisferio del cielo del sur, pintado. El polo sur celeste está en el centro y el borde
 * llega a los 8° sur. Las posiciones son las reales (ascensión recta en horas, declinación en grados, magnitud),
 * así que gira como gira el cielo mirando al sur: en el sentido de las agujas del reloj.
 */
import { clamp, dab, lerp, noise, pick, rng, type G } from './brush'

type Star = [ra: number, dec: number, mag: number]
/** Cada figura: sus estrellas y los trazos que las unen (índices). */
const FIGURES: { stars: Star[]; lines: number[][]; main?: true }[] = [
  // Cruz del Sur
  { main: true, stars: [[12.443, -63.1, 0.8], [12.795, -59.69, 1.25], [12.519, -57.11, 1.6], [12.252, -58.75, 2.8], [12.356, -60.4, 3.6]], lines: [[0, 2], [1, 3]] },
  // Centauro, con los dos punteros
  { stars: [[14.66, -60.83, -0.3], [14.064, -60.37, 0.6], [13.665, -53.47, 2.3], [13.926, -47.29, 2.5], [14.592, -42.16, 2.3], [14.111, -36.37, 2.1], [12.692, -48.96, 2.2], [12.139, -50.72, 2.6], [13.343, -36.71, 2.8]], lines: [[0, 2, 1], [2, 3, 4], [3, 5], [3, 8], [2, 6, 7]] },
  // Triángulo Austral
  { stars: [[16.811, -69.03, 1.9], [15.919, -63.43, 2.9], [15.315, -68.68, 2.9]], lines: [[0, 1, 2, 0]] },
  // Quilla y Vela
  { stars: [[6.399, -52.7, -0.7], [9.22, -69.72, 1.7], [8.375, -59.51, 1.9], [9.285, -59.28, 2.2], [10.716, -64.39, 2.7]], lines: [[0, 2, 3, 4, 1]] },
  { stars: [[8.159, -47.34, 1.8], [8.745, -54.71, 1.95], [9.368, -55.01, 2.5], [9.133, -43.43, 2.2], [10.779, -49.42, 2.7]], lines: [[0, 1, 2, 4, 3, 0]] },
  { stars: [[8.06, -40, 2.2], [7.286, -37.1, 2.7]], lines: [[0, 1]] },
  // Escorpio
  { stars: [[16.091, -19.81, 2.6], [16.005, -22.62, 2.3], [15.981, -26.11, 2.9], [16.49, -26.43, 1], [16.598, -28.22, 2.8], [16.836, -34.29, 2.3], [16.864, -38.05, 3], [16.91, -42.36, 3.6], [17.203, -43.24, 3.3], [17.622, -43, 1.9], [17.793, -40.13, 3], [17.708, -39.03, 2.4], [17.56, -37.1, 1.6]], lines: [[0, 1, 2], [1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]] },
  // Sagitario
  { stars: [[18.403, -34.38, 1.8], [18.35, -29.83, 2.7], [18.466, -25.42, 2.8], [18.921, -26.3, 2], [19.043, -29.88, 2.6], [18.761, -26.99, 3.2], [18.097, -30.42, 3], [19.115, -27.67, 3.3]], lines: [[6, 1, 2, 5, 3, 7, 4, 0, 6], [1, 0], [1, 5, 4]] },
  // Can Mayor
  { stars: [[6.752, -16.72, -1.4], [6.378, -17.96, 2], [7.14, -26.39, 1.8], [6.977, -28.97, 1.5], [7.402, -29.3, 2.4], [6.338, -30.06, 3]], lines: [[1, 0, 2, 4], [2, 3, 5]] },
  // Erídano, Hidra Macho, Fénix, Grulla, Pavo, Tucán, Cuervo y sueltas
  { stars: [[1.629, -57.24, 0.5], [1.932, -51.6, 3.7], [2.275, -51.5, 3.6], [2.971, -40.3, 2.9], [4.3, -33.8, 3.5]], lines: [[0, 1, 2, 3, 4]] },
  { stars: [[0.429, -77.25, 2.8], [1.98, -61.57, 2.9], [3.787, -74.24, 3.3]], lines: [[0, 1, 2, 0]] },
  { stars: [[22.137, -46.96, 1.7], [22.711, -46.88, 2.1], [21.899, -37.36, 3]], lines: [[2, 0, 1]] },
  { stars: [[12.263, -17.54, 2.6], [12.498, -16.5, 2.9], [12.573, -23.4, 2.6], [12.169, -22.62, 3]], lines: [[0, 1, 2, 3, 0]] },
  { stars: [[20.427, -56.74, 1.9], [22.308, -60.26, 2.9], [0.438, -42.3, 2.4], [22.961, -29.62, 1.2], [4.567, -55.04, 3.3]], lines: [] },
]
/** Por dónde pasa la Vía Láctea. */
const MILKY: [number, number][] = [[5.9, 12], [6.6, -5], [7.3, -22], [8.1, -40], [9.2, -53], [10.6, -60], [12.3, -62.5], [14, -61], [15.6, -53], [16.8, -42], [17.7, -30], [18.4, -17], [18.9, -2], [19.3, 12]]
const TOP = -8
/** Arranca con la Cruz abajo, donde se ve. */
const TURN = 0.85

export function paintSouthSky(g: G, S: number) {
  const r = rng(8)
  const c = S / 2
  const R = S / 2 - 4
  const inner = R * 0.93
  const at = (ra: number, dec: number) => {
    const a = TURN - ((ra - 12.45) / 24) * Math.PI * 2
    const d = ((dec + 90) / (TOP + 90)) * inner
    return { x: c + Math.cos(a) * d, y: c + Math.sin(a) * d }
  }
  const disk = (d: number) => { g.beginPath(); g.arc(c, c, d, 0, 7) }

  g.save()
  disk(R)
  g.fillStyle = '#0d1440'
  g.fill()
  g.clip()
  // La noche, en pinceladas que dan la vuelta al polo.
  const n = 1500
  for (let i = 0; i < n; i++) {
    const a = r() * 6.283
    const d = inner * Math.sqrt(r())
    const x = c + Math.cos(a) * d, y = c + Math.sin(a) * d
    const v = noise(x / (S * 0.09) + 3, y / (S * 0.09))
    dab(g, r, x, y, S * (0.03 + r() * 0.05), S * (0.006 + r() * 0.01), a + 1.57 + (r() - 0.5) * 0.25, v > 0.6 ? '#2a3a92' : v > 0.4 ? '#1a2566' : '#0a0f33', 0.34)
  }
  // Vía Láctea: manchas claras que se abren y se cortan.
  const steps = 26
  for (let k = 0; k < MILKY.length - 1; k++) for (let i = 0; i < steps; i++) {
    const p = at(...MILKY[k]), q = at(...MILKY[k + 1])
    const t = (i + r()) / steps
    const dir = Math.atan2(q.y - p.y, q.x - p.x)
    const off = (r() + r() - 1) * S * 0.052
    const x = lerp(p.x, q.x, t) - Math.sin(dir) * off, y = lerp(p.y, q.y, t) + Math.cos(dir) * off
    // Los sacos oscuros, como el Saco de Carbón junto a la Cruz.
    if (noise(x / (S * 0.03) + 9, y / (S * 0.03)) < 0.36) continue
    const heart = 1 - Math.abs(off) / (S * 0.052)
    dab(g, r, x, y, S * (0.02 + r() * 0.035), S * (0.006 + r() * 0.009), dir + (r() - 0.5) * 0.7, pick(r, ['#8f9ddb', '#6d7dc6', '#b9bfe6', '#a58fae']), 0.12 + heart * 0.24)
  }
  // Las dos Nubes de Magallanes.
  for (const [ra, dec, s] of [[5.39, -69.8, 1], [0.88, -72.8, 0.6]]) {
    const p = at(ra, dec)
    for (let i = 0; i < 34 * s; i++) dab(g, r, p.x + (r() + r() - 1) * S * 0.028 * s, p.y + (r() + r() - 1) * S * 0.02 * s, S * 0.016, S * 0.006, 0.5 + r() * 0.8, pick(r, ['#b9bfe6', '#8f9ddb']), 0.26)
  }
  // Estrellas chicas.
  for (let i = 0; i < 260; i++) {
    const a = r() * 6.283, d = inner * Math.sqrt(r())
    g.globalAlpha = 0.25 + r() * 0.5
    g.fillStyle = r() < 0.25 ? '#e9cf94' : '#d5dcfa'
    g.beginPath()
    g.ellipse(c + Math.cos(a) * d, c + Math.sin(a) * d, S * (0.0007 + r() * 0.0011), S * (0.0007 + r() * 0.0008), r() * 3, 0, 7)
    g.fill()
  }
  // Figuras a pulso: el trazo no llega a tocar la estrella.
  g.lineCap = 'round'
  for (const f of FIGURES) {
    const pts = f.stars.map(([ra, dec]) => at(ra, dec))
    // La Cruz es muy chica en el cielo: va más grande que en la realidad para que se reconozca.
    if (f.main) {
      const mid = at(12.52, -60)
      for (const p of pts) { p.x = mid.x + (p.x - mid.x) * 1.6; p.y = mid.y + (p.y - mid.y) * 1.6 }
    }
    g.strokeStyle = f.main ? '#f2d592' : '#c9b27a'
    for (const l of f.lines) for (let i = 1; i < l.length; i++) {
      const p = pts[l[i - 1]], q = pts[l[i]]
      const len = Math.hypot(q.x - p.x, q.y - p.y)
      const cut = Math.min(0.3, (S * 0.011) / len)
      const bits = Math.max(3, Math.ceil(len / (S * 0.012)))
      for (let k = 0; k < bits; k++) {
        const m = (t: number) => {
          const u = lerp(cut, 1 - cut, t)
          const bow = Math.sin(u * Math.PI) * (noise(p.x, q.y) - 0.5) * len * 0.05
          return [lerp(p.x, q.x, u) + bow, lerp(p.y, q.y, u) + bow] as const
        }
        g.globalAlpha = (f.main ? 0.9 : 0.62) + noise(k * 0.7, p.x) * 0.2
        g.lineWidth = S * (f.main ? 0.0034 : 0.0021) * (0.6 + noise(k * 0.5 + q.x, 2) * 0.9)
        g.beginPath()
        g.moveTo(...m(k / bits))
        g.lineTo(...m((k + 1) / bits))
        g.stroke()
      }
    }
    f.stars.forEach(([, , mag], i) => {
      const size = S * (f.main ? 0.0062 : 0.0052) * clamp(1.15 - mag * 0.2, 0.35, 1.4)
      const { x, y } = pts[i]
      // Un toque de pincel cargado: gota despareja con la luz corrida.
      g.globalAlpha = 1
      g.fillStyle = f.main || mag < 0.7 ? '#f6dfa6' : '#e6e6ee'
      g.beginPath()
      for (let k = 0; k < 11; k++) {
        const a = (k / 11) * Math.PI * 2
        const d = size * (0.78 + noise(k * 1.9, x) * 0.45)
        g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d)
      }
      g.fill()
      g.fillStyle = '#fffaf0'
      g.beginPath()
      g.arc(x - size * 0.2, y - size * 0.25, size * 0.42, 0, 7)
      g.fill()
    })
  }
  g.restore()

  // El aro: pan de oro puesto a mano, con una marca por cada hora.
  g.save()
  g.beginPath()
  g.arc(c, c, R, 0, Math.PI * 2)
  g.arc(c, c, inner, Math.PI * 2, 0, true)
  g.fillStyle = '#a97a34'
  g.fill('evenodd')
  g.clip('evenodd')
  for (let i = 0; i < 620; i++) {
    const a = r() * 6.283, d = lerp(inner, R, r())
    dab(g, r, c + Math.cos(a) * d, c + Math.sin(a) * d, S * (0.014 + r() * 0.03), S * (0.004 + r() * 0.008), a + 1.57 + (r() - 0.5) * 0.3, pick(r, ['#d8ab57', '#8a5f28', '#edcb84', '#bf8f41', '#6b4a24']), 0.45)
  }
  g.strokeStyle = '#1a1c44'
  g.lineCap = 'butt'
  for (let i = 0; i < 96; i++) {
    const a = TURN + (i / 96) * Math.PI * 2 + (r() - 0.5) * 0.006
    const hour = i % 4 === 0
    g.globalAlpha = hour ? 0.9 : 0.55
    g.lineWidth = S * (hour ? 0.0034 : 0.0016) * (0.8 + r() * 0.4)
    g.beginPath()
    g.moveTo(c + Math.cos(a) * inner, c + Math.sin(a) * inner)
    g.lineTo(c + Math.cos(a) * lerp(inner, R, hour ? 0.72 : 0.38), c + Math.sin(a) * lerp(inner, R, hour ? 0.72 : 0.38))
    g.stroke()
  }
  g.restore()
  g.globalAlpha = 1
}
