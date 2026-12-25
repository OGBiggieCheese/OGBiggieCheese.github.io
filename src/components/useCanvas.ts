import { useEffect, type RefObject } from 'react'
import { TICK, type G } from '../scene/brush'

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

export type Live = (g: G, dt: number, time: number) => void

/** Redibuja un lienzo vivo en cada cuadro, desde `wait` ms después de entrar. Sin animaciones, lo pinta una sola vez. */
export function useLive(canvas: RefObject<HTMLCanvasElement | null>, live: RefObject<Live | null>, wait = 0) {
  useEffect(() => {
    const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let last = performance.now()
    const from = last + (quiet ? 0 : wait)
    const frame = (now: number) => {
      if (!quiet) raf = requestAnimationFrame(frame)
      if (!quiet && (now < from || now - last < TICK)) return
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000))
      last = now
      // Al salir puede llegar un último cuadro con el lienzo ya quitado.
      const g = canvas.current?.getContext('2d')
      if (g) live.current?.(g, dt, now / 1000)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [canvas, live, wait])
}
