import { tr } from '../i18n'
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { email } from '../data/portfolio'
import { paths, stops, yearAt, years, type Stop } from '../data/trayectoria'
import { paintBloom, paintPaper } from '../scene/silver'
import { Air } from './Air'
import { Icon } from './Icon'
import { Piece } from './Piece'
import { SidePanel } from './SidePanel'
import { Cutout } from './Cutout'
import { TopBar, type PageProps } from './TopBar'
import { useTall } from './useTall'

/** Medidas del camino, en la unidad --n: columnas, carriles y márgenes. */
const WIDE = { step: 29, lane: 21, lead: 30, tail: 64 }
const TALL = { step: 34, lane: 25, lead: 34, tail: 40 }
const LAST = Math.max(...stops.map((s) => s.at))
/** Cuánto se mueve cada capa del fondo por cada píxel del camino. */
const DEPTH = { paper: 0.42, bloom: 0.55 }

const lanes = [
  { lane: -1, label: tr('Trabajo', 'Work') },
  { lane: 0, label: 'Game jams' },
  { lane: 1, label: tr('Estudios', 'Studies') },
]

/** Estallido dorado de «Hoy»: 26 puntas, con el nodo de 100 de ancho. */
const rays = (r: number, inner: number, n: number) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const d = i % 2 ? r * inner : r * (i % 4 ? 0.82 : 1)
    const a = (i / n) * Math.PI
    return `${(Math.cos(a) * d).toFixed(1)},${(Math.sin(a) * d).toFixed(1)}`
  }).join(' ')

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
  /** Año que se está recorriendo. */
  const [year, setYear] = useState(0)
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
      paintBloom(b.getContext('2d')!, b.width, false)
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
    const track = el.firstElementChild as HTMLElement
    const today = el.querySelector<HTMLElement>('[data-stop="hoy"]')!
    const sync = () => {
      // Al salir puede llegar un último aviso con la página ya quitada.
      if (!root.current) return
      const css = root.current!.style
      const at = el[key]
      const span = tall ? el.clientHeight : el.clientWidth
      const full = Math.max(1, (tall ? track.offsetHeight : track.offsetWidth) - span)
      const near = Math.min(1, at / full)
      css.setProperty('--s', at.toFixed(1))
      // La flor va más lento que el camino y lo alcanza justo al final, con «Hoy» en su centro.
      const heart = (tall ? today.offsetTop : today.offsetLeft) - full * (1 - DEPTH.bloom)
      css.setProperty('--b', (heart - DEPTH.bloom * Math.min(at, full) - Math.max(0, at - full)).toFixed(1))
      css.setProperty('--near', near.toFixed(4))
      // La mirada va del borde de entrada al de salida: arranca en «Inicio» y termina en «Hoy».
      const n = track.offsetHeight && (tall ? track.offsetHeight : track.offsetWidth) / length
      setYear(near > 0.985 ? years.length - 1 : yearAt(((at + near * span) / n - m.lead) / m.step))
      if (at > 60) root.current!.dataset.moved = ''
    }
    const resized = new ResizeObserver(sync)
    resized.observe(el)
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
      resized.disconnect()
      el.removeEventListener('scroll', sync)
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('pointerdown', onDown)
      removeEventListener('pointermove', onMove)
      removeEventListener('pointerup', onUp)
      removeEventListener('pointercancel', onUp)
    }
  }, [tall, length, m])

  /* ---------- Hitos ---------- */
  const visit = useCallback((s: Stop) => {
    setOpen(s)
    setSeen((old) => new Set(old).add(s.id))
    // El hito queda a la vista, al costado (o arriba) del panel.
    const el = view.current!
    const node = el.querySelector<HTMLElement>(`[data-stop="${s.id}"]`)!
    goal.current = tall ? node.offsetTop - el.clientHeight * 0.34 : node.offsetLeft - el.clientWidth * 0.36
  }, [tall])

  /** Lleva la mirada al comienzo de un año (la cuenta inversa de la que hace `sync`). */
  const travel = (i: number) => {
    const el = view.current!
    const track = el.firstElementChild as HTMLElement
    const [size, span] = tall ? [track.offsetHeight, el.clientHeight] : [track.offsetWidth, el.clientWidth]
    const full = Math.max(1, size - span)
    const x = ((m.lead + (years[i].at + 0.06) * m.step) * size) / length
    setOpen(null)
    goal.current = i === years.length - 1 ? full : i ? x / (1 + span / full) : 0
  }

  const index = open ? stops.indexOf(open) : -1
  const now = open ? yearAt(open.at) : year
  const along = (at: number) => m.lead + at * m.step
  const point = ([at, lane]: [number, number]) => (tall ? `${lane * m.lane} ${along(at)}` : `${along(at)} ${lane * m.lane}`)
  const trace = (p: (typeof paths)[number]) =>
    `M${point(p.from)}${p.legs.map((leg) => (leg.length > 1 ? 'C' : 'L') + leg.map(point).join(' ')).join('')}`
  const place = (at: number, lane: number): CSSProperties =>
    tall
      ? { top: `calc(var(--n) * ${along(at)})`, left: `calc(50% + var(--n) * ${lane * m.lane})` }
      : { left: `calc(var(--n) * ${along(at)})`, top: `calc(var(--axis) + var(--n) * ${lane * m.lane})` }

  return (
    <div className="trail" ref={root} data-open={open ? '' : undefined}>
      <div className="trail-back" aria-hidden="true">
        <canvas className="trail-paper" data-parallax="" ref={paper} style={{ ['--d' as string]: DEPTH.paper }} />
        <div className="bloom"><canvas ref={bloom} /></div>
      </div>

      {/* Como en el juego: tocar el fondo cierra el panel. Con teclado, Escape o el botón. */}
      <div
        className="trail-view"
        ref={view}
        onClick={(e) => !dragged.current && !(e.target as Element).closest('.stop') && setOpen(null)}
      >
        <div className="trail-track" style={{ ['--length' as string]: length }}>
          {years.slice(1, -1).map((y) => (
            <span
              key={y.label}
              className="year"
              data-y={y.label}
              style={{ [tall ? 'top' : 'left']: `calc(var(--n) * ${along(y.at)})` }}
              aria-hidden="true"
            >{y.label}</span>
          ))}
          <svg
            className="trail-lines"
            viewBox={tall ? `-50 0 100 ${length}` : `0 -50 ${length} 100`}
            aria-hidden="true"
          >
            {paths.map((p, i) => (
              <g key={i} style={{ ['--i' as string]: i }}>
                {['halo', 'core'].map((k) => (
                  <path key={k} className={k} d={trace(p)} pathLength={100} />
                ))}
              </g>
            ))}
          </svg>
          {lanes.map((l) => (
            <span key={l.lane} className="lane" style={place(tall ? 4.7 : 4.5, l.lane)} aria-hidden="true">{l.label}</span>
          ))}
          <ol>
            {stops.map((s, i) => (
              <li key={s.id}>
                <button
                  type="button"
                  className={`stop ${s.size}`}
                  data-stop={s.id}
                  data-ongoing={s.ongoing}
                  data-seen={seen.has(s.id) || undefined}
                  aria-pressed={open?.id === s.id}
                  style={{ ...place(s.at, s.lane), ['--i' as string]: s.at }}
                  onClick={() => !dragged.current && visit(s)}
                >
                  <span className="orb">
                    {s.size === 'start' && (
                      <svg className="petals" viewBox="-50 -50 100 100">
                        {Array.from({ length: 4 }, (_, i) => (
                          <path key={i} d="M0-18C15-24 12-38 0-50-12-38-15-24 0-18z" transform={`rotate(${i * 90})`} />
                        ))}
                      </svg>
                    )}
                    <span className="disc-face"><Cutout kind={s.size} seed={i + 1} /><Piece name={s.piece} /></span>
                    {s.size === 'now' && (
                      <svg className="rays" viewBox="-50 -50 100 100">
                        <polygon points={rays(87, 0.62, 26)} fill="#e2b95c" />
                        <polygon points={rays(66, 0.6, 22)} fill="#fff1c4" />
                      </svg>
                    )}
                    {s.size === 'prize' && (
                      <svg className="laurel" viewBox="-50 -50 100 100">
                        {[-1, 1].flatMap((side) => [28, 52, 76, 100, 124].map((a) => (
                          <path key={side * a} d="M-7 0C-3-6 5-6 9 0 5 4-3 4-7 0z" transform={`scale(${side} 1) rotate(${90 - a}) translate(42 0) rotate(${-66})`} />
                        )))}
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

      <Air kind="trayectoria" />
      <TopBar {...props} current="trayectoria" subtitle={tr('De Unity en primaria a dos carreras', 'From Unity in primary school to two degrees')} />

      <p className="found"><b>{seen.size}</b><span>{tr('Hitos descubiertos', 'Milestones found')}<i>/{stops.length}</i></span></p>
      <nav className="rail" aria-label={tr('Años', 'Years')} style={{ ['--at' as string]: now / (years.length - 1) }}>
        {years.map((y, i) => (
          <button key={y.label} type="button" data-past={i <= now || undefined} aria-current={i === now || undefined} onClick={() => travel(i)}>{y.label}</button>
        ))}
      </nav>
      <p className="trail-tip" data-off={open ? '' : undefined}>{tall ? tr('Tocá un hito para abrirlo', 'Tap a milestone to open it') : tr('Tocá un hito, o avanzá con la rueda', 'Click a milestone, or scroll to move forward')}</p>

      <SidePanel index={index} total={stops.length} noun={tr('hito', 'milestone')} title={open?.title} kind={open?.kind} onGo={(i) => visit(stops[i])} onClose={() => setOpen(null)}>
        {open && (
          <>
            <div className="chapter-lead">
              <p className="chapter-date">{open.date}{open.place && <span>{open.place}</span>}</p>
              <Piece name={open.piece} />
            </div>
            <p>{open.body}</p>
            {open.tags && <ul className="tags">{open.tags.map((t) => <li key={t}>{t}</li>)}</ul>}
            {open.project && <button type="button" className="to-project" onClick={() => props.onGo('proyectos', open.project)}>{tr('Verlo en Proyectos', 'See it in Projects')} <Icon name="next" /></button>}
            {open.size === 'prize' && <button type="button" className="to-project" onClick={props.onAwards}>{tr('Ver los premios', 'See the awards')} <Icon name="next" /></button>}
            {open.size === 'now' && <a className="chapter-link" href={`mailto:${email}`}>{tr('Escribime', 'Write to me')}</a>}
            <span className="chapter-year" aria-hidden="true">{years[yearAt(open.at)].label}</span>
          </>
        )}
      </SidePanel>
    </div>
  )
}
