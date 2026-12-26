/** La imagen que se ve al compartir el enlace: la portada, con nombre y oficio. */
import '@fontsource/cinzel-decorative/700.css'
import '@fontsource-variable/eb-garamond'
import { dab, rng, type G } from '../src/scene/brush'
import { paintGilt } from '../src/scene/castle'
import { Live } from '../src/scene/live'
import { HOLE, paintCity, paintHole, paintSky, paintVortex } from '../src/scene/title'

const W = 1200
const H = 630
const GOLD = '#f0c96f'
const DISPLAY = "'Cinzel Decorative'"
const SERIF = "'EB Garamond Variable'"
/** El mismo remolino que separa nombre y apellido en la portada (ver Icon.tsx). */
const SWIRL = [
  [7, 'M50 53c-5 2-9-3-7-8 3-7 13-8 18-1 7 10 0 24-13 25-17 1-28-15-23-31C31 20 50 12 67 20c10 5 17 13 20 23'],
  [3.5, 'M12 58c5 21 24 33 44 29 16-3 27-14 31-28M87 43c3-9 1-18-6-24M12 58C9 46 11 35 17 26'],
] as const

const g = document.querySelector('canvas')!.getContext('2d')!

/** Pinta en un lienzo aparte y devuelve el lienzo, para apoyarlo donde haga falta. */
function apart(w: number, h: number, paint: (g: G) => void) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  paint(c.getContext('2d')!)
  return c
}

/** Mancha oscura y suave detrás del texto, para que se lea también en miniatura. */
function shade(x: number, y: number, rx: number, ry: number, alpha: number) {
  g.save()
  g.translate(x, y)
  g.scale(rx, ry)
  const f = g.createRadialGradient(0, 0, 0, 0, 0, 1)
  f.addColorStop(0, `rgba(8,13,72,${alpha})`)
  f.addColorStop(0.55, `rgba(8,13,72,${alpha * 0.7})`)
  f.addColorStop(1, 'rgba(8,13,72,0)')
  g.fillStyle = f
  g.fillRect(-1, -1, 2, 2)
  g.restore()
}

function background() {
  paintSky(g, W, H, H)
  const vortex = apart(W, H, (c) => paintVortex(c, W, H))
  g.drawImage(vortex, 0, 0)
  // El oro de la portada, en su momento más encendido.
  g.globalAlpha = 0.9
  g.drawImage(apart(W, H, (c) => paintGilt(c, vortex, W, H)), 0, 0)
  g.globalAlpha = 1
  g.drawImage(apart(W, H, (c) => new Live(W, H).draw(c, 0, 1, 0)), 0, 0)
  const size = Math.round(H * HOLE.r * 2)
  g.drawImage(apart(size, size, (c) => paintHole(c, size)), W / 2 - size / 2, H * HOLE.y - size / 2)
  // La ciudad va más abajo que en la portada: le deja el medio al texto.
  g.drawImage(apart(W, Math.round(H * 0.46), (c) => paintCity(c, W, H * 0.46, H)), 0, H * 0.635)
  const mist = g.createLinearGradient(0, H * 0.8, 0, H)
  mist.addColorStop(0, 'rgba(88,88,148,0)')
  mist.addColorStop(1, 'rgba(62,60,124,.85)')
  g.fillStyle = mist
  g.fillRect(0, H * 0.8, W, H * 0.2)
}

function name(y: number) {
  const size = 96
  g.font = `700 ${size}px ${DISPLAY}`
  g.letterSpacing = '-3px'
  g.textAlign = 'left'
  g.textBaseline = 'middle'
  const gap = 14
  const mark = size * 1.3
  const first = g.measureText('Manuel').width
  const last = g.measureText('Casimiro').width
  const total = first + last + mark + gap * 2
  const k = Math.min(1, 1090 / total)
  g.save()
  g.translate(W / 2, y)
  g.scale(k, k)
  g.shadowColor = 'rgba(6,10,70,.95)'
  g.shadowBlur = 34
  g.shadowOffsetY = 4
  g.fillStyle = '#fff'
  const left = -total / 2
  // Dos pasadas: la sombra queda más densa.
  for (let i = 0; i < 2; i++) {
    g.fillText('Manuel', left, 0)
    g.fillText('Casimiro', left + first + mark + gap * 2, 0)
  }
  g.translate(left + first + gap, -mark / 2)
  g.scale(mark / 100, mark / 100)
  g.strokeStyle = '#fff'
  g.lineCap = 'round'
  for (const [width, d] of SWIRL) {
    g.lineWidth = width
    g.stroke(new Path2D(d))
  }
  g.restore()
}

function words(text: string, y: number, font: string, color: string, spacing: number) {
  g.save()
  g.font = font
  g.letterSpacing = `${spacing}px`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.shadowColor = 'rgba(6,10,60,.95)'
  g.shadowBlur = 14
  g.shadowOffsetY = 2
  g.fillStyle = color
  // El espaciado agrega un hueco al final: se compensa para que quede al centro.
  g.fillText(text, W / 2 + spacing / 2, y)
  g.fillText(text, W / 2 + spacing / 2, y)
  g.restore()
}

/** Filete dorado a pincel a cada lado de un rombo. */
function divider(y: number) {
  const r = rng(12)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 46; i++) {
      const t = i / 45
      dab(g, r, W / 2 + side * (24 + t * 240), y + (r() - 0.5), 16, 3.4 * (1 - t) + 0.6, 0, GOLD, 0.95 * (1 - t * 0.75))
    }
  }
  g.save()
  g.translate(W / 2, y)
  g.rotate(Math.PI / 4)
  g.fillStyle = GOLD
  g.fillRect(-6, -6, 12, 12)
  g.restore()
}

/** Marco fino doble, como el de las tarjetas del juego. */
function frame() {
  g.strokeStyle = GOLD
  for (const [inset, width, alpha] of [[18, 2.5, 0.85], [26, 1, 0.55]]) {
    g.globalAlpha = alpha
    g.lineWidth = width
    g.strokeRect(inset, inset, W - inset * 2, H - inset * 2)
  }
  g.globalAlpha = 1
  g.fillStyle = GOLD
  for (const x of [22, W - 22]) {
    for (const y of [22, H - 22]) {
      g.save()
      g.translate(x, y)
      g.rotate(Math.PI / 4)
      g.fillRect(-7, -7, 14, 14)
      g.restore()
    }
  }
}

await Promise.all([`700 96px ${DISPLAY}`, `600 40px ${SERIF}`].map((f) => document.fonts.load(f)))
background()
shade(W / 2, 330, 640, 175, 0.82)
name(284)
divider(358)
words('Full Stack & Game Developer', 405, `600 46px ${SERIF}`, '#fff', 1)
words('REACT · ANGULAR · NODE · GODOT', 455, `600 24px ${SERIF}`, GOLD, 4)
frame()
