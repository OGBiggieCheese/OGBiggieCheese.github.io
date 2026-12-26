/** Lo que se pinta a mano sobre el menú: el título en oro viejo y el marco de la tarjeta señalada. */
import { dab, lerp, noise, pick, rng, type G } from './brush'
import { stroke, type Field } from './oil'

/** Título con pan de oro pincelado: color plano, cerdas a la vista y la sombra rayada a pluma. */
export function paintWord(g: G, word: string, W: number, H: number) {
  const style = getComputedStyle(g.canvas)
  const size = parseFloat(style.fontSize)
  const font = `${style.fontWeight} ${size}px ${style.fontFamily}`
  void document.fonts.load(font, word).then(() => {
    const r = rng(21)
    g.clearRect(0, 0, W, H)
    g.font = font
    const m = g.measureText(word)
    // La misma línea de base que el texto que queda debajo. El lienzo sobra 0.2em de cada lado.
    const x = size * 0.2
    const y = size * 0.4 + (size + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2
    const layer = document.createElement('canvas')
    layer.width = g.canvas.width
    layer.height = g.canvas.height
    const p = layer.getContext('2d')!
    p.setTransform(g.getTransform())
    p.font = font
    p.fillStyle = '#cf9a3e'
    p.fillText(word, x, y)
    p.globalCompositeOperation = 'source-atop'
    const top = y - size * 0.8
    for (let i = 0; i < 900; i++) {
      const px = r() * W, py = lerp(top, y + size * 0.15, r())
      // Más claro donde pega la luz de arriba, pero a manchas: nunca parejo.
      const light = (py - top) / size + (noise(px / (size * 0.3), py / (size * 0.25)) - 0.5) * 0.9
      const tones = light < 0.3 ? ['#f6dd98', '#eac670', '#fbeab8'] : light < 0.72 ? ['#d9a748', '#c48d34', '#e6bb62'] : ['#a56f26', '#bb8430', '#8c5a20']
      dab(p, r, px, py, size * (0.1 + r() * 0.2), size * (0.02 + r() * 0.04), -1.1 + noise(px / size, py / size) * 0.9, pick(r, tones), 0.75)
    }
    // Sombra a pluma en el borde derecho de cada trazo: el texto corrido deja libre ese filo.
    const ink = document.createElement('canvas')
    ink.width = layer.width
    ink.height = layer.height
    const q = ink.getContext('2d')!
    q.setTransform(g.getTransform())
    q.strokeStyle = '#4a2a12'
    for (let i = 0; i < W + H; i += size * 0.035) {
      q.lineWidth = size * (0.006 + r() * 0.01)
      q.beginPath()
      q.moveTo(i, 0)
      q.lineTo(i - H * 0.8, H)
      q.stroke()
    }
    q.globalCompositeOperation = 'destination-out'
    q.font = font
    q.fillText(word, x - size * 0.022, y - size * 0.014)
    p.globalAlpha = 0.85
    p.drawImage(ink, 0, 0, W, H)
    // Sombra corta y dura, como el resto del papel recortado.
    g.fillStyle = 'rgba(8, 9, 40, .75)'
    g.fillText(word, x + size * 0.03, y + size * 0.045)
    g.drawImage(layer, 0, 0, W, H)
  })
}

const mix = (hex: string, to: number, k: number) =>
  `rgb(${[1, 3, 5].map((i) => Math.round(lerp(parseInt(hex.slice(i, i + 2), 16), to, k))).join(' ')})`

/** Marco a brocha: sigue el borde de la tarjeta, que está a `m` del borde del lienzo. */
export function paintFrame(g: G, tone: string, W: number, H: number, m: number, seed: number) {
  const r = rng(seed * 31 + 7)
  const sides: [x: number, y: number, len: number, a: number][] = [
    [m, m, W - m * 2, 0],
    [W - m, m, H - m * 2, Math.PI / 2],
    [W - m, H - m, W - m * 2, Math.PI],
    [m, H - m, H - m * 2, -Math.PI / 2],
  ]
  for (const [tones, wide, alpha] of [
    [[mix(tone, 20, 0.55), mix(tone, 20, 0.4)], 0.95, 0.9],
    [[tone, mix(tone, 20, 0.2), mix(tone, 255, 0.2)], 0.7, 0.9],
    [[mix(tone, 255, 0.45), mix(tone, 255, 0.65)], 0.22, 0.85],
  ] as const) {
    for (const [x, y, len, a] of sides) {
      const field: Field = (px, py) => a + (noise(px / (m * 5), py / (m * 5) + seed) - 0.5) * 0.12
      const step = m * (wide < 0.5 ? 3.4 : 1.5)
      for (let d = -m * 0.4; d < len; d += step * (0.7 + r() * 0.5)) {
        const off = (r() - 0.5) * m * 0.45
        const long = Math.min(m * (3 + r() * 3), len + m * 0.5 - d)
        stroke(g, r, x + Math.cos(a) * d - Math.sin(a) * off, y + Math.sin(a) * d + Math.cos(a) * off, long, m * wide * (0.7 + r() * 0.4), field, tones, alpha)
      }
    }
  }
}
