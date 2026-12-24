import { useEffect, useRef } from 'react'

const COLS = 26
const FOLDS = 9
const STARS = [[0.12, 0.8], [0.27, 0.9], [0.38, 0.68], [0.52, 0.88], [0.66, 0.72], [0.78, 0.9], [0.9, 0.76]]

type P = [number, number]

/** Punto de la tela: `u` de izquierda a derecha, `v` de los hombros al ruedo. */
function cloth(u: number, v: number, t: number): P {
  const spread = v ** 1.8
  const wind = v * v
  const gust = 1 + 0.35 * Math.sin(t * 0.7)
  const x = 112 + 96 * u + spread * (-190 + 300 * u)
  const y = 150 + 8 * Math.sin(Math.PI * u) + v * (292 + 52 * Math.sin(Math.PI * (0.25 + u * 0.6)))
  return [
    x + wind * gust * (9 * Math.sin(u * 8 - t * 2.1 + v * 2) - 12),
    y + wind * gust * (15 * Math.cos(u * 11 - t * 2.4 + v * 2) - 26 * (1 - u)),
  ]
}

const path = (pts: P[]) => 'M' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L')
const down = (u: number, t: number, from = 0, to = 1) =>
  Array.from({ length: 13 }, (_, i) => cloth(u, from + ((to - from) * i) / 12, t))
const across = (v: number, t: number) => Array.from({ length: COLS + 1 }, (_, i) => cloth(i / COLS, v, t))

/** Capa que ondea: la tela se recalcula en cada cuadro mientras el menú está a la vista. */
export function Cape({ active }: { active: boolean }) {
  const svg = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const el = svg.current!
    const get = (s: string) => el.querySelector<SVGPathElement>(`[data-p="${s}"]`)!
    const folds = [...el.querySelectorAll<SVGPathElement>('[data-fold]')]
    const stars = [...el.querySelectorAll<SVGPathElement>('[data-star]')]

    const draw = (t: number) => {
      const outline = path([...down(0, t), ...across(1, t), ...down(1, t).reverse()]) + 'Z'
      get('body').setAttribute('d', outline)
      // El forro asoma por debajo, con la onda corrida.
      get('lining').setAttribute('d', path([...down(0.03, t), ...across(1, t + 0.9).map(([x, y]): P => [x * 0.94 + 9, y + 13]), ...down(0.97, t).reverse()]) + 'Z')
      get('trim').setAttribute('d', path([...down(0, t, 0.1), ...across(1, t), ...down(1, t, 0.1).reverse()]))
      get('inner').setAttribute('d', path(across(0.93, t)))
      folds.forEach((f, i) => {
        const u = (i + 0.35) / FOLDS
        const w = 0.028 + 0.02 * Math.sin(t * 1.3 + i * 1.7)
        f.setAttribute('d', path([...down(u, t, 0.12, 0.99), ...down(u + w + 0.02, t, 0.12, 0.99).reverse()]) + 'Z')
      })
      stars.forEach((s, i) => {
        const [x, y] = cloth(STARS[i][0], STARS[i][1], t)
        s.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`)
      })
    }

    draw(0)
    if (!active || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    const start = performance.now()
    const frame = (now: number) => {
      draw((now - start) / 1000)
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [active])

  return (
    <svg ref={svg} viewBox="0 0 320 650">
      <defs>
        <linearGradient id="cape" gradientUnits="userSpaceOnUse" x1="200" y1="150" x2="60" y2="500">
          <stop offset="0" stopColor="#23307f" />
          <stop offset=".5" stopColor="#2f3fae" />
          <stop offset="1" stopColor="#1f7fa8" />
        </linearGradient>
      </defs>
      <path data-p="lining" fill="#a9b6f2" />
      <path data-p="body" fill="url(#cape)" />
      {Array.from({ length: FOLDS }, (_, i) => (
        <path key={i} data-fold="" fill={i % 2 ? '#5f8ff0' : '#131a55'} opacity={i % 2 ? 0.4 : 0.6} />
      ))}
      <path data-p="inner" fill="none" stroke="#c9d6ff" strokeWidth="1.500" strokeDasharray="7 5" opacity=".75" />
      <path data-p="trim" fill="none" stroke="#eef1ff" strokeWidth="4.500" strokeLinejoin="round" />
      {STARS.map((_, i) => (
        <path key={i} data-star="" d="M0-8L2-2 8 0 2 2 0 8-2 2-8 0-2-2z" fill="#eef1ff" opacity=".85" />
      ))}
    </svg>
  )
}
