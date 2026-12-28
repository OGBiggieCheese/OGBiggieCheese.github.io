import { dab, pick, rng, type G, type Rng } from './brush'

/** Pinta una vez el fondo de los botones redondos y lo deja en variables de CSS, para no usar cajas planas. */
function paint(w: number, h: number, seed: number, draw: (g: G, r: Rng) => void) {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h })
  draw(c.getContext('2d')!, rng(seed))
  return `url(${c.toDataURL()})`
}

/** Mancha redonda de pintura oscura, con algún toque dorado en el borde. */
const blob = (seed: number) =>
  paint(96, 96, seed, (g, r) => {
    for (let i = 0; i < 60; i++) {
      const a = r() * 6.28
      const d = r() * 22
      dab(g, r, 48 + Math.cos(a) * d, 48 + Math.sin(a) * d, 34, 15, a + 1.57, pick(r, ['#10122c', '#181a3a', '#20244c']), 1)
    }
    for (let i = 0; i < 9; i++) {
      const a = r() * 6.28
      dab(g, r, 48 + Math.cos(a) * 36, 48 + Math.sin(a) * 36, 26, 5, a + 1.57, pick(r, ['#e9c06a', '#cdbb8c']), 0.85)
    }
  })

export function paintUI() {
  const vars: Record<string, string> = {
    '--blob-a': blob(4),
    '--blob-b': blob(9),
    '--blob-c': blob(15),
  }
  for (const [name, value] of Object.entries(vars)) document.documentElement.style.setProperty(name, value)
}
