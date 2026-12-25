/** Vuelta al menú: la capa de Megumin barre la pantalla. */
import { rng, type G } from '../scene/brush'
import { animate, nextFrame, wait } from './wipeKit'

const CLOTH = ['#14163a', '#1b1e4c', '#23285f', '#191b44']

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
  g.fillStyle = CLOTH[0]
  g.fill()
  g.clip()
  // Pliegues: franjas desparejas que siguen la onda del borde.
  const r = rng(14)
  const folds = 17
  for (let i = 0; i < folds; i++) {
    const k = (i + r() * 0.7) / folds
    const wide = (0.012 + r() * 0.05) * W
    const phase = k * 4.5 + r()
    const at = (y: number) => edge(tail + (head - tail) * k, y, phase)
    g.beginPath()
    path(at)
    path((y) => at(y) + wide * (0.35 + (y / H) * 1.1), false, true)
    g.closePath()
    g.globalAlpha = 0.75
    g.fillStyle = CLOTH[1 + Math.floor(r() * 3)]
    g.fill()
    g.globalAlpha = 0.5
    g.strokeStyle = r() < 0.5 ? '#3a4390' : '#0b0c26'
    g.lineWidth = 1 + r() * 3
    g.beginPath()
    path(at)
    g.stroke()
  }
  g.globalAlpha = 1
  // Ribete dorado en los dos bordes, con su costura.
  const trim = Math.max(14, W * 0.017)
  for (const [side, at] of [[-1, lead], [1, last]] as const) {
    for (const [o, w, color] of [[0.5, 1, '#c8922f'], [0.32, 0.5, '#eec465'], [1.05, 0.12, '#7d5518']] as const) {
      g.beginPath()
      path((y) => at(y) + side * trim * o)
      g.strokeStyle = color
      g.lineWidth = trim * w
      g.stroke()
    }
    g.setLineDash([trim * 0.4, trim * 0.35])
    g.beginPath()
    path((y) => at(y) + side * trim * 1.45)
    g.strokeStyle = '#8f98d8'
    g.lineWidth = 1.2
    g.stroke()
    g.setLineDash([])
  }
  g.restore()
}

export async function capeWipe(g: G, W: number, H: number, swap: () => void) {
  // Entra con impulso y se frena apenas tapando todo; después el resto de la tela sigue de largo.
  await animate(520, (t) => drawCape(g, W, H, -0.25 + 1.5 * (1 - (1 - t) ** 1.7), -0.35, t * 0.52))
  swap()
  await wait(60)
  await nextFrame()
  await animate(620, (t) => drawCape(g, W, H, 1.3, -0.3 + 1.55 * t ** 1.6, 0.52 + t * 0.62))
  g.clearRect(0, 0, W, H)
}
