import { clamp, lerp, rng } from './brush'

const W = 640
const H = 160

/** Ruido suave que se repite cada `period` celdas, para que el mosaico no tenga costura. */
function looping(seed: number, period: number) {
  const r = rng(seed)
  const rows = 24
  const grid = Array.from({ length: period * rows }, () => r())
  const at = (x: number, y: number) => grid[(y % rows) * period + (x % period)]
  return (x: number, y: number) => {
    const xi = Math.floor(x)
    const yi = Math.floor(y)
    const u = (x - xi) ** 2 * (3 - 2 * (x - xi))
    const v = (y - yi) ** 2 * (3 - 2 * (y - yi))
    return lerp(lerp(at(xi, yi), at(xi + 1, yi), u), lerp(at(xi, yi + 1), at(xi + 1, yi + 1), u), v)
  }
}

const cache = new Map<number, string>()

/** Banco de niebla: jirones arriba, densa abajo. Devuelve la imagen como data URL. */
export function fogTile(seed: number) {
  const saved = cache.get(seed)
  if (saved) return saved
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const g = canvas.getContext('2d')!
  const image = g.createImageData(W, H)
  const octaves = [4, 8, 16, 32].map((period, i) => ({ period, sample: looping(seed + i * 17, period), weight: 0.45 ** i / 1.744 }))
  const field = (x: number, y: number) => {
    let n = 0
    for (const o of octaves) n += o.sample((((x + W) % W) / W) * o.period, (Math.max(0, y) / H) * o.period * 0.34) * o.weight
    return n
  }
  for (let y = 0; y < H; y++) {
    const v = y / H
    for (let x = 0; x < W; x++) {
      const n = field(x, y)
      // El borde de la niebla sube y baja según el ruido: jirones arriba, densa abajo.
      const density = clamp((v * 1.25 - 1.3 + n * 1.9) / 0.95)
      const alpha = density * density * (3 - 2 * density) * clamp(v / 0.2)
      // Volumen: se aclara donde la nube mira hacia arriba a la izquierda y se vuelve violeta del otro lado.
      const light = clamp(0.66 + (n - field(x - 14, y - 12)) * 2.3)
      const i = (y * W + x) * 4
      image.data[i] = lerp(176, 255, light)
      image.data[i + 1] = lerp(168, 240, light)
      image.data[i + 2] = lerp(222, 248, light)
      image.data[i + 3] = alpha * 255
    }
  }
  g.putImageData(image, 0, 0)
  const url = canvas.toDataURL()
  cache.set(seed, url)
  return url
}
