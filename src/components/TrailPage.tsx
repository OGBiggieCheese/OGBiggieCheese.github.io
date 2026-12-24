import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { paths, stops, type Stop } from '../data/trayectoria'
import { paintBloom, paintPaper } from '../scene/silver'
import { Icon } from './Icon'
import { SidePanel } from './SidePanel'
import { TopBar, type PageProps } from './TopBar'
import { useTall } from './useTall'

/** Medidas del camino, en la unidad --n: columnas, carriles y márgenes. */
const WIDE = { step: 29, lane: 21, lead: 30, tail: 64 }
const TALL = { step: 34, lane: 25, lead: 34, tail: 40 }
const LAST = Math.max(...stops.map((s) => s.at))
/** Cuánto se mueve cada capa del fondo por cada píxel del camino. */
const DEPTH = { paper: 0.42, bloom: 0.68 }

const lanes = [
  { lane: -1, label: 'Trabajo' },
  { lane: 0, label: 'Game jams' },
  { lane: 1, label: 'Estudios' },
]

export function TrailPage(props: PageProps) {
  const tall = useTall()
  const m = tall ? TALL : WIDE
  const length = m.lead + LAST * m.step + m.tail
  const [open, setOpen] = useState<Stop | null>(null)
  const [seen, setSeen] = useState<ReadonlySet<string>>(new Set())
  const root = useRef<HTMLDivElement>(null)
  const view = useRef<HTMLDivElement>(null)
  const paper = useRef<HTMLCanvasElement>(null)
  const bloom = useRef<HTMLCanvasElement>(null)
  /** Hacia dónde va el desplazamiento suave; null si lo maneja el usuario. */
  const goal = useRef<number | null>(null)
  const dragged = useRef(false)

  /* ---------- Fondo ---------- */
  useEffect(() => {
    const el = view.current!
    let size = ''
    let timer = 0
    const paint = () => {
      const { clientWidth: w, clientHeight: h } = el
      if (!w || size === `${w}x${h}`) return
      size = `${w}x${h}`
      const range = tall ? el.scrollHeight - h : el.scrollWidth - w
      const W = tall ? w : w * 1.12 + range * DEPTH.paper
      // El margen extra es por lo que se alarga el camino con el panel abierto.
      const H = tall ? h * 1.25 + range * DEPTH.paper : h
      const dpr = Math.min(devicePixelRatio || 1, 1.25)
      const c = paper.current!
      c.style.width = `${W}px`
      c.style.height = `${H}px`
      c.width = W * dpr
      c.height = H * dpr
      const g = c.getContext('2d')!
      g.scale(dpr, dpr)
      const unit = tall ? Math.min(w, h * 1.15) / 100 : parseFloat(getComputedStyle(root.current!).fontSize) / 10
      paintPaper(g, W, H, unit, tall)
      const b = bloom.current!
      b.width = b.height = Math.min(1500, Math.round(b.clientWidth * dpr))
      paintBloom(b.getContext('2d')!, b.width)
    }
    paint()
    const observer = new ResizeObserver(() => {
      clearTimeout(timer)
      timer = window.setTimeout(paint, 180)
    })
    observer.observe(el)
    return () => {
      clearTimeout(timer)
      observer.disconnect()
    }
  }, [tall])

  /* ---------- Desplazamiento ---------- */
  useEffect(() => {
    const el = view.current!
    const key = tall ? 'scrollTop' : 'scrollLeft'
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    const limit = () => (tall ? el.scrollHeight - el.clientHeight : el.scrollWidth - el.clientWidth)
    const sync = () => {
      root.current!.style.setProperty('--s', el[key].toFixed(1))
      if (el[key] > 60) root.current!.dataset.moved = ''
    }
    let last = 0
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      // Por tiempo y no por cuadro: igual de rápido a 60 que a 144 Hz.
      const pull = 1 - Math.exp(-Math.min(100, now - last) / 120)
      last = now
      if (goal.current === null) return
      const to = Math.min(limit(), Math.max(0, goal.current))
      const d = to - el[key]
      if (Math.abs(d) < 1.2 || calm) {
        el[key] = to
        goal.current = null
      } else el[key] += Math.sign(d) * Math.max(1, Math.abs(d) * pull)
    }
    raf = requestAnimationFrame(loop)

    const onWheel = (e: WheelEvent) => {
      if (tall) return void (goal.current = null)
      // La rueda común avanza por el camino; el gesto horizontal del touchpad ya funciona solo.
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return void (goal.current = null)
      e.preventDefault()
      const px = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY
      goal.current = Math.min(limit(), Math.max(0, (goal.current ?? el[key]) + px * 1.3))
    }
    let grab: { x: number; y: number; from: number } | null = null
    const onDown = (e: PointerEvent) => {
      dragged.current = false
      if (e.pointerType !== 'mouse' || e.button !== 0) return void (goal.current = null)
      grab = { x: e.clientX, y: e.clientY, from: el[key] }
    }
    const onMove = (e: PointerEvent) => {
      if (!grab) return
      const d = tall ? e.clientY - grab.y : e.clientX - grab.x
      if (!dragged.current && Math.abs(d) < 6) return
      dragged.current = true
      goal.current = null
      el[key] = grab.from - d
      el.dataset.grab = ''
    }
    const onUp = () => {
      grab = null
      delete el.dataset.grab
      // Recién después del clic que cierra el arrastre; si no, Enter quedaría bloqueado.
      setTimeout(() => (dragged.current = false))
    }
    el.addEventListener('scroll', sync, { passive: true })
    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('pointerdown', onDown)
    addEventListener('pointermove', onMove)
    addEventListener('pointerup', onUp)
    addEventListener('pointercancel', onUp)
    sync()
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('scroll', sync)
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('pointerdown', onDown)
      removeEventListener('pointermove', onMove)
      removeEventListener('pointerup', onUp)
      removeEventListener('pointercancel', onUp)
    }
  }, [tall])

  /* ---------- Hitos ---------- */
  const visit = useCallback((s: Stop) => {
    setOpen(s)
    setSeen((old) => new Set(old).add(s.id))
    // El hito queda a la vista, al costado (o arriba) del panel.
    const el = view.current!
    const node = el.querySelector<HTMLElement>(`[data-stop="${s.id}"]`)!
    goal.current = tall ? node.offsetTop - el.clientHeight * 0.34 : node.offsetLeft - el.clientWidth * 0.36
  }, [tall])

  const index = open ? stops.indexOf(open) : -1
  const along = (at: number) => m.lead + at * m.step
  const point = ([at, lane]: [number, number]) => (tall ? `${lane * m.lane},${along(at)}` : `${along(at)},${lane * m.lane}`)
  const place = (at: number, lane: number): CSSProperties =>
    tall
      ? { top: `calc(var(--n) * ${along(at)})`, left: `calc(50% + var(--n) * ${lane * m.lane})` }
      : { left: `calc(var(--n) * ${along(at)})`, top: `calc(var(--axis) + var(--n) * ${lane * m.lane})` }

  return (
    <div className="trail" ref={root} data-open={open ? '' : undefined}>
      <div className="trail-back" aria-hidden="true">
        <canvas className="trail-paper" ref={paper} style={{ ['--d' as string]: DEPTH.paper }} />
        <div className="bloom" style={{ ['--d' as string]: DEPTH.bloom }}><canvas ref={bloom} /></div>
      </div>

      {/* Como en el juego: tocar el fondo cierra el panel. Con teclado, Escape o el botón. */}
      <div
        className="trail-view"
        ref={view}
        onClick={(e) => !dragged.current && !(e.target as Element).closest('.stop') && setOpen(null)}
      >
        <div className="trail-track" style={{ ['--length' as string]: length }}>
          <svg
            className="trail-lines"
            viewBox={tall ? `-50 0 100 ${length}` : `0 -50 ${length} 100`}
            aria-hidden="true"
          >
            {paths.map((p, i) => (
              <g key={i} style={{ ['--i' as string]: i }}>
                {['halo', 'core', 'glint'].map((k) => (
                  <polyline key={k} className={k} points={p.map(point).join(' ')} pathLength={100} />
                ))}
              </g>
            ))}
          </svg>
          {lanes.map((l) => (
            <span key={l.lane} className="lane" style={place(4.5, l.lane)} aria-hidden="true">{l.label}</span>
          ))}
          <ol>
            {stops.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  className={`stop ${s.size}`}
                  data-stop={s.id}
                  data-seen={seen.has(s.id) || undefined}
                  aria-pressed={open?.id === s.id}
                  style={{ ...place(s.at, s.lane), ['--i' as string]: s.at }}
                  onClick={() => !dragged.current && visit(s)}
                >
                  <span className="orb">
                    {s.size === 'start' && (
                      <svg className="petals" viewBox="-50 -50 100 100">
                        {Array.from({ length: 8 }, (_, i) => (
                          <path key={i} d="M0-18C15-24 12-38 0-50-12-38-15-24 0-18z" transform={`rotate(${i * 45})`} />
                        ))}
                      </svg>
                    )}
                    <span className="disc-face"><Icon name={s.icon} /></span>
                    {s.size === 'big' && (
                      <svg className="sprig" viewBox="0 0 30 50">
                        <path d="M22 48C8 40 6 24 12 4" fill="none" stroke="currentColor" strokeWidth="1.500" />
                        {[[12, 6], [7, 16], [13, 24], [7, 32]].map(([x, y]) => (
                          <path key={y} transform={`translate(${x} ${y})`} fill="currentColor" d="M0-5 2-2 5 0 2 2 0 5-2 2-5 0-2-2z" />
                        ))}
                      </svg>
                    )}
                  </span>
                  <span className="stop-label"><b>{s.title}</b>{s.date}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <TopBar {...props} current="trayectoria" subtitle="El camino hasta hoy" />

      <p className="found"><b>{seen.size}</b><span>Hitos descubiertos<i>/{stops.length}</i></span></p>
      <p className="trail-tip" data-off={open ? '' : undefined}>{tall ? 'Tocá un hito para abrirlo' : 'Tocá un hito, o avanzá con la rueda'}</p>

      <SidePanel index={index} total={stops.length} noun="hito" title={open?.title} kind={open?.kind} onGo={(i) => visit(stops[i])} onClose={() => setOpen(null)}>
        {open && (
          <>
            <p className="chapter-date">{open.date}{open.place && <span>{open.place}</span>}</p>
            <p>{open.body}</p>
            {open.tags && <ul className="tags">{open.tags.map((t) => <li key={t}>{t}</li>)}</ul>}
          </>
        )}
      </SidePanel>
    </div>
  )
}
