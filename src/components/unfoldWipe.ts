/** Entrada a Perfil: un plano doblado cae sobre el menú, se despliega y queda siendo el fondo de la página. */
import { clamp, dab, lerp, rng, type G } from '../scene/brush'
import { folds, sheet, sheetBack, sheetCover } from '../scene/mapSheet'
import { TALL } from './useTall'
import { animate, nextFrame, wait, type Point } from './wipeKit'

const OPEN = 1350
const part = (ms: number, from: number, to: number) => clamp((ms - from) / (to - from))

/** Cae, pasa apenas de largo y se asienta: el papel tiene resorte. */
const settle = (t: number) => {
  if (t < 0.78) {
    const k = t / 0.78
    return k * k * (3 - 2 * k)
  }
  return 1 - Math.sin(((t - 0.78) / 0.22) * Math.PI) * 0.045
}

type Side = { img: HTMLCanvasElement; x: number; y: number }
/** Hoja que gira sobre un pliegue. `turn`: 0 apoyada del otro lado, 1 abierta en su lugar. */
function flap(g: G, W: number, H: number, box: { x: number; y: number; w: number; h: number }, hinge: 'left' | 'right' | 'top', turn: number, front: Side, back: Side) {
  const a = turn * Math.PI
  const cos = Math.cos(a), sin = Math.sin(a)
  const flat = hinge === 'top'
  const size = flat ? box.h : box.w
  const dir = hinge === 'right' ? -1 : 1
  const root = hinge === 'left' ? box.x : hinge === 'right' ? box.x + box.w : box.y
  const N = 26
  const showing = cos > 0 ? back : front
  const [cx, cy] = [W / 2, H / 2]
  // Lo de más lejos primero: así las tiras se solapan bien.
  for (let i = 0; i < N; i++) {
    const d0 = (i / N) * size, d1 = ((i + 1) / N) * size
    // El papel no gira rígido: se arquea.
    const curl = (d: number) => 1 + Math.sin((d / size) * Math.PI) * sin * 0.14
    const at = (d: number) => {
      const k = 1 + (sin * d * curl(d) * 0.42) / Math.max(W, H)
      const p = root - dir * cos * d
      return { p: (flat ? cy : cx) + (p - (flat ? cy : cx)) * k, k }
    }
    const A = at(d0), B = at(d1)
    const lo = Math.min(A.p, B.p), thick = Math.abs(A.p - B.p) + 0.8
    const k = (A.k + B.k) / 2
    const strip = size / N
    // El dorso se ve desde el otro lado: su orden es el inverso.
    const s = dir > 0 === (showing === front) ? d0 : size - d1
    const shade = sin * (0.12 + 0.2 * (1 - i / N))
    if (flat) {
      const x = cx + (box.x - cx) * k
      g.drawImage(showing.img, showing.x, showing.y + s, box.w, strip, x, lo, box.w * k, thick)
      g.fillStyle = `rgba(10,14,34,${shade})`
      g.fillRect(x, lo, box.w * k, thick)
    } else {
      const y = cy + (box.y - cy) * k
      g.drawImage(showing.img, showing.x + s, showing.y, strip, box.h, lo, y, thick, box.h * k)
      g.fillStyle = `rgba(10,14,34,${shade})`
      g.fillRect(lo, y, thick, box.h * k)
    }
  }
}

/** Prepara la hoja y devuelve cómo se ve a los `ms` milisegundos. */
export function unfolding(g: G, W: number, H: number, from: Point, tall: boolean) {
  const { cols } = folds(tall)
  const w = W / cols, h = H / 2
  const page = sheet(W, H, tall)
  const back: Side = { img: sheetBack(w, h), x: 0, y: 0 }
  const cover: Side = { img: sheetCover(w, h, 'Perfil'), x: 0, y: 0 }
  const first = tall ? 0 : 1
  const cell = (i: number) => ({ x: i * w, y: 0, w, h })
  const face = (i: number): Side => ({ img: page, x: i * w, y: 0 })
  const lay = (i: number, side: Side) => g.drawImage(side.img, side.x, side.y, w, h, i * w, 0, w + 0.5, h)
  const shadow = (x: number, y: number, ww: number, hh: number, a: number) => {
    g.save()
    g.shadowColor = `rgba(3,5,18,${a})`
    g.shadowBlur = Math.min(W, H) * 0.05
    g.shadowOffsetY = Math.min(W, H) * 0.02
    g.fillStyle = '#0b0f24'
    g.fillRect(x, y, ww, hh)
    g.restore()
  }

  return (ms: number) => {
    g.clearRect(0, 0, W, H)
    // 1. El plano doblado vuela desde el clic y golpea la mesa.
    const fly = part(ms, 0, 320)
    if (fly < 1) {
      const e = 1 - (1 - fly) ** 2.6
      const lift = Math.sin(fly * Math.PI)
      const k = lerp(0.3, 1, e) * (1 + lift * 0.1)
      g.save()
      g.translate(lerp(from.x, (first + 0.5) * w, e), lerp(from.y, h / 2, e))
      g.rotate((1 - e) * -0.55)
      g.scale(k, k)
      shadow(-w / 2, -h / 2, w, h, 0.4 + lift * 0.4)
      g.drawImage(cover.img, -w / 2, -h / 2, w, h)
      g.restore()
      return
    }
    // 2. Se abre como un libro; 3. salen las puntas; 4. cae la mitad de abajo, que estaba plegada atrás.
    const book = settle(part(ms, 300, 620))
    const ends = settle(part(ms, 560, 900))
    const late = settle(part(ms, 620, 960))
    const drop = settle(part(ms + (tall ? 290 : 0), 860, 1290))
    const right = tall ? 1 : 2
    const opened = book > 0.5
    shadow(first * w, 0, w * (opened ? 2 : 1), h, 0.6)
    if (drop > 0) {
      if (drop > 0.02) shadow(0, h * 0.8, W, h * 0.2 + h * Math.max(0, -Math.cos((0.5 + drop / 2) * Math.PI)) * 0.98, 0.6)
      flap(g, W, H, { x: 0, y: h, w: W, h }, 'top', 0.5 + drop / 2, { img: page, x: 0, y: h }, { img: page, x: 0, y: h })
    }
    lay(first, face(first))
    if (book >= 1 || opened) lay(right, face(right))
    if (tall) {
      if (book < 1) flap(g, W, H, cell(right), 'left', book, face(right), cover)
      return
    }
    // La punta izquierda descansa sobre el centro hasta que le toca abrirse.
    flap(g, W, H, cell(0), 'right', ends, face(0), back)
    if (book < 1) flap(g, W, H, cell(right), 'left', book, back, cover)
    else flap(g, W, H, cell(3), 'left', late, face(3), back)
  }
}

export async function unfoldWipe(g: G, W: number, H: number, from: Point, swap: () => void) {
  const tall = matchMedia(TALL).matches
  const draw = unfolding(g, W, H, from, tall)
  // En vertical hay un doblez menos.
  const ms = tall ? OPEN - 290 : OPEN
  await animate(ms, (t) => draw(t * ms))
  swap()
  await wait(60)
  await nextFrame()
  // El plano de la página es el mismo y está en el mismo lugar. La hoja se quema
  // desde los bordes: afuera aparece la mesa oscura y al medio no se nota el cambio.
  const r = rng(52)
  const near = Math.min(W, H) / 2
  const burns = Array.from({ length: 900 }, () => {
    const x = r() * W, y = r() * H
    const edge = Math.min(x, W - x, y, H - y) / near
    return { x, y, at: clamp(edge * 0.72 + r() * 0.16), a: r() * 6.3 }
  }).sort((a, b) => a.at - b.at)
  const big = Math.max(W, H)
  let next = 0
  await animate(720, (t) => {
    g.globalCompositeOperation = 'destination-out'
    for (; next < burns.length && burns[next].at <= t; next++) {
      const b = burns[next]
      dab(g, r, b.x, b.y, big * (0.05 + r() * 0.08), big * (0.025 + r() * 0.03), b.a, '#000', 1)
    }
    g.globalCompositeOperation = 'source-over'
  })
  g.clearRect(0, 0, W, H)
}
