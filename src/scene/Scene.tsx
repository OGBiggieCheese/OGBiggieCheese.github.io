import { useEffect, useRef, type ReactNode } from 'react'
import type { G } from './brush'
import { HOLE, paintCity, paintHole, paintSky, paintVortex } from './title'
import { paintClouds, paintDisc, paintFloor } from './menu'
import { paintGarden, paintNear, paintSkyline } from './garden'
import { Live } from './live'
import { Castle, goldAt, paintGilt } from './castle'

export type View = 'title' | 'menu'

/** Recorrido de la cámara, en altos de pantalla. */
const TRAVEL = 1.12
/** Margen a los costados para que el paralaje del mouse no muestre bordes. */
const PAD = 40
const DURATION = 2600

/** Cada capa sube `f` veces lo que baja la cámara; `m` es cuánto la mueve el mouse. */
const DEPTH = {
  sky: { f: 0.45, m: 5 },
  skyline: { f: 1, m: 8 },
  hole: { f: 0.8, m: 11 },
  vortex: { f: 0.8, m: 11 },
  gilt: { f: 0.8, m: 11 },
  disc: { f: 1, m: 9 },
  city: { f: 1.2, m: 20 },
  castle: { f: 1.2, m: 17 },
  mist: { f: 1.35, m: 0 },
  clouds: { f: 1.05, m: 12 },
  floor: { f: 1.18, m: 22 },
  garden: { f: 1.18, m: 22 },
  figure: { f: 1.18, m: 26 },
  near: { f: 1.5, m: 38 },
  title: { f: 1, m: 0 },
  menu: { f: 1, m: 0 },
} as const
type Layer = keyof typeof DEPTH

const ease = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2)

function setup(canvas: HTMLCanvasElement, w: number, h: number, dpr: number): G {
  canvas.width = Math.round(w * dpr)
  canvas.height = Math.round(h * dpr)
  canvas.style.width = `${w}px`
  canvas.style.height = `${h}px`
  const g = canvas.getContext('2d')!
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  return g
}

type Props = { view: View; paused: boolean; title: ReactNode; menu: ReactNode; figure: ReactNode }

export function Scene({ view, paused, title, menu, figure }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const target = useRef(view === 'menu' ? 1 : 0)
  const asleep = useRef(paused)

  useEffect(() => {
    target.current = view === 'menu' ? 1 : 0
  }, [view])
  useEffect(() => {
    asleep.current = paused
  }, [paused])

  useEffect(() => {
    const el = root.current!
    const layer = (name: string) => el.querySelector<HTMLElement>(`[data-layer="${name}"]`)!
    const canvas = (name: string) => layer(name) as HTMLCanvasElement
    const layers = (Object.keys(DEPTH) as Layer[]).map((n) => ({ el: layer(n), ...DEPTH[n] }))
    const still = matchMedia('(prefers-reduced-motion: reduce)')

    let H = 0
    let W = 0
    let live: Live
    let liveG: G
    let palace: Castle
    let palaceG: G
    const born = performance.now()

    const paint = () => {
      H = el.clientHeight
      W = el.clientWidth + PAD * 2
      el.style.setProperty('--h', `${H}px`)
      const dpr = Math.min(devicePixelRatio || 1, 1.5)
      const place = (name: Layer, top: number) => (layer(name).style.top = `${top}px`)
      const T = TRAVEL * H

      const skyH = H * (1 + TRAVEL * DEPTH.sky.f) + 4
      paintSky(setup(canvas('sky'), W, skyH, 1), W, skyH, H)
      paintVortex(setup(canvas('vortex'), W, H, dpr), W, H)
      paintGilt(setup(canvas('gilt'), W, H, 1), canvas('vortex'), W, H)

      const holeS = H * HOLE.r * 2
      const hole = layer('hole')
      hole.style.width = hole.style.height = `${holeS}px`
      place('hole', H * HOLE.y - holeS / 2)
      paintHole(setup(hole.querySelector('canvas')!, holeS, holeS, dpr), holeS)

      const cityH = H * 0.46
      place('city', H * 0.52)
      paintCity(setup(canvas('city'), W, cityH, dpr), W, cityH, H)

      const palaceS = Math.min(H * 0.58, W * 0.74)
      const palaceW = palaceS * 1.5
      const palaceH = palaceS * 0.86
      place('castle', H * 0.91 - palaceH * 0.88)
      layer('castle').style.left = `calc(50% - ${palaceW / 2}px)`
      palaceG = setup(canvas('castle'), palaceW, palaceH, 1)
      palace = new Castle(palaceW, palaceH, palaceS)

      // En una ventana casi cuadrada se achica, para no pisar el nombre.
      const discS = W > H ? Math.min(H * 0.62, W * 0.41) : H * 0.62
      const disc = layer('disc')
      disc.style.width = disc.style.height = `${discS}px`
      disc.style.marginLeft = `${-discS / 2}px`
      place('disc', T + H * 0.03 - discS / 2)
      paintDisc(setup(disc.querySelector('canvas')!, discS, discS, dpr), discS)

      place('mist', H * 0.72)
      place('clouds', T * DEPTH.clouds.f + H * 0.5)
      paintClouds(setup(canvas('clouds'), W, H * 0.5, 1), W, H * 0.5, H)
      place('floor', T * DEPTH.floor.f + H * 0.78)
      paintFloor(setup(canvas('floor'), W, H * 0.24, 1), W, H * 0.24, H)
      place('garden', T * DEPTH.garden.f + H * 0.5)
      paintGarden(setup(canvas('garden'), W, H * 0.5, dpr), W, H)
      place('skyline', T)
      paintSkyline(setup(canvas('skyline'), W, H * 0.86, 1), W, H * 0.86, H)
      place('near', T * DEPTH.near.f + H * 0.55)
      paintNear(setup(canvas('near'), W, H * 0.46, 1), W, H * 0.46, H)
      place('figure', T * DEPTH.figure.f)
      place('menu', T)

      liveG = setup(canvas('live'), W, H, 1)
      live = new Live(W, H)
    }

    let cam = target.current
    let goal = cam
    let from = cam
    let start = 0
    let last = performance.now()
    let mx = 0
    let mouse = 0
    let raf = 0

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      // Tapada por otra página: no gasta nada.
      if (asleep.current) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (goal !== target.current) {
        goal = target.current
        from = cam
        start = now
      }
      if (cam !== goal) {
        const t = still.matches ? 1 : Math.min(1, (now - start) / DURATION)
        cam = t === 1 ? goal : from + (goal - from) * ease(t)
      }
      mx += ((still.matches ? 0 : mouse) - mx) * Math.min(1, dt * 3)
      const T = TRAVEL * H
      for (const l of layers) {
        l.el.style.transform = `translate3d(${(-mx * l.m).toFixed(2)}px, ${(-cam * T * l.f).toFixed(2)}px, 0)`
      }
      // Hasta que la cámara baja, el rosetón del menú no asoma detrás de la ciudad.
      layer('disc').style.opacity = Math.min(1, cam * 5).toFixed(3)
      canvas('live').style.transform = `translate3d(${(-mx * DEPTH.vortex.m).toFixed(2)}px, 0, 0)`
      if (still.matches) return
      live.draw(liveG, dt, now / 1000, cam * T * DEPTH.vortex.f)
      // En el menú la portada no se ve: el castillo no se dibuja.
      if (cam > 0.95) return
      const age = (now - born) / 1000
      canvas('gilt').style.opacity = (goldAt(age) * 0.9).toFixed(3)
      canvas('city').style.opacity = (1 - palace.draw(palaceG, age) * 0.8).toFixed(3)
    }

    paint()
    raf = requestAnimationFrame(frame)
    el.dataset.ready = ''

    let timer = 0
    const observer = new ResizeObserver(() => {
      clearTimeout(timer)
      timer = window.setTimeout(() => {
        // La barra del navegador móvil cambia el alto a cada rato: se ignoran cambios chicos.
        if (el.clientWidth + PAD * 2 !== W || Math.abs(el.clientHeight - H) > 2) paint()
      }, 180)
    })
    observer.observe(el)
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') mouse = (e.clientX / innerWidth) * 2 - 1
    }
    addEventListener('pointermove', onMove)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(timer)
      observer.disconnect()
      removeEventListener('pointermove', onMove)
    }
  }, [])

  return (
    <div className="scene" ref={root} data-view={view} data-paused={paused || undefined} inert={paused}>
      <div className="art" aria-hidden="true">
        <canvas className="wide" data-layer="sky" />
        <canvas className="wide" data-layer="skyline" />
        <canvas className="wide" data-layer="clouds" />
        <div className="round disc" data-layer="disc"><canvas /><i className="pointer" /></div>
        <canvas className="wide" data-layer="vortex" />
        <canvas className="wide gilt" data-layer="gilt" />
        <canvas className="wide" data-layer="live" />
        <div className="round hole" data-layer="hole"><canvas /></div>
        <canvas className="wide" data-layer="city" />
        <canvas data-layer="castle" />
        <div className="mist" data-layer="mist" />
        <canvas className="wide" data-layer="floor" />
        <canvas className="wide" data-layer="garden" />
      </div>
      <div className="screen" data-layer="title" inert={view !== 'title'}>{title}</div>
      <div className="screen" data-layer="menu" inert={view !== 'menu'}>{menu}</div>
      <div className="screen figure-layer" data-layer="figure" aria-hidden="true">{figure}</div>
      <canvas className="wide near" data-layer="near" aria-hidden="true" />
    </div>
  )
}
