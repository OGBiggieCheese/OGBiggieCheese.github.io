/** Lo que se mueve en Proyectos, siempre detrás del árbol: el aire alrededor de la copa, las estrellas y la luz del piso. */
import { lerp, noise, type G } from './brush'
import { current, type Field } from './oil'
import { Stars, Wind } from './wind'

/** El aire del salón gira alrededor de la copa, y a los costados se enrosca en remolinos. */
export function hallWind(cx: number, floor: number, u: number): Field {
  const crown = floor - u * 46
  const eyes = [{ x: cx, y: crown, r: u * 34, dir: 1 as const }]
  for (let y = crown - u * 8, side = 1; y > -u * 20; y -= u * 44, side = -side) {
    eyes.push({ x: cx - side * u * 66, y, r: u * 20, dir: 1 }, { x: cx + side * u * 72, y: y + u * 22, r: u * 17, dir: 1 })
    if (y < crown - u * 30) eyes.push({ x: cx + side * u * 24, y, r: u * 20, dir: 1 })
  }
  return current((x, y) => (noise(x / (u * 30), y / (u * 22)) - 0.5) * 1.6, eyes)
}

export function hallStars(cx: number, floor: number, u: number) {
  const list: { x: number; y: number; s: number }[] = []
  for (const [dx, dy, s] of [[-41, -36, 5], [40, -44, 6], [-84, -4, 4.5], [88, 6, 5], [-20, -48, 3.4], [63, -14, 3.6]]) {
    for (let y = floor - u * 46 + dy * u; y > -u * 10; y -= u * 96) list.push({ x: cx + dx * u, y, s: s * u })
  }
  return list
}

export function hallSky(W: number, H: number, cx: number, floor: number, u: number) {
  const sky = floor - u * 9
  const wind = new Wind({
    n: Math.min(300, Math.round((W * sky) / (u * u * 60))),
    u,
    field: hallWind(cx, floor, u),
    spot: (r) => ({ x: r() * W, y: r() * sky }),
    out: (p) => p.y > sky || p.y < -u * 12,
    tones: (p) => (Math.hypot(p.x - cx, p.y - floor + u * 46) < u * 46 ? ['#5b74ea', '#8ea2ff', '#4358cc'] : ['#3a4cb8', '#5468d8', '#2c3b98']),
    alpha: 0.45,
  })
  // La luz de las raíces se derrama hacia adelante, más ancha y rápida cuanto más cerca.
  const depth = (y: number) => Math.min(1, Math.max(0, (y - floor) / (u * 24)))
  const light = new Wind({
    n: 70,
    u,
    field: (x, y) => Math.atan2(y - floor + u * 8, (x - cx) * 0.75),
    spot: (r) => ({ x: cx + (r() - 0.5) * Math.min(W, u * 190), y: floor + u * lerp(1, 13, r() ** 1.5) }),
    // Salen de la pantalla: no se apagan a mitad de camino.
    out: (p) => p.y > H + u * 3 || p.x < -u * 3 || p.x > W + u * 3,
    life: 40,
    tones: () => ['#f7f4ea', '#dfe5ff', '#b3c0f6'],
    near: (p) => lerp(0.5, 2, depth(p.y)),
    alpha: 0.5,
  })
  const stars = new Stars(hallStars(cx, floor, u), ['#5468d8', '#7f92f0', '#c9a65a'])
  return (g: G, dt: number, time: number) => {
    g.clearRect(0, 0, W, H)
    wind.draw(g, dt)
    light.draw(g, dt)
    stars.draw(g, time)
  }
}
