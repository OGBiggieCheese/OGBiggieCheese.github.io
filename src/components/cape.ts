/** La tela de la capa de Megumin, fondo del contacto. */
import { rng, type G } from '../scene/brush'

/** De lo hondo del pliegue al lomo, donde pega la luna. */
const TONES = ['#0b0c28', '#10123a', '#161a4a', '#1c215a', '#232a6b', '#2c357e', '#3a4593', '#5360ae']
const GOLD = ['#8a5a1c', '#b67d28', '#d29a38', '#e8b850', '#f6d684']
const TAU = Math.PI * 2

/** Pinceladas de la tela. Se deciden una vez, en coordenadas de la tela (`k` a lo ancho, `v` a lo alto), y se mueven con ella. */
type Stroke = { k: number; v: number; long: number; wide: number; lean: number; tone: string; alpha: number }
/** Qué tan iluminada está la tela: pliegues desparejos que se abren hacia el ruedo. */
const light = (k: number, v: number) => {
  const p = k * 11 + Math.sin(k * 17 + 1) * 0.55 + (v - 0.5) * (0.5 + Math.sin(k * 9) * 0.7)
  const at = p - Math.floor(p)
  // Sube despacio hasta el lomo y cae de golpe en el hueco.
  return (at < 0.68 ? at / 0.68 : (1 - at) / 0.32) * (0.62 + 0.38 * Math.sin(Math.floor(p) * 2.4 + 1) ** 2)
}
const strokes: Stroke[] = (() => {
  const r = rng(14)
  const list: Stroke[] = []
  const lay = (n: number, long: number, wide: number, alpha: number, lift: number) => {
    for (let i = 0; i < n; i++) {
      // Repartidas en grilla corrida: cubren sin amontonarse.
      const k = (i * 0.618034 + r() * 0.02) % 1
      const v = (i + r()) / n
      const t = light(k, v) + lift + (r() - 0.5) * 0.3
      list.push({ k, v: (v * 7.3) % 1.06 - 0.03, long: long * (0.6 + r() * 0.9), wide: wide * (0.6 + r() * 0.8), lean: (r() - 0.5) * 0.012, tone: '', alpha: alpha * (0.75 + r() * 0.25) })
      const s = list[list.length - 1]
      s.tone = TONES[Math.max(0, Math.min(TONES.length - 1, Math.round((light(s.k, s.v) * 0.8 + t * 0.2) * 6.2)))]
    }
  }
  lay(560, 0.18, 0.0155, 0.85, 0)
  lay(480, 0.13, 0.0075, 0.8, 0.08)
  // Marcas de los pelos del pincel: surcos oscuros y filos claros.
  lay(330, 0.13, 0.0021, 0.6, -1.1)
  lay(420, 0.11, 0.0021, 0.65, 1.1)
  return list
})()
/** Toques del ribete: lugar a lo largo, corrimiento a lo ancho, largo, ancho y color. */
const dabs = (() => {
  const r = rng(5)
  return Array.from({ length: 150 }, (_, i) => {
    const o = r()
    return { v: (i + r()) / 150, o, long: 0.022 + r() * 0.04, wide: 0.16 + r() * 0.26, tone: GOLD[Math.max(0, Math.min(4, Math.round(4.2 - o * 4 + (r() - 0.5) * 2.2)))] }
  })
})()

/** `head` y `tail`: por dónde van los dos bordes, en anchos de pantalla. `time` mueve las ondas. */
export function drawCape(g: G, W: number, H: number, head: number, tail: number, time: number) {
  const N = 34
  /** Borde de la tela a una altura: inclinado, con ondas que corren y se agrandan abajo. */
  const edge = (at: number, y: number, phase: number) => {
    const v = y / H
    return at * W + (0.5 - v) * W * 0.24 + Math.sin(v * 5.2 - time * 7 + phase) * W * (0.012 + v * 0.035) + Math.sin(v * 11 - time * 11 + phase * 2) * W * 0.008
  }
  const path = (at: (y: number) => number, first = true, reverse = false) => {
    for (let i = 0; i <= N; i++) {
      const y = ((reverse ? N - i : i) / N) * (H + 40) - 20
      if (!i && first) g.moveTo(at(y), y)
      else g.lineTo(at(y), y)
    }
  }
  const lead = (y: number) => edge(head, y, 0)
  const last = (y: number) => edge(tail, y, 1.7)
  g.clearRect(0, 0, W, H)
  g.save()
  g.beginPath()
  path(last)
  path(lead, false, true)
  g.closePath()
  // Sombra hecha con trazos anchos: el desenfoque del lienzo es muy caro a pantalla completa.
  g.strokeStyle = '#04061a'
  for (let w = 78; w > 0; w -= 5) {
    g.globalAlpha = 0.05
    g.lineWidth = w
    g.stroke()
  }
  g.globalAlpha = 1
  g.fillStyle = TONES[1]
  g.fill()
  g.clip()
  const M = Math.sqrt(W * H)
  /** Un trazo que sigue la caída de la tela. */
  const pull = (at: (y: number) => number, y0: number, y1: number) => {
    g.beginPath()
    for (let i = 0; i <= 5; i++) {
      const y = y0 + ((y1 - y0) * i) / 5
      if (i) g.lineTo(at(y), y)
      else g.moveTo(at(y), y)
    }
    g.stroke()
  }
  for (const s of strokes) {
    const base = tail + (head - tail) * s.k
    // Lo que cae fuera de la pantalla no se pinta.
    if (base > 1.2) continue
    // Cada pliegue ondea a su tiempo; en el borde coincide con el ribete.
    const phase = 1.7 + Math.sin(s.k * TAU * 0.9) * 1.5
    const y = s.v * H, half = (s.long * H) / 2
    g.globalAlpha = s.alpha
    g.strokeStyle = s.tone
    g.lineWidth = s.wide * M
    pull((q) => edge(base, q, phase) + s.lean * (q - y) * 8, y - half, y + half)
  }
  g.globalAlpha = 1
  // Ribete dorado: una base y toques encima, claros hacia afuera.
  const trim = Math.max(14, W * 0.017)
  for (const [side, at] of [[-1, lead], [1, last]] as const) {
    if (side < 0 && head > 1.2) continue
    g.beginPath()
    path((y) => at(y) + side * trim * 0.55)
    g.strokeStyle = GOLD[1]
    g.lineWidth = trim * 1.1
    g.stroke()
    for (const d of dabs) {
      const y = d.v * H, half = (d.long * H) / 2
      g.strokeStyle = d.tone
      g.lineWidth = trim * d.wide
      pull((q) => at(q) + side * trim * (0.08 + d.o * 0.98), y - half, y + half)
    }
    // Costura: puntadas a pulso.
    g.strokeStyle = '#a3abdf'
    for (let i = 0, y = 0; y < H; i++, y += trim * 0.95) {
      g.lineWidth = 1.3 + (i % 3) * 0.35
      const o = 1.55 + ((i * 7) % 5) * 0.035
      pull((q) => at(q) + side * trim * o, y, y + trim * (0.42 + ((i * 3) % 4) * 0.06))
    }
  }
  g.restore()
}
