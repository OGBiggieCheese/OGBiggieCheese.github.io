/** La bandada que cruza el cielo del menú, en fila, cada pájaro en otro momento del aleteo. */
import { clamp, rng, type G } from './brush'

const COUNT = 11
/** Segundos: la primera pasada, cuánto tarda en cruzar y el descanso entre una y otra. */
const FIRST = 2.5
const CROSS = 26
const REST = 14

/** Silueta de golondrina que vuela hacia la derecha. `f`: ala arriba (1) o abajo (-1). */
function bird(g: G, s: number, f: number) {
  const up = -f * s * 0.95
  g.beginPath()
  // Cuerpo y cola ahorquillada.
  g.moveTo(s * 0.62, -s * 0.02)
  g.quadraticCurveTo(s * 0.4, -s * 0.15, s * 0.12, -s * 0.11)
  g.lineTo(-s * 0.42, -s * 0.05)
  g.lineTo(-s * 0.98, -s * 0.2)
  g.lineTo(-s * 0.66, s * 0.02)
  g.lineTo(-s * 0.92, s * 0.17)
  g.lineTo(-s * 0.36, s * 0.08)
  g.quadraticCurveTo(s * 0.3, s * 0.16, s * 0.62, -s * 0.02)
  // Ala de adelante y, más corta, la de atrás.
  g.moveTo(s * 0.32, -s * 0.03)
  g.quadraticCurveTo(s * 0.34, up * 0.62, -s * 0.34, up)
  g.quadraticCurveTo(-s * 0.02, up * 0.42, -s * 0.2, s * 0.02)
  g.closePath()
  g.moveTo(s * 0.34, -s * 0.04)
  g.quadraticCurveTo(s * 0.6, up * 0.5, s * 0.3, up * 0.86)
  g.quadraticCurveTo(s * 0.3, up * 0.4, s * 0.06, -s * 0.02)
  g.closePath()
  g.fill()
}

export class Flock {
  private list = (() => {
    const r = rng(29)
    return Array.from({ length: COUNT }, (_, i) => ({ gap: i * 0.066 + (r() - 0.5) * 0.02, off: (r() - 0.5) * 0.022, phase: i * 0.62 + r() * 0.4, size: 0.75 + r() * 0.4 }))
  })()
  private time = 0
  private dirty = false

  /** Un paso. El lienzo mide W x CH; `H`: alto de la pantalla. */
  draw(g: G, W: number, CH: number, H: number, dt: number) {
    this.time += dt
    const lap = this.time - FIRST
    const t = lap < 0 ? -1 : lap % (CROSS + REST)
    if (this.dirty) g.clearRect(0, 0, W, CH)
    this.dirty = t >= 0 && t <= CROSS
    if (!this.dirty) return
    const tail = COUNT * 0.066
    // En altos de pantalla: la punta entra por la izquierda y la cola sale por la derecha.
    const wide = W / H
    const head = -0.06 + (t / CROSS) * (wide + tail + 0.14)
    for (const b of this.list) {
      const x = head - b.gap
      if (x < -0.08 || x > wide + 0.08) continue
      const q = clamp(x / wide)
      // Suben, planean cerca del rosetón y vuelven a bajar un poco.
      const y = 0.27 - q * 0.25 + Math.sin(q * 5 + 0.6) * 0.02 + b.off
      // Aletean en tandas: unos golpes y un rato de planeo.
      const beat = this.time * 7.5 + b.phase
      const glide = clamp(Math.sin(this.time * 0.8 + b.phase * 0.7) * 2.2 + 0.7)
      const f = Math.sin(beat) * glide + 0.32 * (1 - glide)
      g.save()
      g.translate(x * H, y * H - Math.cos(beat) * H * 0.0016 * glide)
      g.rotate(-0.16)
      g.globalAlpha = 0.5 + b.size * 0.3
      // Plateados: en negro, como en el juego, se perdían contra este azul.
      g.fillStyle = '#b4c1fb'
      bird(g, H * 0.027 * b.size, f)
      g.restore()
    }
  }
}
