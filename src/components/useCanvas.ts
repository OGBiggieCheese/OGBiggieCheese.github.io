import { useEffect, type RefObject } from 'react'
import type { G } from '../scene/brush'

/** Pinta los lienzos de una pantalla y los rehace si cambia de tamaño. `u`: la unidad --n en píxeles. */
export function usePainter(root: RefObject<HTMLElement | null>, paint: (w: number, h: number, u: number) => void, key: unknown) {
  useEffect(() => {
    const el = root.current!
    let size = ''
    let timer = 0
    const run = () => {
      const { clientWidth: w, clientHeight: h } = el
      if (!w || size === `${w}x${h}`) return
      size = `${w}x${h}`
      paint(w, h, parseFloat(getComputedStyle(el).fontSize) / 10)
    }
    run()
    const observer = new ResizeObserver(() => {
      clearTimeout(timer)
      timer = window.setTimeout(run, 180)
    })
    observer.observe(el)
    return () => {
      clearTimeout(timer)
      observer.disconnect()
    }
    // `paint` cambia en cada render, pero solo depende de `key`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
}

/** Prepara un lienzo de w x h píxeles de pantalla. */
export function fit(canvas: HTMLCanvasElement, w: number, h: number, max = 1.25): G {
  const dpr = Math.min(devicePixelRatio || 1, max)
  canvas.width = Math.round(w * dpr)
  canvas.height = Math.round(h * dpr)
  canvas.style.width = `${w}px`
  canvas.style.height = `${h}px`
  const g = canvas.getContext('2d')!
  g.scale(dpr, dpr)
  return g
}
