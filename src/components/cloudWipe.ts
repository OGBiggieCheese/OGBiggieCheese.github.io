/** Vuelta al menú: las nubes de la portada caen por delante, como si uno subiera desde la sección. */
import { clamp, lerp, type G } from '../scene/brush'
import { bankArt } from '../scene/bank'
import { nextFrame } from './wipeKit'

/** Se ven más de cerca que en la portada: así tapan la pantalla el tiempo justo para cambiar de página. */
const NEAR = 2.27

export async function cloudWipe(g: G, W: number, H: number, swap: () => void) {
  const art = bankArt(W, H)
  const k = Math.max((H * NEAR) / art.height, W / art.width)
  const w = art.width * k, h = (art.height * k) / H
  // Entre estos dos puntos no se ve nada detrás.
  const shut = 1 - h * 0.8, open = -h * 0.2
  let y = -h
  let last = await nextFrame()
  let swapped = false
  let ready = 0
  let wait = 0
  while (y < 1) {
    const now = await nextFrame()
    // Si un cuadro se demora, las nubes no pegan un salto.
    const dt = Math.min(0.034, (now - last) / 1000)
    last = now
    if (swapped && !ready && document.querySelector('.scene[data-ready]')) ready = now
    // Si el menú todavía se está pintando (se entró directo a la sección), pasan despacio y no se abren.
    const painting = swapped && wait > 0 && (!ready || now - ready < wait)
    // Una ráfaga: entra rápido, se demora apenas y sale rápido.
    y += dt * (painting ? 0.4 : lerp(2.2, 4.4, clamp(Math.abs(y - (shut + open) / 2) / 1.6)))
    if (painting) y = Math.min(y, open)
    g.clearRect(0, 0, W, H)
    g.drawImage(art, (W - w) / 2, y * H, w, h * H)
    if (!swapped && y >= shut) {
      swapped = true
      wait = document.querySelector('.scene[data-ready]') ? 0 : 750
      swap()
    }
  }
  g.clearRect(0, 0, W, H)
}
