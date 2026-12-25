/** La bandada que cruza el cielo del menú, en fila, cada pájaro en otro momento del aleteo. */
import { clamp, lerp, rng, type G } from './brush'

const COUNT = 11
/** Segundos: la primera pasada, cuánto tarda en cruzar y el descanso entre una y otra. */
const FIRST = 2.5
const CROSS = 26
const REST = 14

/**
 * Silueta de golondrina que vuela hacia la derecha. `f`: ala arriba (1) o abajo (-1).
 * Cada parte se rellena por separado: juntas, donde el ala pisa el cuerpo se anulaban y quedaba un hueco.
 */
export function bird(g: G, s: number, f: number) {
  // Vistas un poco desde arriba: la de adelante cae y la de atrás sube, así nunca se aplanan las dos a la vez.
  const near = (0.34 - f * 0.78) * s
  const far = (-0.42 - f * 0.55) * s
  // Ala de atrás.
  g.beginPath()
  g.moveTo(s * 0.36, 0)
  g.quadraticCurveTo(s * 0.5, far * 0.55, s * 0.12, far)
  g.quadraticCurveTo(s * 0.16, far * 0.4, -s * 0.02, 0)
  g.fill()
  // Cuerpo y cola ahorquillada.
  g.beginPath()
  g.moveTo(s * 0.62, -s * 0.02)
  g.quadraticCurveTo(s * 0.4, -s * 0.15, s * 0.12, -s * 0.11)
  g.lineTo(-s * 0.42, -s * 0.05)
  g.lineTo(-s * 0.98, -s * 0.2)
  g.lineTo(-s * 0.66, s * 0.02)
  g.lineTo(-s * 0.92, s * 0.17)
  g.lineTo(-s * 0.36, s * 0.08)
  g.quadraticCurveTo(s * 0.3, s * 0.16, s * 0.62, -s * 0.02)
  g.fill()
  // Ala de adelante, que nace adentro del cuerpo.
  g.beginPath()
  g.moveTo(s * 0.34, 0)
  g.quadraticCurveTo(s * 0.3, near * 0.66, -s * 0.36, near)
  g.quadraticCurveTo(-s * 0.04, near * 0.45, -s * 0.18, 0)
  g.fill()
}

/** Más lejos, más azul. Color entero y no transparencia, para que no se noten las partes encimadas. */
const tone = (size: number) => {
  const t = clamp((size - 0.75) / 0.4)
  return `rgb(${Math.round(lerp(112, 164, t))} ${Math.round(lerp(126, 178, t))} ${Math.round(lerp(208, 240, t))})`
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
      // Suben, planean cerca del disco y vuelven a bajar un poco.
      const y = 0.27 - q * 0.25 + Math.sin(q * 5 + 0.6) * 0.02 + b.off
      // Aletean en tandas: unos golpes y un rato de planeo.
      const beat = this.time * 7.5 + b.phase
      const glide = clamp(Math.sin(this.time * 0.8 + b.phase * 0.7) * 2.2 + 0.7)
      const f = Math.sin(beat) * glide + 0.32 * (1 - glide)
      g.save()
      g.translate(x * H, y * H - Math.cos(beat) * H * 0.0016 * glide)
      g.rotate(-0.16)
      // Plateados: en negro, como en el juego, se perdían contra este azul.
      g.fillStyle = tone(b.size)
      bird(g, H * 0.027 * b.size, f)
      g.restore()
    }
  }
}
