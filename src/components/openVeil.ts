/** Abre el telón de index.html: brochazos que lo van borrando, desde el nombre hacia los bordes. */
import { clamp, dab, noise, pick, rng } from '../scene/brush'
import { animate } from './wipeKit'

/** El borde húmedo de cada brochazo, que se ve un instante antes de destapar. */
const WET = ['#f6d684', '#d29a38', '#5f7dea', '#c9d6ff', '#2741b4']

export async function openVeil(veil: HTMLCanvasElement) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const g = veil.getContext('2d')!
  const W = veil.width, H = veil.height
  // El telón ya no se apaga solo: a partir de acá lo maneja esto.
  veil.style.animation = 'none'
  veil.style.pointerEvents = 'none'
  const r = rng(29)
  const cx = W / 2, cy = H * 0.46
  const far = Math.hypot(cx, H - cy)
  const unit = Math.max(W, H)
  const strokes = Array.from({ length: 520 }, () => {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * far
    return { a, d, at: (d / far) * 0.76 + r() * 0.14 }
  }).sort((p, q) => p.at - q.at)
  let wet = 0, cut = 0
  /** `lead`: la pintura fresca va un poco por delante de lo que se borra. */
  const brush = (i: number, color: string, alpha: number) => {
    const { a, d } = strokes[i]
    // Cruzadas al radio: giran como el vórtice.
    dab(g, r, cx + Math.cos(a) * d, cy + Math.sin(a) * d, unit * (0.09 + r() * 0.12), unit * (0.025 + r() * 0.04), a + 1.35 + r() * 0.5, color, alpha)
  }
  await animate(1200, (t) => {
    g.globalCompositeOperation = 'source-atop'
    for (; wet < strokes.length && strokes[wet].at <= t + 0.09; wet++) if (wet % 3 === 0) brush(wet, pick(r, WET), 0.8)
    g.globalCompositeOperation = 'destination-out'
    for (; cut < strokes.length && strokes[cut].at <= t; cut++) brush(cut, '#000', 1)
    // Por detrás se limpia parejo: que no queden restos entre cerdas.
    const size = far * 1.3 * clamp((t - 0.22) / 0.78)
    g.fillStyle = '#000'
    g.beginPath()
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2
      const R = size * (0.8 + 0.2 * noise(9 + Math.cos(a) * 2.6 + t, 9 + Math.sin(a) * 2.6))
      g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R)
    }
    g.fill()
    g.globalCompositeOperation = 'source-over'
  })
}
