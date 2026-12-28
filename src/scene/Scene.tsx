import { useEffect, useRef, type ReactNode } from 'react'
import { afterVeil, canBlur, TICK, type G } from './brush'
import { HOLE, paintCity, paintHole, paintSky, paintVortex } from './title'
import { paintClouds, paintFloor } from './menu'
import { paintSouthSky } from './southSky'
import { paintGarden, paintNear, paintSkyline } from './garden'
import { Live } from './live'
import { Flock } from './birds'
import { BANK, paintBank, shareBank } from './bank'
import { Castle, goldAt, paintGilt } from './castle'

export type View = 'title' | 'menu'

/** Recorrido de la cámara, en altos de pantalla. */
const TRAVEL = 1.12
/** Margen a los costados para que el paralaje del mouse no muestre bordes. */
const PAD = 40
const DURATION = 2200
/** El disco asomaría detrás de la ciudad: aparece recién cuando las nubes ya lo tapan. */
const BEHIND = 0.34

/** Cada capa sube `f` veces lo que baja la cámara; `m` es cuánto la mueve el mouse. */
const DEPTH = {
  sky: { f: 0.45, m: 5 },
  skyline: { f: 1, m: 8 },
  birds: { f: 1, m: 14 },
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
  // Arranca debajo de la pantalla y termina arriba: en el medio la tapa entera.
  bank: { f: (1 + BANK + 0.04) / TRAVEL, m: 0 },
} as const
type Layer = keyof typeof DEPTH

const ease = (t: number) => (t < 0.42 ? 0.42 * (t / 0.42) ** 3 : 1 - 0.58 * ((1 - t) / 0.58) ** 3)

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
    const layers = (Object.keys(DEPTH) as Layer[]).map((n) => ({ el: layer(n), name: n, box: [0, 0], ...DEPTH[n] }))
    const at = Object.fromEntries(layers.map((l) => [l.name, l.el])) as Record<Layer, HTMLElement>
    const liveEl = canvas('live')
    const still = matchMedia('(prefers-reduced-motion: reduce)')

    let H = 0
    let W = 0
    let live: Live
    let liveG: G
    const flock = new Flock()
    let flockG: G
    let palace: Castle | undefined
    let jobs: (() => void)[] = []
    /** El castillo va último y solo con la portada quieta: recién aparece a los 30 segundos. */
    let raise: (() => void) | undefined
    let idle = 0
    let cancel = () => {}
    let placed = ''
    let drawn = 0
    let palaceG: G
    const born = performance.now()

    /** Alto de cada capa, para saber cuáles quedan fuera de la pantalla. Un lienzo sin pintar mide 150 px: hay que volver a medir después de cada trabajo. */
    const measure = () => {
      for (const l of layers) l.box = [l.el.offsetTop, l.el.offsetHeight]
      placed = ''
    }

    const paint = () => {
      H = el.clientHeight
      W = el.clientWidth + PAD * 2
      el.style.setProperty('--h', `${H}px`)
      const dpr = Math.min(devicePixelRatio || 1, 1.5)
      const place = (name: Layer, top: number) => (layer(name).style.top = `${top}px`)
      jobs = []
      // Lo que no se ve en la vista actual se pinta después, de a uno: así la página aparece enseguida.
      const later = (screen: View, job: () => void) => {
        if (target.current === (screen === 'menu' ? 1 : 0)) job()
        else jobs.push(job)
      }
      const T = TRAVEL * H

      const skyH = H * (1 + TRAVEL * DEPTH.sky.f) + 4
      paintSky(setup(canvas('sky'), W, skyH, 1), W, skyH, H)
      later('title', () => {
        paintVortex(setup(canvas('vortex'), W, H, dpr), W, H)
        paintGilt(setup(canvas('gilt'), W, H, 1), canvas('vortex'), W, H)
      })

      const holeS = H * HOLE.r * 2
      const hole = layer('hole')
      hole.style.width = hole.style.height = `${holeS}px`
      place('hole', H * HOLE.y - holeS / 2)
      later('title', () => paintHole(setup(hole.querySelector('canvas')!, holeS, holeS, dpr), holeS))

      const cityH = H * 0.46
      place('city', H * 0.52)
      later('title', () => paintCity(setup(canvas('city'), W, cityH, dpr), W, cityH, H))

      const palaceS = Math.min(H * 0.58, W * 0.74)
      const palaceW = palaceS * 1.5
      const palaceH = palaceS * 0.86
      place('castle', H * 0.91 - palaceH * 0.88)
      layer('castle').style.left = `calc(50% - ${palaceW / 2}px)`
      palaceG = setup(canvas('castle'), palaceW, palaceH, 1)
      palace = undefined
      raise = () => (palace = new Castle(palaceW, palaceH, palaceS))

      // En una ventana casi cuadrada se achica, para no pisar el nombre.
      const discS = W > H ? Math.min(H * 0.62, W * 0.41) : H * 0.62
      const disc = layer('disc')
      disc.style.width = disc.style.height = `${discS}px`
      disc.style.marginLeft = `${-discS / 2}px`
      place('disc', T + H * 0.03 - discS / 2)
      later('menu', () => paintSouthSky(setup(disc.querySelector('canvas')!, discS, discS, dpr), discS))

      place('mist', H * 0.72)
      place('clouds', T * DEPTH.clouds.f + H * 0.5)
      later('menu', () => paintClouds(setup(canvas('clouds'), W, H * 0.5, 1), W, H * 0.5, H))
      place('floor', T * DEPTH.floor.f + H * 0.78)
      later('menu', () => paintFloor(setup(canvas('floor'), W, H * 0.24, 1), W, H * 0.24, H))
      place('garden', T * DEPTH.garden.f + H * 0.5)
      later('menu', () => paintGarden(setup(canvas('garden'), W, H * 0.5, dpr), W, H))
      place('skyline', T)
      later('menu', () => paintSkyline(setup(canvas('skyline'), W, H * 0.86, 1), W, H * 0.86, H))
      place('birds', T)
      flockG = setup(canvas('birds'), W, H * 0.36, dpr)
      place('near', T * DEPTH.near.f + H * 0.55)
      later('menu', () => {
        const g = setup(canvas('near'), W, H * 0.46, 1)
        paintNear(g, W, H * 0.46, H)
        if (!canBlur) return
        // El desenfoque se hace una sola vez, acá, y no en cada cuadro.
        const sharp = document.createElement('canvas')
        sharp.width = g.canvas.width
        sharp.height = g.canvas.height
        sharp.getContext('2d')!.drawImage(g.canvas, 0, 0)
        g.setTransform(1, 0, 0, 1, 0, 0)
        g.clearRect(0, 0, sharp.width, sharp.height)
        g.globalAlpha = 1
        g.filter = 'blur(3px)'
        g.drawImage(sharp, 0, 0)
        g.filter = 'none'
      })
      place('bank', H * 1.02)
      shareBank()
      jobs.push(...paintBank(setup(canvas('bank'), W, H * BANK, 1), W, H), () => shareBank(canvas('bank')))
      place('figure', T * DEPTH.figure.f)
      place('menu', T)

      liveG = setup(canvas('live'), W, H, 1)
      live = new Live(W, H)
      measure()
      clearTimeout(idle)
      cancel()
      cancel = afterVeil(chores, 100)
    }
    const chores = () => {
      if (jobs.length) {
        jobs.shift()!()
        measure()
      }
      else if (!asleep.current && cam === 0 && target.current === 0) {
        raise?.()
        raise = undefined
      }
      if (jobs.length || raise) idle = window.setTimeout(chores, jobs.length ? 60 : 1500)
    }

    let cam = target.current
    let goal = cam
    let from = cam
    let start = 0
    let last = performance.now()
    let mx = 0
    let mouse = 0
    let raf = 0

    let slept = false
    const flush = () => {
      if (!jobs.length) return
      jobs.splice(0).forEach((job) => job())
      measure()
    }

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      // Tapada por otra página: no gasta nada.
      if (asleep.current) {
        slept = true
        return
      }
      if (slept) {
        slept = false
        // Desde una sección se vuelve directo: el viaje de la cámara ya lo hicieron las nubes.
        if (goal !== target.current) {
          cam = goal = target.current
          flush()
        }
      }
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (goal !== target.current) {
        goal = target.current
        from = cam
        // Por si alguien baja antes de que termine de pintarse.
        flush()
        start = performance.now()
      }
      if (cam !== goal) {
        const t = still.matches ? 1 : Math.min(1, Math.max(0, now - start) / DURATION)
        cam = t === 1 ? goal : from + (goal - from) * ease(t)
      }
      mx += ((still.matches ? 0 : mouse) - mx) * Math.min(1, dt * 3)
      const T = TRAVEL * H
      const key = `${mx.toFixed(3)} ${cam}`
      const moved = key !== placed
      if (moved) {
        placed = key
        for (const l of layers) {
          const y = -cam * T * l.f
          l.el.style.transform = `translate3d(${(-mx * l.m).toFixed(2)}px, ${y.toFixed(2)}px, 0)`
          // Lo que quedó fuera de la pantalla no se compone. Los textos no: tienen que poder recibir el foco.
          if (l.name === 'title' || l.name === 'menu') continue
          const top = l.box[0] + y
          const seen = top < H + 40 && top + l.box[1] > -40 && !(l.name === 'disc' && cam < BEHIND)
          l.el.style.visibility = seen ? '' : 'hidden'
        }
        liveEl.style.transform = `translate3d(${(-mx * DEPTH.vortex.m).toFixed(2)}px, 0, 0)`
      }
      if (still.matches || (cam === goal && now - drawn < TICK)) return
      const step = Math.min(0.05, (now - drawn) / 1000)
      drawn = now
      live.draw(liveG, step, now / 1000, cam * T * DEPTH.vortex.f)
      if (cam > 0.6) flock.draw(flockG, W, H * 0.36, H, step)
      // En el menú la portada no se ve: el castillo no se dibuja.
      if (cam > 0.95 || !palace) return
      const age = (now - born) / 1000
      at.gilt.style.opacity = (goldAt(age) * 0.9).toFixed(3)
      at.city.style.opacity = (1 - palace.draw(palaceG, age) * 0.8).toFixed(3)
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
      clearTimeout(idle)
      cancel()
      observer.disconnect()
      removeEventListener('pointermove', onMove)
      shareBank()
    }
  }, [])

  return (
    <div className="scene" ref={root} data-view={view} data-paused={paused || undefined} inert={paused}>
      <div className="art" aria-hidden="true">
        <canvas className="wide" data-layer="sky" />
        <canvas className="wide" data-layer="skyline" />
        <canvas className="wide" data-layer="clouds" />
        <canvas className="wide" data-layer="birds" />
        <canvas className="wide" data-layer="vortex" />
        <canvas className="wide gilt" data-layer="gilt" />
        <canvas className="wide" data-layer="live" />
        <div className="round hole" data-layer="hole"><canvas /></div>
        {/* Delante del rayo del eclipse, que si no lo cruza a mitad del viaje. */}
        <div className="round disc" data-layer="disc"><canvas /><i className="pointer" /></div>
        <canvas className="wide" data-layer="city" />
        <canvas data-layer="castle" />
        <div className="mist" data-layer="mist" />
        <canvas className="wide" data-layer="floor" />
        <canvas className="wide" data-layer="garden" />
      </div>
      <div className="screen" data-layer="title" inert={view !== 'title'}>{title}</div>
      <div className="screen" data-layer="menu" inert={view !== 'menu'}>{menu}</div>
      <div className="screen figure-layer" data-layer="figure" aria-hidden="true">{figure}</div>
      <canvas className={canBlur ? 'wide near' : 'wide near soft'} data-layer="near" aria-hidden="true" />
      <canvas className="wide bank" data-layer="bank" aria-hidden="true" />
    </div>
  )
}
