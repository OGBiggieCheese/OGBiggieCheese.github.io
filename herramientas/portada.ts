/**
 * La portada sin textos, tal como se ve al entrar: index.html la muestra de fondo
 * mientras se pintan los lienzos. Las medidas son las de Scene.tsx.
 */
import type { G } from '../src/scene/brush'
import { HOLE, paintCity, paintHole, paintSky, paintVortex } from '../src/scene/title'

const W = 1800
const H = 900

const g = document.querySelector('canvas')!.getContext('2d')!

function apart(w: number, h: number, paint: (g: G) => void) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  paint(c.getContext('2d')!)
  return c
}

paintSky(g, W, H, H)
g.drawImage(apart(W, H, (c) => paintVortex(c, W, H)), 0, 0)
const size = Math.round(H * HOLE.r * 2)
g.drawImage(apart(size, size, (c) => paintHole(c, size)), W / 2 - size / 2, H * HOLE.y - size / 2)
g.drawImage(apart(W, Math.round(H * 0.46), (c) => paintCity(c, W, H * 0.46, H)), 0, H * 0.52)

// La niebla de .mist (styles.scss).
const mist = g.createLinearGradient(0, H * 0.72, 0, H * 1.48)
mist.addColorStop(0, 'rgba(88,88,148,0)')
mist.addColorStop(0.3, 'rgba(88,88,148,.82)')
mist.addColorStop(0.55, 'rgba(70,68,128,.55)')
mist.addColorStop(1, 'rgba(70,68,128,0)')
g.fillStyle = mist
g.fillRect(0, H * 0.72, W, H * 0.28)
