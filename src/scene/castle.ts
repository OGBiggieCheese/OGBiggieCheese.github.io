/** Ciclo de la portada: las raíces se ponen doradas; cuando se blanquean, se arma un castillo de partículas. */
import { castle } from './silver'
import { clamp, lerp, rng, type G } from './brush'

/** Duración del ciclo y sus momentos, en segundos. */
const PERIOD = 50
const BUILD = 30
const BREAK = 42
const SPAN = 5

const smooth = (t: number) => t * t * (3 - 2 * t)

/** Cuánto oro tienen las raíces en este momento del ciclo (0 a 1). */
export function goldAt(time: number) {
  const t = time % PERIOD
  // Espera a que se haya visto la portada y cambia despacio: de golpe parecía una falla.
  return smooth(clamp((t - 10) / 8)) * (1 - smooth(clamp((t - 22) / 8)))
}

/** Copia dorada del vórtice; se superpone con más o menos opacidad. */
export function paintGilt(g: G, source: HTMLCanvasElement, W: number, H: number) {
  g.drawImage(source, 0, 0, W, H)
  g.globalCompositeOperation = 'color'
  g.fillStyle = '#eda631'
  g.fillRect(0, 0, W, H)
  g.globalCompositeOperation = 'soft-light'
  g.fillStyle = '#ffdf9a'
  g.fillRect(0, 0, W, H)
  // El tinte llena todo el lienzo: se recorta con la forma original.
  g.globalCompositeOperation = 'destination-in'
  g.drawImage(source, 0, 0, W, H)
  g.globalCompositeOperation = 'source-over'
}

type Grain = { x: number; y: number; fromX: number; fromY: number; at: number; s: number; color: string }

export class Castle {
  private grains: Grain[] = []
  private image: HTMLCanvasElement
  private clean = false
  private w: number
  private h: number

  /** `s`: ancho del castillo. El lienzo mide w x h y la base queda cerca del borde de abajo. */
  constructor(w: number, h: number, s: number) {
    this.w = w
    this.h = h
    const c = (this.image = document.createElement('canvas'))
    c.width = Math.round(w)
    c.height = Math.round(h)
    const g = c.getContext('2d', { willReadFrequently: true })!
    castle(g, w / 2, h * 0.88, s)
    // Se enfría hacia abajo para que se funda con la ciudad.
    const cool = g.createLinearGradient(0, h * 0.2, 0, h)
    cool.addColorStop(0, 'rgba(190,205,255,.12)')
    cool.addColorStop(1, 'rgba(64,82,190,.72)')
    g.globalCompositeOperation = 'source-atop'
    g.fillStyle = cool
    g.fillRect(0, 0, w, h)
    // La base se pierde en la niebla.
    const mist = g.createLinearGradient(0, h * 0.72, 0, h * 0.94)
    mist.addColorStop(0, 'rgba(0,0,0,0)')
    mist.addColorStop(1, '#000')
    g.globalCompositeOperation = 'destination-out'
    g.fillStyle = mist
    g.fillRect(0, h * 0.72, w, h)

    const { data } = g.getImageData(0, 0, c.width, c.height)
    const r = rng(8)
    for (let tries = 0; tries < 40000 && this.grains.length < 2400; tries++) {
      const x = Math.floor(r() * c.width)
      const y = Math.floor(r() * c.height)
      const i = (y * c.width + x) * 4
      if (data[i + 3] < 150) continue
      const a = r() * Math.PI * 2
      const far = h * (0.12 + r() * 0.5)
      this.grains.push({
        x, y,
        fromX: x + Math.cos(a) * far, fromY: y + Math.sin(a) * far * 0.6 - h * 0.12,
        // Crece desde la base hacia las puntas.
        at: (1 - y / h) * 0.5 + r() * 0.16,
        s: 1 + r() * 2.2,
        color: r() < 0.12 ? '#ffe2a0' : `rgb(${data[i]},${data[i + 1]},${data[i + 2]})`,
      })
    }
  }

  /** Devuelve cuánto se ve (0 a 1), para apagar la ciudad de atrás. */
  draw(g: G, time: number) {
    const t = time % PERIOD
    const p = Math.min(clamp((t - BUILD) / SPAN), 1 - clamp((t - BREAK) / SPAN))
    if (p === 0) {
      if (!this.clean) g.clearRect(0, 0, this.w, this.h)
      this.clean = true
      return 0
    }
    this.clean = false
    g.clearRect(0, 0, this.w, this.h)
    g.globalAlpha = smooth(clamp((p - 0.62) / 0.38)) * 0.94
    g.drawImage(this.image, 0, 0, this.w, this.h)
    const leaving = t > BREAK
    for (const q of this.grains) {
      const k = clamp((p - q.at) / 0.34)
      if (k === 0) continue
      const e = 1 - (1 - k) ** 3
      const swirl = (1 - e) * 2.4 * (leaving ? -1 : 1)
      const dx = (q.fromX - q.x) * (1 - e), dy = (q.fromY - q.y) * (1 - e)
      g.globalAlpha = Math.min(1, k * 2.5) * lerp(0.95, 0.35 + 0.35 * Math.sin(time * 2 + q.x), e)
      g.fillStyle = q.color
      g.fillRect(q.x + dx * Math.cos(swirl) - dy * Math.sin(swirl), q.y + dx * Math.sin(swirl) + dy * Math.cos(swirl), q.s, q.s)
    }
    g.globalAlpha = 1
    return smooth(p)
  }
}
